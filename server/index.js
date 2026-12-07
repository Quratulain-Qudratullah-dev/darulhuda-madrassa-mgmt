import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import os from 'os';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import { z } from 'zod';
import dotenv from 'dotenv';

import {
  getDB,
  saveDB,
  getTodayKey,
  connectMongoIfConfigured,
  isMongoConnected,
} from './data/dbStore.js';
import { SURAHS_MAP } from './data/surahNames.js';
import {
  verifyToken,
  requireRole,
  tenantIsolation,
  signAccessToken,
  signRefreshToken,
  JWT_REFRESH_SECRET,
} from './middleware/auth.js';
import {
  formatSabqWhatsappMessage,
  formatAttendanceWhatsappMessage,
  dispatchWhatsappCloudMessage,
  dispatchSmsMessage,
} from './services/whatsappService.js';

dotenv.config();

const serverDir = fs.existsSync(path.join(process.cwd(), 'server'))
  ? path.join(process.cwd(), 'server')
  : process.cwd();

const isServerless = Boolean(
  process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.LAMBDA_TASK_ROOT
);
const baseUploadDir = isServerless ? path.join(os.tmpdir(), 'uploads') : path.join(serverDir, 'uploads');
const UPLOAD_DIR = path.join(baseUploadDir, 'voice-notes');
const LOGO_DIR = path.join(baseUploadDir, 'logos');
try {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  fs.mkdirSync(LOGO_DIR, { recursive: true });
} catch {}

const voiceStorage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, UPLOAD_DIR),
  filename: (_, file, cb) => {
    const ext = path.extname(file.originalname) || '.webm';
    cb(null, `voicenote_${Date.now()}_${Math.random().toString(36).slice(2, 6)}${ext}`);
  },
});
const uploadVoice = multer({ storage: voiceStorage, limits: { fileSize: 10 * 1024 * 1024 } });

const logoStorage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, LOGO_DIR),
  filename: (_, file, cb) => {
    const ext = path.extname(file.originalname) || '.png';
    cb(null, `logo_${Date.now()}${ext}`);
  },
});
const uploadLogo = multer({ storage: logoStorage, limits: { fileSize: 5 * 1024 * 1024 } });

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use('/uploads', express.static(baseUploadDir));

async function initMongoConnection() {
  await connectMongoIfConfigured();
}

app.get('/api/v1/system-status', (req, res) => {
  res.json({
    status: 'OK',
    dbEngine: isMongoConnected()
      ? 'MongoDB Atlas Cluster0 (Connected)'
      : 'Persistent Atomic JSON + Mongoose Schema',
    mongoConnected: isMongoConnected(),
    whatsappReady: true,
    smsReady: true,
    timestamp: new Date().toISOString(),
  });
});

// ============================================================================
// HELPER: Automated Sabq Progression Calculator (Module C Specification)
// ============================================================================
function computeNextSabqRange(student, db) {
  const logs = db.hifzLogs
    .filter((l) => l.madrassaId === student.madrassaId && l.studentId === student._id)
    .sort((a, b) => b.dateKey.localeCompare(a.dateKey));

  const todayKey = getTodayKey();
  const previousLog = logs.find((l) => l.dateKey < todayKey) || logs[0];

  if (!previousLog || !previousLog.sabq) {
    const sNum = student.currentPosition?.surah || 1;
    const aStart = student.currentPosition?.ayah || 1;
    const surahMeta = SURAHS_MAP[sNum] || { ayahs: 7, juz: 1 };
    return {
      mode: student.currentTrack || 'HIFZ',
      para: student.currentPosition?.para || surahMeta.juz || 1,
      surahStart: sNum,
      ayahStart: aStart,
      surahEnd: sNum,
      ayahEnd: Math.min(surahMeta.ayahs, aStart + 10),
      reason: 'INITIAL_POSITION',
      previousStatus: null,
    };
  }

  const prevSabq = previousLog.sabq;
  if (prevSabq.status === 'REPEAT') {
    return {
      mode: previousLog.mode || student.currentTrack || 'HIFZ',
      para: prevSabq.para,
      surahStart: prevSabq.surahStart,
      ayahStart: prevSabq.ayahStart,
      surahEnd: prevSabq.surahEnd || prevSabq.surahStart,
      ayahEnd: prevSabq.ayahEnd,
      reason: 'REPEAT_YESTERDAY_LESSON',
      previousStatus: 'REPEAT',
      previousDate: previousLog.dateKey,
    };
  }

  const prevEndSurah = prevSabq.surahEnd || prevSabq.surahStart;
  const surahMeta = SURAHS_MAP[prevEndSurah] || { ayahs: 286, juz: prevSabq.para };
  const prevSpan = Math.max(5, (prevSabq.ayahEnd || 10) - (prevSabq.ayahStart || 1) + 1);

  if ((prevSabq.ayahEnd || 1) < surahMeta.ayahs) {
    const nextStart = prevSabq.ayahEnd + 1;
    const nextEnd = Math.min(surahMeta.ayahs, nextStart + prevSpan - 1);
    return {
      mode: previousLog.mode || student.currentTrack || 'HIFZ',
      para: prevSabq.para || surahMeta.juz,
      surahStart: prevEndSurah,
      ayahStart: nextStart,
      surahEnd: prevEndSurah,
      ayahEnd: nextEnd,
      reason: 'AUTO_ADVANCED_AFTER_PASS',
      previousStatus: 'PASS',
      previousDate: previousLog.dateKey,
    };
  }

  const nextSurahNum = prevEndSurah < 114 ? prevEndSurah + 1 : 1;
  const nextSurahMeta = SURAHS_MAP[nextSurahNum] || { ayahs: 10, juz: 1 };
  return {
    mode: previousLog.mode || student.currentTrack || 'HIFZ',
    para: nextSurahMeta.juz,
    surahStart: nextSurahNum,
    ayahStart: 1,
    surahEnd: nextSurahNum,
    ayahEnd: Math.min(nextSurahMeta.ayahs, 10),
    reason: 'SURAH_COMPLETED_ADVANCED',
    previousStatus: 'PASS',
    previousDate: previousLog.dateKey,
  };
}

// ============================================================================
// A. AUTH ROUTES (/api/v1/auth)
// ============================================================================
app.post('/api/v1/auth/register-madrassa', (req, res) => {
  const schema = z.object({
    madrassaName: z.string().min(3),
    madrassaNameUrdu: z.string().optional(),
    address: z.string().min(3),
    phone: z.string().min(6),
    email: z.string().email(),
    adminName: z.string().min(2),
    password: z.string().min(4),
    subscriptionPlan: z.string().optional(),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid registration data', details: parsed.error.issues });
  }

  const db = getDB();
  const data = parsed.data;
  if (db.users.some((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const madrassaId = `mad_${Date.now()}`;
  const slug = data.madrassaName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const newMadrassa = {
    _id: madrassaId,
    name: data.madrassaName,
    nameUrdu: data.madrassaNameUrdu || data.madrassaName,
    slug: `${slug}-${Date.now().toString().slice(-4)}`,
    logoUrl: '',
    address: data.address,
    phone: data.phone,
    email: data.email.toLowerCase(),
    status: 'PENDING',
    subscriptionPlan: data.subscriptionPlan || 'FREE_TRIAL',
    whatsappConfig: { apiKey: '', phoneId: '', isEnabled: true },
    smsConfig: { provider: 'TWILIO', accountSid: '', authToken: '', fromPhone: '', senderId: 'Madrassa', isEnabled: true },
    createdAt: new Date().toISOString(),
  };

  const newAdmin = {
    _id: `usr_admin_${Date.now()}`,
    madrassaId,
    name: data.adminName,
    nameUrdu: data.adminName,
    phone: data.phone,
    email: data.email.toLowerCase(),
    passwordHash: bcrypt.hashSync(data.password, 10),
    role: 'MADRASSA_ADMIN',
    languagePref: 'en',
    avatarUrl: '',
    isActive: true,
  };

  db.madrassas.unshift(newMadrassa);
  db.users.push(newAdmin);
  saveDB();

  res.status(201).json({
    message:
      'Madrassa registration submitted! Status is PENDING until approved by the Platform Super Admin.',
    madrassa: newMadrassa,
  });
});

app.post('/api/v1/auth/register-learner', (req, res) => {
  const schema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    phone: z.string().min(6),
    password: z.string().min(4),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid input', details: parsed.error.issues });
  }
  const db = getDB();
  if (db.users.some((u) => u.email.toLowerCase() === parsed.data.email.toLowerCase())) {
    return res.status(409).json({ error: 'Email already registered.' });
  }

  const newLearner = {
    _id: `usr_learner_${Date.now()}`,
    madrassaId: null,
    name: parsed.data.name,
    nameUrdu: parsed.data.name,
    phone: parsed.data.phone,
    email: parsed.data.email.toLowerCase(),
    passwordHash: bcrypt.hashSync(parsed.data.password, 10),
    role: 'PUBLIC_LEARNER',
    languagePref: 'en',
    avatarUrl: '',
    isActive: true,
  };

  db.users.push(newLearner);
  db.learnerProgress[newLearner._id] = { bookmarks: [], memorizedSurahs: [], memorizedParas: [] };
  saveDB();

  const token = signAccessToken(newLearner);
  const refreshToken = signRefreshToken(newLearner);
  const { passwordHash, ...safeUser } = newLearner;

  res.status(201).json({ token, refreshToken, user: safeUser, tenant: null });
});

function phonesMatch(phoneA, phoneB) {
  const dA = String(phoneA || '').replace(/[^0-9]/g, '');
  const dB = String(phoneB || '').replace(/[^0-9]/g, '');
  if (!dA || !dB || dA.length < 7 || dB.length < 7) return false;
  if (dA === dB) return true;
  if (dA.length >= 10 && dB.length >= 10 && dA.slice(-10) === dB.slice(-10)) return true;
  if (dA.length >= 9 && dB.length >= 9 && dA.slice(-9) === dB.slice(-9)) return true;
  return false;
}

app.post('/api/v1/auth/login', (req, res) => {
  const { identifier, password } = req.body;
  if (!identifier || !password) {
    return res.status(400).json({ error: 'Email/Phone and password are required.' });
  }
  const db = getDB();
  const cleanId = String(identifier).trim().toLowerCase();

  let user = db.users.find((u) => {
    if ((u.email || '').toLowerCase() === cleanId) return true;
    return phonesMatch(u.phone, cleanId);
  });

  // Fallback: check if parent entered Student Roll Number, Student Parent Phone, or Student Parent Email
  if (!user) {
    const matchedStudent = db.students.find((s) => {
      if ((s.rollNumber || '').toLowerCase() === cleanId) return true;
      if ((s.parentEmail || '').toLowerCase() === cleanId) return true;
      return phonesMatch(s.parentPhone, cleanId);
    });
    if (matchedStudent) {
      user = db.users.find((u) => u._id === matchedStudent.parentId);
      if (!user) {
        user = {
          _id: matchedStudent.parentId || `usr_parent_${Date.now()}`,
          madrassaId: matchedStudent.madrassaId,
          name: matchedStudent.fatherName || 'Parent',
          nameUrdu: matchedStudent.fatherNameUrdu || matchedStudent.fatherName || 'والدین',
          phone: matchedStudent.parentPhone || identifier,
          email: (
            matchedStudent.parentEmail || `parent.${Date.now().toString().slice(-5)}@madrassa.edu`
          ).toLowerCase(),
          loginPassword: matchedStudent.parentPassword || '123456',
          passwordHash: bcrypt.hashSync(matchedStudent.parentPassword || '123456', 10),
          role: 'PARENT',
          languagePref: 'ur',
          avatarUrl: '',
          isActive: true,
        };
        matchedStudent.parentId = user._id;
        db.users.push(user);
        saveDB();
      }
    }
  }

  if (!user) {
    return res.status(401).json({ error: 'Invalid email/phone or password.' });
  }
  const validPass =
    bcrypt.compareSync(password, user.passwordHash) ||
    (user.loginPassword && String(password) === String(user.loginPassword));
  if (!validPass) {
    return res.status(401).json({ error: 'Invalid email/phone or password.' });
  }

  let tenant = null;
  if (user.madrassaId) {
    tenant = db.madrassas.find((m) => m._id === user.madrassaId) || null;
    if (tenant && tenant.status === 'PENDING') {
      return res.status(403).json({
        error: 'Your Madrassa registration is currently PENDING approval by Super Admin.',
      });
    }
    if (tenant && tenant.status === 'SUSPENDED') {
      return res.status(403).json({
        error: 'Your Madrassa account has been SUSPENDED. Contact Platform Support.',
      });
    }
  }

  const token = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  const { passwordHash, ...safeUser } = user;

  res.json({ token, refreshToken, user: safeUser, tenant });
});

app.post('/api/v1/auth/refresh-token', (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(400).json({ error: 'Missing refresh token' });
  try {
    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
    const db = getDB();
    const user = db.users.find((u) => u._id === decoded.userId);
    if (!user) return res.status(401).json({ error: 'User not found' });
    return res.json({ token: signAccessToken(user) });
  } catch {
    return res.status(401).json({ error: 'Invalid refresh token' });
  }
});

app.get('/api/v1/auth/me', verifyToken, (req, res) => {
  const db = getDB();
  const { passwordHash, loginPassword, ...safeUser } = req.user;
  const tenant = req.user.madrassaId
    ? db.madrassas.find((m) => m._id === req.user.madrassaId) || null
    : null;
  const announcements = db.announcements.slice(0, 5);
  res.json({ user: safeUser, tenant, announcements });
});

app.post('/api/v1/auth/change-password', verifyToken, (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!newPassword || String(newPassword).trim().length < 4) {
    return res.status(400).json({ error: 'New password must be at least 4 characters.' });
  }
  const db = getDB();
  const user = db.users.find((u) => u._id === req.user._id);
  if (!user) return res.status(404).json({ error: 'User account not found.' });

  if (currentPassword) {
    const validCurrent =
      bcrypt.compareSync(currentPassword, user.passwordHash) ||
      (user.loginPassword && String(currentPassword) === String(user.loginPassword));
    if (!validCurrent) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }
  }

  const cleanNew = String(newPassword).trim();
  user.passwordHash = bcrypt.hashSync(cleanNew, 10);
  delete user.loginPassword;

  // Also clear any legacy plaintext password on linked student records
  if (user.role === 'PARENT') {
    for (const s of db.students.filter((st) => st.parentId === user._id)) {
      delete s.parentPassword;
    }
  }

  saveDB();
  res.json({ message: 'Password changed successfully!' });
});

app.post('/api/v1/auth/reset-password', (req, res) => {
  const { identifier, verification, newPassword } = req.body;
  if (!identifier || !verification || !newPassword) {
    return res.status(400).json({
      error: 'Registered ID, verification detail, and new password are required.',
    });
  }
  if (String(newPassword).trim().length < 4) {
    return res.status(400).json({ error: 'New password must be at least 4 characters.' });
  }

  const db = getDB();
  const cleanId = String(identifier).trim().toLowerCase();
  const cleanVerify = String(verification).trim().toLowerCase();

  let user = db.users.find((u) => {
    if ((u.email || '').toLowerCase() === cleanId) return true;
    return phonesMatch(u.phone, cleanId);
  });

  let matchedStudent = null;
  if (!user) {
    matchedStudent = db.students.find((s) => {
      if ((s.rollNumber || '').toLowerCase() === cleanId) return true;
      if ((s.parentEmail || '').toLowerCase() === cleanId) return true;
      return phonesMatch(s.parentPhone, cleanId);
    });
    if (matchedStudent) {
      user = db.users.find((u) => u._id === matchedStudent.parentId);
    }
  } else if (user.role === 'PARENT') {
    matchedStudent = db.students.find((s) => s.parentId === user._id);
  }

  if (!user || user.role === 'SUPER_ADMIN') {
    return res.status(404).json({ error: 'No matching Teacher or Parent account found.' });
  }

  // Verify the second identity field (Phone, Email, Roll Number, Father/Teacher Name, or CNIC)
  const matchesEmail = (user.email || '').toLowerCase() === cleanVerify;
  const matchesPhone = phonesMatch(user.phone, cleanVerify);
  const matchesName = (user.name || '').toLowerCase() === cleanVerify;
  const matchesCnic =
    user.teacherMeta?.cnic &&
    String(user.teacherMeta.cnic).replace(/[^0-9]/g, '') === cleanVerify.replace(/[^0-9]/g, '');

  const childStudents = db.students.filter(
    (s) => s.parentId === user._id || phonesMatch(s.parentPhone, user.phone)
  );
  const matchesChild = childStudents.some(
    (s) =>
      (s.rollNumber || '').toLowerCase() === cleanVerify ||
      (s.name || '').toLowerCase() === cleanVerify ||
      (s.fatherName || '').toLowerCase() === cleanVerify ||
      (s.parentEmail || '').toLowerCase() === cleanVerify ||
      phonesMatch(s.parentPhone, cleanVerify)
  );

  if (!matchesEmail && !matchesPhone && !matchesName && !matchesCnic && !matchesChild) {
    return res.status(401).json({
      error: 'Verification detail did not match our records (enter registered Mobile, Email, or Child Roll #).',
    });
  }

  const cleanNew = String(newPassword).trim();
  user.passwordHash = bcrypt.hashSync(cleanNew, 10);
  delete user.loginPassword;
  for (const s of childStudents) {
    delete s.parentPassword;
  }

  saveDB();
  res.json({ message: 'Your new password has been saved! You can now sign in.' });
});

// ============================================================================
// B. SUPER ADMIN ROUTES (/api/v1/super-admin)
// ============================================================================
app.get(
  '/api/v1/super-admin/madrassas',
  verifyToken,
  requireRole(['SUPER_ADMIN']),
  (req, res) => {
    const db = getDB();
    const enriched = db.madrassas.map((m) => {
      const adminUser = db.users.find(
        (u) => u.madrassaId === m._id && u.role === 'MADRASSA_ADMIN'
      );
      return {
        ...m,
        adminName: adminUser?.name || 'Admin',
        adminEmail: adminUser?.email || m.email,
        studentCount: db.students.filter((s) => s.madrassaId === m._id).length,
        teacherCount: db.users.filter((u) => u.madrassaId === m._id && u.role === 'TEACHER').length,
        classCount: db.classes.filter((c) => c.madrassaId === m._id).length,
      };
    });
    res.json({ madrassas: enriched });
  }
);

app.patch(
  '/api/v1/super-admin/madrassas/:id/status',
  verifyToken,
  requireRole(['SUPER_ADMIN']),
  (req, res) => {
    const { status } = req.body;
    if (!['ACTIVE', 'PENDING', 'SUSPENDED'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }
    const db = getDB();
    const mad = db.madrassas.find((m) => m._id === req.params.id);
    if (!mad) return res.status(404).json({ error: 'Madrassa not found' });
    mad.status = status;
    saveDB();
    res.json({ madrassa: mad });
  }
);

app.patch(
  '/api/v1/super-admin/madrassas/:id/plan',
  verifyToken,
  requireRole(['SUPER_ADMIN']),
  (req, res) => {
    const { subscriptionPlan } = req.body;
    const db = getDB();
    const mad = db.madrassas.find((m) => m._id === req.params.id);
    if (!mad) return res.status(404).json({ error: 'Madrassa not found' });
    mad.subscriptionPlan = subscriptionPlan;
    saveDB();
    res.json({ madrassa: mad });
  }
);

app.delete(
  '/api/v1/super-admin/madrassas/:id',
  verifyToken,
  requireRole(['SUPER_ADMIN']),
  (req, res) => {
    const db = getDB();
    const idx = db.madrassas.findIndex((m) => m._id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Madrassa not found' });
    db.madrassas.splice(idx, 1);
    db.users = db.users.filter((u) => u.madrassaId !== req.params.id);
    db.students = db.students.filter((s) => s.madrassaId !== req.params.id);
    db.classes = db.classes.filter((c) => c.madrassaId !== req.params.id);
    saveDB();
    res.json({ deleted: true });
  }
);

app.get(
  '/api/v1/super-admin/analytics',
  verifyToken,
  requireRole(['SUPER_ADMIN']),
  (req, res) => {
    const db = getDB();
    res.json({
      totalMadaris: db.madrassas.length,
      activeMadaris: db.madrassas.filter((m) => m.status === 'ACTIVE').length,
      pendingMadaris: db.madrassas.filter((m) => m.status === 'PENDING').length,
      suspendedMadaris: db.madrassas.filter((m) => m.status === 'SUSPENDED').length,
      totalStudents: db.students.length,
      totalTeachers: db.users.filter((u) => u.role === 'TEACHER').length,
      totalHifzLogs: db.hifzLogs.length,
      totalPublicLearners: db.users.filter((u) => u.role === 'PUBLIC_LEARNER').length,
      announcements: db.announcements,
    });
  }
);

app.post(
  '/api/v1/super-admin/announcements',
  verifyToken,
  requireRole(['SUPER_ADMIN']),
  (req, res) => {
    const { title, message, targetRole = 'ALL' } = req.body;
    if (!title || !message) return res.status(400).json({ error: 'Title and message required' });
    const db = getDB();
    const ann = {
      _id: `ann_${Date.now()}`,
      title,
      message,
      targetRole,
      createdBy: req.user.name,
      createdAt: new Date().toISOString(),
    };
    db.announcements.unshift(ann);
    saveDB();
    res.status(201).json({ announcement: ann });
  }
);

// ============================================================================
// C. MADRASSA ADMIN ROUTES (/api/v1/admin) — STRICT TENANT ISOLATION
// ============================================================================
app.get(
  '/api/v1/admin/settings',
  verifyToken,
  requireRole(['MADRASSA_ADMIN']),
  tenantIsolation,
  (req, res) => {
    res.json({ madrassa: req.tenant });
  }
);

app.put(
  '/api/v1/admin/settings',
  verifyToken,
  requireRole(['MADRASSA_ADMIN']),
  tenantIsolation,
  (req, res) => {
    const db = getDB();
    const mad = db.madrassas.find((m) => m._id === req.madrassaId);
    const { name, nameUrdu, address, phone, email, logoUrl, whatsappConfig, smsConfig } = req.body;
    if (name) mad.name = name;
    if (nameUrdu !== undefined) mad.nameUrdu = nameUrdu;
    if (address !== undefined) mad.address = address;
    if (phone !== undefined) mad.phone = phone;
    if (email !== undefined) mad.email = email;
    if (logoUrl !== undefined) mad.logoUrl = logoUrl;
    if (whatsappConfig) {
      mad.whatsappConfig = { ...mad.whatsappConfig, ...whatsappConfig };
    }
    if (smsConfig) {
      mad.smsConfig = { ...(mad.smsConfig || {}), ...smsConfig };
    }
    saveDB();
    res.json({ madrassa: mad });
  }
);

app.post(
  '/api/v1/admin/upload-logo',
  verifyToken,
  requireRole(['MADRASSA_ADMIN']),
  tenantIsolation,
  uploadLogo.single('logo'),
  (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No logo file provided' });
    const logoUrl = `/uploads/logos/${req.file.filename}`;
    const db = getDB();
    const mad = db.madrassas.find((m) => m._id === req.madrassaId);
    mad.logoUrl = logoUrl;
    saveDB();
    res.json({ logoUrl });
  }
);

// Classes CRUD
app.get(
  '/api/v1/admin/classes',
  verifyToken,
  requireRole(['MADRASSA_ADMIN', 'TEACHER']),
  tenantIsolation,
  (req, res) => {
    const db = getDB();
    const classes = db.classes
      .filter((c) => c.madrassaId === req.madrassaId)
      .map((c) => {
        const teacher = db.users.find((u) => u._id === c.teacherId);
        const studentCount = db.students.filter((s) => s.classId === c._id).length;
        return {
          ...c,
          teacherName: teacher?.name || 'Unassigned',
          teacherNameUrdu: teacher?.nameUrdu || '',
          studentCount,
        };
      });
    res.json({ classes });
  }
);

app.post(
  '/api/v1/admin/classes',
  verifyToken,
  requireRole(['MADRASSA_ADMIN']),
  tenantIsolation,
  (req, res) => {
    const { name, nameUrdu, code, type, teacherId, schedule, roomNumber, capacity } = req.body;
    if (!name || !teacherId) return res.status(400).json({ error: 'Class name and teacher required' });
    const db = getDB();
    const newCls = {
      _id: `cls_${Date.now()}`,
      madrassaId: req.madrassaId,
      name,
      nameUrdu: nameUrdu || name,
      code: (code || `CLS-${db.classes.length + 1}`).toUpperCase(),
      type: type || 'HIFZ',
      teacherId,
      schedule: schedule || 'Fajr - Asr (06:00 AM - 04:00 PM)',
      roomNumber: roomNumber || 'Hall 1',
      capacity: Number(capacity) || 25,
      isActive: true,
    };
    db.classes.push(newCls);
    saveDB();
    res.status(201).json({ classBatch: newCls });
  }
);

app.put(
  '/api/v1/admin/classes/:id',
  verifyToken,
  requireRole(['MADRASSA_ADMIN']),
  tenantIsolation,
  (req, res) => {
    const db = getDB();
    const cls = db.classes.find((c) => c._id === req.params.id && c.madrassaId === req.madrassaId);
    if (!cls) return res.status(404).json({ error: 'Class not found' });
    Object.assign(cls, req.body, { _id: cls._id, madrassaId: cls.madrassaId });
    saveDB();
    res.json({ classBatch: cls });
  }
);

app.delete(
  '/api/v1/admin/classes/:id',
  verifyToken,
  requireRole(['MADRASSA_ADMIN']),
  tenantIsolation,
  (req, res) => {
    const db = getDB();
    const idx = db.classes.findIndex(
      (c) => c._id === req.params.id && c.madrassaId === req.madrassaId
    );
    if (idx === -1) return res.status(404).json({ error: 'Class not found' });
    db.classes.splice(idx, 1);
    saveDB();
    res.json({ deleted: true });
  }
);

// Teachers CRUD + Attendance + Salary
app.get(
  '/api/v1/admin/teachers',
  verifyToken,
  requireRole(['MADRASSA_ADMIN']),
  tenantIsolation,
  (req, res) => {
    const db = getDB();
    const todayKey = getTodayKey();
    const teachers = db.users
      .filter((u) => u.madrassaId === req.madrassaId && u.role === 'TEACHER')
      .map(({ passwordHash, loginPassword, ...u }) => {
        const tatt = db.teacherAttendance.find(
          (t) => t.teacherId === u._id && t.dateKey === todayKey
        );
        const salaryRecord = db.teacherAttendance.find(
          (t) => t.teacherId === u._id && t.salaryPaidMonth === todayKey.slice(0, 7)
        );
        return {
          ...u,
          todayStatus: tatt?.status || 'NOT_MARKED',
          salaryPaidThisMonth: Boolean(salaryRecord?.salaryPaid),
        };
      });
    res.json({ teachers });
  }
);

app.post(
  '/api/v1/admin/teachers',
  verifyToken,
  requireRole(['MADRASSA_ADMIN']),
  tenantIsolation,
  (req, res) => {
    const {
      name,
      nameUrdu,
      email,
      phone,
      password,
      cnic,
      address,
      qualification,
      specialization,
      monthlySalary,
      joiningDate,
    } = req.body;
    if (!name || !email || !phone) {
      return res.status(400).json({ error: 'Name, email, and phone are required' });
    }
    const db = getDB();
    if (db.users.some((u) => (u.email || '').toLowerCase() === email.toLowerCase())) {
      return res.status(409).json({ error: 'Email already exists' });
    }
    const cleanPass = String(password || '123456').trim() || '123456';
    const newTeacher = {
      _id: `usr_teacher_${Date.now()}`,
      madrassaId: req.madrassaId,
      name,
      nameUrdu: nameUrdu || name,
      phone,
      email: email.toLowerCase(),
      loginPassword: cleanPass,
      passwordHash: bcrypt.hashSync(cleanPass, 10),
      role: 'TEACHER',
      languagePref: 'ur',
      avatarUrl: '',
      isActive: true,
      teacherMeta: {
        cnic: cnic || '',
        address: address || '',
        qualification: qualification || 'Hafiz & Qari',
        specialization: specialization || 'Hifz-ul-Quran',
        monthlySalary: Number(monthlySalary) || 40000,
        joiningDate: joiningDate || getTodayKey(),
      },
    };
    db.users.push(newTeacher);
    saveDB();
    const { passwordHash, ...safeTeacher } = newTeacher;
    res.status(201).json({ teacher: safeTeacher });
  }
);

app.put(
  '/api/v1/admin/teachers/:id',
  verifyToken,
  requireRole(['MADRASSA_ADMIN']),
  tenantIsolation,
  (req, res) => {
    const db = getDB();
    const teacher = db.users.find(
      (u) => u._id === req.params.id && u.madrassaId === req.madrassaId && u.role === 'TEACHER'
    );
    if (!teacher) return res.status(404).json({ error: 'Teacher not found' });
    if (req.body.name !== undefined) teacher.name = req.body.name;
    if (req.body.nameUrdu !== undefined) teacher.nameUrdu = req.body.nameUrdu;
    if (req.body.phone !== undefined) teacher.phone = req.body.phone;
    if (req.body.email !== undefined && req.body.email.trim()) {
      teacher.email = req.body.email.trim().toLowerCase();
    }
    if (req.body.password !== undefined && String(req.body.password).trim()) {
      const cleanPass = String(req.body.password).trim();
      teacher.loginPassword = cleanPass;
      teacher.passwordHash = bcrypt.hashSync(cleanPass, 10);
    }
    if (req.body.teacherMeta) {
      teacher.teacherMeta = { ...teacher.teacherMeta, ...req.body.teacherMeta };
    }
    saveDB();
    const { passwordHash, ...safeTeacher } = teacher;
    res.json({ teacher: safeTeacher });
  }
);

app.delete(
  '/api/v1/admin/teachers/:id',
  verifyToken,
  requireRole(['MADRASSA_ADMIN']),
  tenantIsolation,
  (req, res) => {
    const db = getDB();
    const idx = db.users.findIndex(
      (u) => u._id === req.params.id && u.madrassaId === req.madrassaId && u.role === 'TEACHER'
    );
    if (idx === -1) return res.status(404).json({ error: 'Teacher not found' });
    db.users.splice(idx, 1);
    saveDB();
    res.json({ deleted: true });
  }
);

app.post(
  '/api/v1/admin/teachers/attendance',
  verifyToken,
  requireRole(['MADRASSA_ADMIN']),
  tenantIsolation,
  (req, res) => {
    const { teacherId, status } = req.body;
    const db = getDB();
    const todayKey = getTodayKey();
    let rec = db.teacherAttendance.find(
      (t) => t.madrassaId === req.madrassaId && t.teacherId === teacherId && t.dateKey === todayKey
    );
    if (rec) {
      rec.status = status;
    } else {
      rec = {
        _id: `tatt_${Date.now()}`,
        madrassaId: req.madrassaId,
        teacherId,
        dateKey: todayKey,
        status,
        salaryPaidMonth: todayKey.slice(0, 7),
        salaryPaid: false,
      };
      db.teacherAttendance.push(rec);
    }
    saveDB();
    res.json({ record: rec });
  }
);

app.patch(
  '/api/v1/admin/teachers/:id/salary-pay',
  verifyToken,
  requireRole(['MADRASSA_ADMIN']),
  tenantIsolation,
  (req, res) => {
    const db = getDB();
    const todayKey = getTodayKey();
    const month = todayKey.slice(0, 7);
    let rec = db.teacherAttendance.find(
      (t) =>
        t.madrassaId === req.madrassaId &&
        t.teacherId === req.params.id &&
        t.salaryPaidMonth === month
    );
    if (rec) {
      rec.salaryPaid = true;
    } else {
      rec = {
        _id: `tatt_${Date.now()}`,
        madrassaId: req.madrassaId,
        teacherId: req.params.id,
        dateKey: todayKey,
        status: 'PRESENT',
        salaryPaidMonth: month,
        salaryPaid: true,
      };
      db.teacherAttendance.push(rec);
    }
    saveDB();
    res.json({ salaryPaid: true, record: rec });
  }
);

// Students & Auto-Parent Sibling Linking
app.get(
  '/api/v1/admin/students',
  verifyToken,
  requireRole(['MADRASSA_ADMIN', 'TEACHER']),
  tenantIsolation,
  (req, res) => {
    const db = getDB();
    const todayKey = getTodayKey();
    const students = db.students
      .filter((s) => s.madrassaId === req.madrassaId)
      .map(({ parentPassword, ...s }) => {
        const cls = db.classes.find((c) => c._id === s.classId);
        const parent = db.users.find((u) => u._id === s.parentId);
        return {
          ...s,
          className: cls?.name || 'Hifz Class',
          parentPhone: parent?.phone || s.parentPhone || '',
          parentEmail: parent?.email || s.parentEmail || '',
          todayNamaz: s.dailyNamaz?.[todayKey] || {
            Fajr: false,
            Dhuhr: false,
            Asr: false,
            Maghrib: false,
            Isha: false,
          },
        };
      });
    res.json({ students });
  }
);

app.get(
  '/api/v1/admin/students/:id',
  verifyToken,
  requireRole(['MADRASSA_ADMIN', 'TEACHER']),
  tenantIsolation,
  (req, res) => {
    const db = getDB();
    const stu = db.students.find(
      (s) => s._id === req.params.id && s.madrassaId === req.madrassaId
    );
    if (!stu) return res.status(404).json({ error: 'Student not found' });
    res.json({ student: stu });
  }
);

app.post(
  '/api/v1/admin/students',
  verifyToken,
  requireRole(['MADRASSA_ADMIN']),
  tenantIsolation,
  (req, res) => {
    const {
      name,
      nameUrdu,
      fatherName,
      fatherNameUrdu,
      fatherCnic,
      parentPhone,
      parentEmail,
      parentPassword,
      address,
      bloodGroup,
      dob,
      gender,
      classId,
      currentTrack,
      startingPara,
      startingSurah,
      startingAyah,
      monthlyFee,
      admissionDate,
    } = req.body;

    if (!name || !fatherName || !parentPhone) {
      return res.status(400).json({ error: 'Name, fatherName, and parentPhone are required' });
    }

    const db = getDB();

    let targetClassId = classId;
    if (!targetClassId) {
      let defaultCls = db.classes.find((c) => c.madrassaId === req.madrassaId);
      if (!defaultCls) {
        const firstTeacher = db.users.find(
          (u) => u.madrassaId === req.madrassaId && u.role === 'TEACHER'
        );
        defaultCls = {
          _id: `cls_${Date.now()}`,
          madrassaId: req.madrassaId,
          name: 'Hifz Halqa A',
          nameUrdu: 'حلقہ حفظ الف',
          code: 'HFZ-01',
          type: 'HIFZ',
          teacherId: firstTeacher?._id || '',
          schedule: 'Fajr to Asr (06:30 AM - 03:30 PM)',
          isActive: true,
        };
        db.classes.push(defaultCls);
      }
      targetClassId = defaultCls._id;
    }

    const cleanParentPass = String(parentPassword || '123456').trim() || '123456';
    const cleanParentEmail = (
      (parentEmail && String(parentEmail).trim()) ||
      `parent.${Date.now().toString().slice(-5)}@${req.tenant.slug}.edu`
    ).toLowerCase();

    let parentUser = db.users.find(
      (u) =>
        u.madrassaId === req.madrassaId &&
        u.role === 'PARENT' &&
        (phonesMatch(u.phone, parentPhone) ||
          (parentEmail && (u.email || '').toLowerCase() === cleanParentEmail))
    );
    let parentCreated = false;

    if (!parentUser) {
      parentUser = {
        _id: `usr_parent_${Date.now()}`,
        madrassaId: req.madrassaId,
        name: fatherName,
        nameUrdu: fatherNameUrdu || fatherName,
        phone: parentPhone,
        email: cleanParentEmail,
        loginPassword: cleanParentPass,
        passwordHash: bcrypt.hashSync(cleanParentPass, 10),
        role: 'PARENT',
        languagePref: 'ur',
        avatarUrl: '',
        isActive: true,
      };
      db.users.push(parentUser);
      parentCreated = true;
    } else {
      parentUser.phone = parentPhone;
      if (parentEmail && String(parentEmail).trim()) {
        parentUser.email = cleanParentEmail;
      }
      if (parentPassword && String(parentPassword).trim()) {
        parentUser.loginPassword = cleanParentPass;
        parentUser.passwordHash = bcrypt.hashSync(cleanParentPass, 10);
      }
    }

    const stuCount = db.students.filter((s) => s.madrassaId === req.madrassaId).length;
    const rollNumber = `${req.tenant.slug.slice(0, 2).toUpperCase()}-${101 + stuCount}`;
    const startPara = Number(startingPara) || 1;
    const startSurah = Number(startingSurah) || (startPara === 30 ? 78 : 2);
    const startAyah = Number(startingAyah) || 1;
    const completedCount = Math.max(0, startPara - 1);

    const newStudent = {
      _id: `stu_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      madrassaId: req.madrassaId,
      rollNumber,
      name,
      nameUrdu: nameUrdu || name,
      fatherName,
      fatherNameUrdu: fatherNameUrdu || fatherName,
      fatherCnic: fatherCnic || '',
      parentPhone,
      parentEmail: parentUser.email,
      parentPassword: parentUser.loginPassword || cleanParentPass,
      address: address || '',
      bloodGroup: bloodGroup || '',
      dob: dob || '2015-01-01',
      gender: gender || 'Male',
      parentId: parentUser._id,
      classId: targetClassId,
      currentTrack: currentTrack || 'HIFZ',
      currentPosition: { para: startPara, surah: startSurah, ayah: startAyah },
      completedParas: Array.from({ length: completedCount }, (_, i) => i + 1),
      monthlyFee: Number(monthlyFee) || 3500,
      admissionDate: admissionDate || getTodayKey(),
      streakDays: 0,
      isActive: true,
    };

    db.students.push(newStudent);
    saveDB();
    res.status(201).json({
      student: newStudent,
      linkedParent: {
        _id: parentUser._id,
        phone: parentUser.phone,
        email: parentUser.email,
        loginPassword: parentUser.loginPassword || cleanParentPass,
        newlyCreated: parentCreated,
      },
    });
  }
);

app.put(
  '/api/v1/admin/students/:id',
  verifyToken,
  requireRole(['MADRASSA_ADMIN']),
  tenantIsolation,
  (req, res) => {
    const db = getDB();
    const stu = db.students.find(
      (s) => s._id === req.params.id && s.madrassaId === req.madrassaId
    );
    if (!stu) return res.status(404).json({ error: 'Student not found' });

    const {
      name,
      nameUrdu,
      fatherName,
      fatherCnic,
      parentPhone,
      parentEmail,
      parentPassword,
      dob,
      gender,
      bloodGroup,
      address,
      classId,
      currentTrack,
      monthlyFee,
      currentPosition,
      currentPara,
      currentSurah,
      currentAyah,
      completedParas,
      streakDays,
    } = req.body;

    if (name !== undefined) stu.name = name;
    if (nameUrdu !== undefined) stu.nameUrdu = nameUrdu;
    if (fatherName !== undefined) stu.fatherName = fatherName;
    if (fatherCnic !== undefined) stu.fatherCnic = fatherCnic;
    if (dob !== undefined) stu.dob = dob;
    if (gender !== undefined) stu.gender = gender;
    if (bloodGroup !== undefined) stu.bloodGroup = bloodGroup;
    if (address !== undefined) stu.address = address;
    if (classId !== undefined) stu.classId = classId;
    if (currentTrack !== undefined) stu.currentTrack = currentTrack;
    if (monthlyFee !== undefined) stu.monthlyFee = Number(monthlyFee);
    if (streakDays !== undefined) stu.streakDays = Number(streakDays);
    if (parentPhone !== undefined) stu.parentPhone = parentPhone;
    if (parentEmail !== undefined) stu.parentEmail = parentEmail;
    if (parentPassword !== undefined && String(parentPassword).trim()) {
      stu.parentPassword = String(parentPassword).trim();
    }

    if (currentPosition && typeof currentPosition === 'object') {
      stu.currentPosition = {
        para: Number(currentPosition.para) || stu.currentPosition?.para || 1,
        surah: Number(currentPosition.surah) || stu.currentPosition?.surah || 1,
        ayah: Number(currentPosition.ayah) || stu.currentPosition?.ayah || 1,
      };
    } else if (
      currentPara !== undefined ||
      currentSurah !== undefined ||
      currentAyah !== undefined
    ) {
      stu.currentPosition = {
        para: Number(currentPara) || stu.currentPosition?.para || 1,
        surah: Number(currentSurah) || stu.currentPosition?.surah || 1,
        ayah: Number(currentAyah) || stu.currentPosition?.ayah || 1,
      };
    }

    if (Array.isArray(completedParas)) {
      stu.completedParas = [...new Set(completedParas.map(Number).filter((p) => p >= 1 && p <= 30))].sort(
        (a, b) => a - b
      );
    }

    let parent = db.users.find((u) => u._id === stu.parentId);
    if (!parent) {
      const cleanPass = stu.parentPassword || '123456';
      parent = {
        _id: stu.parentId || `usr_parent_${Date.now()}`,
        madrassaId: req.madrassaId,
        name: stu.fatherName || 'Parent',
        nameUrdu: stu.fatherNameUrdu || stu.fatherName || 'والدین',
        phone: stu.parentPhone || '',
        email: (
          stu.parentEmail || `parent.${Date.now().toString().slice(-5)}@${req.tenant.slug}.edu`
        ).toLowerCase(),
        loginPassword: cleanPass,
        passwordHash: bcrypt.hashSync(cleanPass, 10),
        role: 'PARENT',
        languagePref: 'ur',
        avatarUrl: '',
        isActive: true,
      };
      stu.parentId = parent._id;
      db.users.push(parent);
    } else {
      if (fatherName !== undefined) parent.name = fatherName;
      if (parentPhone !== undefined && String(parentPhone).trim()) {
        parent.phone = String(parentPhone).trim();
      }
      if (parentEmail !== undefined && String(parentEmail).trim()) {
        parent.email = String(parentEmail).trim().toLowerCase();
      }
      if (parentPassword !== undefined && String(parentPassword).trim()) {
        const cleanPass = String(parentPassword).trim();
        parent.loginPassword = cleanPass;
        parent.passwordHash = bcrypt.hashSync(cleanPass, 10);
      }
    }

    saveDB();
    res.json({ student: stu });
  }
);

app.delete(
  '/api/v1/admin/students/:id',
  verifyToken,
  requireRole(['MADRASSA_ADMIN']),
  tenantIsolation,
  (req, res) => {
    const db = getDB();
    const idx = db.students.findIndex(
      (s) => s._id === req.params.id && s.madrassaId === req.madrassaId
    );
    if (idx === -1) return res.status(404).json({ error: 'Student not found' });
    db.students.splice(idx, 1);
    saveDB();
    res.json({ deleted: true });
  }
);

// Fees Management
app.get(
  '/api/v1/admin/fees',
  verifyToken,
  requireRole(['MADRASSA_ADMIN']),
  tenantIsolation,
  (req, res) => {
    const db = getDB();
    const invoices = db.feeInvoices
      .filter((i) => i.madrassaId === req.madrassaId)
      .map((i) => {
        const stu = db.students.find((s) => s._id === i.studentId);
        return {
          ...i,
          studentName: stu?.name || 'Unknown',
          studentNameUrdu: stu?.nameUrdu || '',
          rollNumber: stu?.rollNumber || '',
        };
      });
    res.json({ invoices });
  }
);

function generateMonthlyInvoicesForMadrassa(db, madrassaId, month) {
  const activeStudents = db.students.filter(
    (s) => s.madrassaId === madrassaId && s.isActive
  );
  let createdCount = 0;
  for (const stu of activeStudents) {
    const exists = db.feeInvoices.some(
      (i) => i.madrassaId === madrassaId && i.studentId === stu._id && i.month === month
    );
    if (exists) continue;
    const isFullHafiz = (stu.completedParas?.length || 0) >= 30;
    const amount = isFullHafiz ? 0 : stu.monthlyFee || 3500;
    db.feeInvoices.unshift({
      _id: `inv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      madrassaId,
      studentId: stu._id,
      parentId: stu.parentId,
      month,
      amount,
      paidAmount: 0,
      dueDate: `${month}-10`,
      status: amount === 0 ? 'PAID' : 'UNPAID',
      paidAt: amount === 0 ? new Date().toISOString() : null,
      receiptNumber: `RCP-${month.replace('-', '')}-${stu.rollNumber}`,
      paymentMethod: amount === 0 ? 'Scholarship' : 'None',
    });
    createdCount++;
  }
  return createdCount;
}

app.post(
  '/api/v1/admin/fees/generate-monthly',
  verifyToken,
  requireRole(['MADRASSA_ADMIN']),
  tenantIsolation,
  (req, res) => {
    const month = req.body.month || getTodayKey().slice(0, 7);
    const db = getDB();
    const createdCount = generateMonthlyInvoicesForMadrassa(db, req.madrassaId, month);
    saveDB();
    res.status(201).json({ createdCount, month });
  }
);

app.patch(
  '/api/v1/admin/fees/:invoiceId/pay',
  verifyToken,
  requireRole(['MADRASSA_ADMIN']),
  tenantIsolation,
  (req, res) => {
    const db = getDB();
    const inv = db.feeInvoices.find(
      (i) => i._id === req.params.invoiceId && i.madrassaId === req.madrassaId
    );
    if (!inv) return res.status(404).json({ error: 'Invoice not found' });

    const payAmount = Number(req.body.paidAmount ?? inv.amount);
    inv.paidAmount = Math.min(inv.amount, Math.max(0, payAmount));
    if (inv.paidAmount >= inv.amount) {
      inv.status = 'PAID';
    } else if (inv.paidAmount > 0) {
      inv.status = 'PARTIAL';
    } else {
      inv.status = 'UNPAID';
    }
    inv.paidAt = inv.paidAmount > 0 ? new Date().toISOString() : null;
    inv.paymentMethod = req.body.paymentMethod || 'Cash';
    saveDB();
    res.json({ invoice: inv });
  }
);

app.get(
  '/api/v1/admin/analytics',
  verifyToken,
  requireRole(['MADRASSA_ADMIN']),
  tenantIsolation,
  (req, res) => {
    const db = getDB();
    const todayKey = getTodayKey();
    const students = db.students.filter((s) => s.madrassaId === req.madrassaId);
    const teachers = db.users.filter((u) => u.madrassaId === req.madrassaId && u.role === 'TEACHER');
    const classes = db.classes.filter((c) => c.madrassaId === req.madrassaId);
    const invoices = db.feeInvoices.filter((i) => i.madrassaId === req.madrassaId);
    const todayAtt = db.attendance.filter(
      (a) => a.madrassaId === req.madrassaId && a.dateKey === todayKey
    );
    const presentCount = todayAtt.filter((a) => a.status === 'PRESENT' || a.status === 'LATE').length;
    const attendancePct =
      todayAtt.length > 0 ? Math.round((presentCount / todayAtt.length) * 100) : 94;

    const totalBilled = invoices.reduce((s, i) => s + i.amount, 0);
    const totalCollected = invoices.reduce((s, i) => s + i.paidAmount, 0);

    const topStudents = [...students]
      .sort((a, b) => b.completedParas.length - a.completedParas.length)
      .slice(0, 5);

    res.json({
      totalStudents: students.length,
      totalHuffaz: students.filter((s) => (s.completedParas?.length || 0) >= 30).length,
      totalTeachers: teachers.length,
      totalClasses: classes.length,
      attendancePct,
      totalBilled,
      totalCollected,
      pendingRevenue: totalBilled - totalCollected,
      topStudents,
      announcements: db.announcements,
    });
  }
);

// ============================================================================
// D. TEACHER & HIFZ OPERATIONS ROUTES (/api/v1/teacher)
// ============================================================================
app.get(
  '/api/v1/teacher/my-classes',
  verifyToken,
  requireRole(['TEACHER', 'MADRASSA_ADMIN']),
  tenantIsolation,
  (req, res) => {
    const db = getDB();
    const todayKey = getTodayKey();
    let tenantClasses = db.classes.filter((c) => c.madrassaId === req.madrassaId);

    if (tenantClasses.length === 0) {
      const defaultCls = {
        _id: `cls_${Date.now()}`,
        madrassaId: req.madrassaId,
        name: 'Hifz Halqa A',
        nameUrdu: 'حلقہ حفظ الف',
        code: 'HFZ-01',
        type: 'HIFZ',
        teacherId: req.user.role === 'TEACHER' ? req.user._id : '',
        schedule: 'Fajr to Asr (06:30 AM - 03:30 PM)',
        isActive: true,
      };
      db.classes.push(defaultCls);
      tenantClasses = [defaultCls];
      for (const s of db.students.filter((st) => st.madrassaId === req.madrassaId && !st.classId)) {
        s.classId = defaultCls._id;
      }
      saveDB();
    }

    let classes =
      req.user.role === 'MADRASSA_ADMIN'
        ? tenantClasses
        : tenantClasses.filter((c) => c.teacherId === req.user._id);

    // If teacher hasn't been explicitly assigned a specific class yet, show all classes of their Madrassa
    if (classes.length === 0) {
      classes = tenantClasses;
    }

    const enriched = classes.map((cls) => {
      const clsStudents = db.students.filter((s) => s.classId === cls._id && s.isActive);
      const attCount = db.attendance.filter(
        (a) => a.classId === cls._id && a.dateKey === todayKey
      ).length;
      const logCount = db.hifzLogs.filter(
        (l) => l.classId === cls._id && l.dateKey === todayKey
      ).length;
      return {
        ...cls,
        studentCount: clsStudents.length,
        attendanceMarkedCount: attCount,
        sabqLoggedCount: logCount,
      };
    });

    res.json({ classes: enriched });
  }
);

app.get(
  '/api/v1/teacher/classes/:classId/students-today',
  verifyToken,
  requireRole(['TEACHER', 'MADRASSA_ADMIN']),
  tenantIsolation,
  (req, res) => {
    const db = getDB();
    const todayKey = getTodayKey();
    const cls = db.classes.find(
      (c) => c._id === req.params.classId && c.madrassaId === req.madrassaId
    );
    if (!cls) return res.status(404).json({ error: 'Class not found' });

    const students = db.students
      .filter((s) => s.madrassaId === req.madrassaId && s.classId === cls._id && s.isActive)
      .map((stu) => {
        const todayAtt = db.attendance.find(
          (a) => a.studentId === stu._id && a.dateKey === todayKey
        );
        const todayLog = db.hifzLogs.find(
          (l) => l.studentId === stu._id && l.dateKey === todayKey
        );
        const suggestedNextSabq = computeNextSabqRange(stu, db);
        return {
          ...stu,
          todayAttendance: todayAtt || null,
          todayHifzLog: todayLog || null,
          suggestedNextSabq,
          todayNamaz: stu.dailyNamaz?.[todayKey] || {
            Fajr: false,
            Dhuhr: false,
            Asr: false,
            Maghrib: false,
            Isha: false,
          },
        };
      });

    res.json({ classBatch: cls, todayKey, students });
  }
);

app.post(
  '/api/v1/teacher/attendance/bulk',
  verifyToken,
  requireRole(['TEACHER', 'MADRASSA_ADMIN']),
  tenantIsolation,
  async (req, res) => {
    const {
      classId,
      records,
      dateKey = getTodayKey(),
      notifyAbsent = true,
      sendSms = true,
    } = req.body;
    const db = getDB();
    const list = Array.isArray(records) ? records : [];
    const saved = [];

    for (const item of list) {
      const stu = db.students.find(
        (s) => s._id === item.studentId && s.madrassaId === req.madrassaId
      );
      if (!stu) continue;

      let existing = db.attendance.find(
        (a) => a.studentId === stu._id && a.dateKey === dateKey && a.madrassaId === req.madrassaId
      );
      if (existing) {
        existing.status = item.status;
        existing.remarks = item.remarks || '';
        existing.teacherId = req.user._id;
      } else {
        existing = {
          _id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          madrassaId: req.madrassaId,
          classId: classId || stu.classId,
          studentId: stu._id,
          teacherId: req.user._id,
          date: new Date().toISOString(),
          dateKey,
          status: item.status || 'PRESENT',
          remarks: item.remarks || '',
        };
        db.attendance.unshift(existing);
      }
      saved.push(existing);

      if (notifyAbsent && (existing.status === 'ABSENT' || existing.status === 'LATE')) {
        const parent = db.users.find((u) => u._id === stu.parentId);
        if (parent) {
          const msg = formatAttendanceWhatsappMessage({
            student: stu,
            record: existing,
            madrassaName: req.tenant.name,
          });
          const waRes = await dispatchWhatsappCloudMessage({
            toPhone: parent.phone,
            whatsappConfig: req.tenant.whatsappConfig,
            messageBodyEn: msg.en,
            messageBodyUr: msg.ur,
          });
          let channelStr = 'WhatsApp';
          if (sendSms) {
            await dispatchSmsMessage({
              toPhone: parent.phone,
              smsConfig: req.tenant.smsConfig,
              smsBody: msg.smsShort,
            });
            channelStr = 'WhatsApp + SMS';
          }
          db.notifications.unshift({
            _id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 4)}`,
            madrassaId: req.madrassaId,
            studentId: stu._id,
            recipientName: parent.name,
            recipientPhone: parent.phone,
            channel: channelStr,
            notificationType: 'Attendance Alert',
            deliveryStatus: `${waRes.deliveryStatus}${sendSms ? ' & SMS Sent' : ''}`,
            whatsappMessageId: waRes.whatsappMessageId,
            messageBodyEn: msg.en,
            messageBodyUr: msg.ur,
            smsBody: msg.smsShort,
            sentAt: new Date().toISOString(),
          });
        }
      }
    }

    saveDB();
    res.json({ updatedCount: saved.length, records: saved });
  }
);

app.post(
  '/api/v1/teacher/upload-voice-note',
  verifyToken,
  requireRole(['TEACHER', 'MADRASSA_ADMIN']),
  tenantIsolation,
  uploadVoice.single('audio'),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file uploaded.' });
    }
    const voiceNoteUrl = `/uploads/voice-notes/${req.file.filename}`;
    res.status(201).json({ voiceNoteUrl });
  }
);

app.post(
  '/api/v1/teacher/hifz-log',
  verifyToken,
  requireRole(['TEACHER', 'MADRASSA_ADMIN']),
  tenantIsolation,
  async (req, res) => {
    const db = getDB();
    const payload = req.body;
    const dateKey = payload.dateKey || getTodayKey();
    const stu = db.students.find(
      (s) => s._id === payload.studentId && s.madrassaId === req.madrassaId
    );
    if (!stu) return res.status(404).json({ error: 'Student not found in this Madrassa' });

    const logEntry = {
      _id: `log_${Date.now()}`,
      madrassaId: req.madrassaId,
      studentId: stu._id,
      teacherId: req.user._id,
      classId: stu.classId,
      date: new Date().toISOString(),
      dateKey,
      mode: payload.mode || stu.currentTrack || 'HIFZ',
      sabq: {
        para: Number(payload.sabq?.para) || 1,
        surahStart: Number(payload.sabq?.surahStart) || 1,
        ayahStart: Number(payload.sabq?.ayahStart) || 1,
        surahEnd: Number(payload.sabq?.surahEnd || payload.sabq?.surahStart) || 1,
        ayahEnd: Number(payload.sabq?.ayahEnd) || 10,
        linesCount: Number(payload.sabq?.linesCount) || 15,
        mistakes: {
          atkan: Number(payload.sabq?.mistakes?.atkan) || 0,
          tajweed: Number(payload.sabq?.mistakes?.tajweed) || 0,
          harakat: Number(payload.sabq?.mistakes?.harakat) || 0,
        },
        status: payload.sabq?.status || 'PASS',
        grade: payload.sabq?.grade || 'A',
      },
      sabqi: {
        para: Number(payload.sabqi?.para) || 1,
        surah: Number(payload.sabqi?.surah) || Number(payload.sabq?.surahStart) || 1,
        ayahStart: Number(payload.sabqi?.ayahStart) || 1,
        ayahEnd: Number(payload.sabqi?.ayahEnd) || 20,
        daysWindow: Number(payload.sabqi?.daysWindow) || 7,
        details: payload.sabqi?.details || '',
        mistakes: {
          atkan: Number(payload.sabqi?.mistakes?.atkan) || 0,
          tajweed: Number(payload.sabqi?.mistakes?.tajweed) || 0,
          harakat: Number(payload.sabqi?.mistakes?.harakat) || 0,
        },
        status: payload.sabqi?.status || 'PASS',
        grade: payload.sabqi?.grade || 'A',
      },
      manzil: {
        para: Number(payload.manzil?.para) || 1,
        portion: payload.manzil?.portion || 'FULL',
        mistakes: {
          atkan: Number(payload.manzil?.mistakes?.atkan) || 0,
          tajweed: Number(payload.manzil?.mistakes?.tajweed) || 0,
          harakat: Number(payload.manzil?.mistakes?.harakat) || 0,
        },
        status: payload.manzil?.status || 'PASS',
        grade: payload.manzil?.grade || 'A',
      },
      teacherRemarks: payload.teacherRemarks || '',
      teacherRemarksUrdu: payload.teacherRemarksUrdu || '',
      voiceNoteUrl: payload.voiceNoteUrl || '',
      notificationSent: Boolean(payload.sendWhatsapp || payload.sendSms),
    };

    const existingIdx = db.hifzLogs.findIndex(
      (l) => l.studentId === stu._id && l.dateKey === dateKey && l.madrassaId === req.madrassaId
    );
    if (existingIdx >= 0) {
      db.hifzLogs[existingIdx] = logEntry;
    } else {
      db.hifzLogs.unshift(logEntry);
      if (logEntry.sabq.status === 'PASS') {
        stu.streakDays = (stu.streakDays || 0) + 1;
      }
    }

    if (logEntry.sabq.status === 'PASS') {
      stu.currentPosition = {
        para: logEntry.sabq.para,
        surah: logEntry.sabq.surahEnd,
        ayah: logEntry.sabq.ayahEnd,
      };
    }

    // If Teacher marked this Para as Completed
    if (payload.markParaCompleted) {
      const pNum = Number(payload.markParaCompleted);
      if (pNum >= 1 && pNum <= 30 && !stu.completedParas.includes(pNum)) {
        stu.completedParas.push(pNum);
        stu.completedParas.sort((a, b) => a - b);
      }
    }

    let notification = null;
    if (payload.sendWhatsapp || payload.sendSms) {
      const parent = db.users.find((u) => u._id === stu.parentId);
      const toPhone = parent?.phone || '+92-300-0000000';
      const msg = formatSabqWhatsappMessage({
        student: stu,
        log: logEntry,
        madrassaName: req.tenant.name,
      });

      const channelsUsed = [];
      let statusLabel = '';
      let waId = '';

      if (payload.sendWhatsapp) {
        const waRes = await dispatchWhatsappCloudMessage({
          toPhone,
          whatsappConfig: req.tenant.whatsappConfig,
          messageBodyEn: msg.en,
          messageBodyUr: msg.ur,
        });
        channelsUsed.push('WhatsApp');
        statusLabel = waRes.deliveryStatus;
        waId = waRes.whatsappMessageId;
      }

      if (payload.sendSms) {
        const smsRes = await dispatchSmsMessage({
          toPhone,
          smsConfig: req.tenant.smsConfig,
          smsBody: msg.smsShort,
        });
        channelsUsed.push('SMS');
        statusLabel = statusLabel ? `${statusLabel} + ${smsRes.deliveryStatus}` : smsRes.deliveryStatus;
      }

      notification = {
        _id: `notif_${Date.now()}`,
        madrassaId: req.madrassaId,
        studentId: stu._id,
        recipientName: parent?.name || stu.fatherName,
        recipientPhone: toPhone,
        channel: channelsUsed.join(' + '),
        notificationType: 'Daily Sabq Report',
        deliveryStatus: statusLabel,
        whatsappMessageId: waId,
        messageBodyEn: msg.en,
        messageBodyUr: msg.ur,
        smsBody: msg.smsShort,
        sentAt: new Date().toISOString(),
      };
      db.notifications.unshift(notification);
    }

    saveDB();
    res.status(201).json({ log: logEntry, student: stu, notification });
  }
);

function isParentOfStudent(user, stu) {
  if (!user || !stu) return false;
  if (user.role !== 'PARENT') return true;
  if (stu.parentId === user._id) return true;
  if (phonesMatch(stu.parentPhone, user.phone)) return true;
  if (
    stu.parentEmail &&
    user.email &&
    stu.parentEmail.toLowerCase() === user.email.toLowerCase()
  ) {
    return true;
  }
  return false;
}

// ============================================================================
// E. PARENT & STUDENT ROUTES (/api/v1/parent)
// ============================================================================
app.get(
  '/api/v1/parent/my-children',
  verifyToken,
  requireRole(['PARENT', 'MADRASSA_ADMIN', 'TEACHER']),
  tenantIsolation,
  (req, res) => {
    const db = getDB();
    const children = db.students.filter((s) => {
      if (s.madrassaId !== req.madrassaId) return false;
      return isParentOfStudent(req.user, s);
    });
    res.json({ children });
  }
);

app.get(
  '/api/v1/parent/student/:studentId/dashboard',
  verifyToken,
  requireRole(['PARENT', 'MADRASSA_ADMIN', 'TEACHER']),
  tenantIsolation,
  (req, res) => {
    const db = getDB();
    const stu = db.students.find(
      (s) => s._id === req.params.studentId && s.madrassaId === req.madrassaId
    );
    if (!stu) return res.status(404).json({ error: 'Student not found' });
    if (!isParentOfStudent(req.user, stu)) {
      return res.status(403).json({ error: 'Unauthorized to view another parent’s child.' });
    }

    const todayKey = getTodayKey();
    const cls = db.classes.find((c) => c._id === stu.classId);
    const logs = db.hifzLogs
      .filter((l) => l.studentId === stu._id && l.madrassaId === req.madrassaId)
      .sort((a, b) => b.dateKey.localeCompare(a.dateKey));
    const todayLog = logs.find((l) => l.dateKey === todayKey) || logs[0] || null;
    const attendance = db.attendance.filter(
      (a) => a.studentId === stu._id && a.madrassaId === req.madrassaId
    );
    const todayAttendance = attendance.find((a) => a.dateKey === todayKey) || null;
    const presentCount = attendance.filter(
      (a) => a.status === 'PRESENT' || a.status === 'LATE'
    ).length;
    const attendanceRate =
      attendance.length > 0 ? Math.round((presentCount / attendance.length) * 100) : 95;

    const studentNotifications = (db.notifications || [])
      .filter((n) => n.madrassaId === req.madrassaId && (!n.studentId || n.studentId === stu._id))
      .slice(0, 15);
    const announcements = (db.announcements || []).slice(0, 8);

    res.json({
      student: {
        ...stu,
        className: cls?.name || '',
        todayNamaz: stu.dailyNamaz?.[todayKey] || {
          Fajr: false,
          Dhuhr: false,
          Asr: false,
          Maghrib: false,
          Isha: false,
        },
      },
      madrassa: req.tenant,
      todayKey,
      todayAttendance,
      todayHifzLog: todayLog,
      recentLogs: logs.slice(0, 14),
      attendanceHistory: attendance,
      attendanceRate,
      completionPct: Math.round(((stu.completedParas?.length || 0) / 30) * 100),
      notifications: studentNotifications,
      announcements,
    });
  }
);

app.get(
  '/api/v1/parent/student/:studentId/history',
  verifyToken,
  requireRole(['PARENT', 'MADRASSA_ADMIN', 'TEACHER']),
  tenantIsolation,
  (req, res) => {
    const db = getDB();
    const stu = db.students.find(
      (s) => s._id === req.params.studentId && s.madrassaId === req.madrassaId
    );
    if (!stu) return res.status(404).json({ error: 'Student not found' });
    if (!isParentOfStudent(req.user, stu)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Number(req.query.limit) || 20);
    const logs = db.hifzLogs
      .filter((l) => l.studentId === stu._id && l.madrassaId === req.madrassaId)
      .sort((a, b) => b.dateKey.localeCompare(a.dateKey));
    const attendance = db.attendance.filter(
      (a) => a.studentId === stu._id && a.madrassaId === req.madrassaId
    );
    res.json({
      page,
      totalLogs: logs.length,
      hifzLogs: logs.slice((page - 1) * limit, page * limit),
      attendance,
    });
  }
);

app.get(
  '/api/v1/parent/student/:studentId/fees',
  verifyToken,
  requireRole(['PARENT', 'MADRASSA_ADMIN', 'TEACHER']),
  tenantIsolation,
  (req, res) => {
    const db = getDB();
    const stu = db.students.find(
      (s) => s._id === req.params.studentId && s.madrassaId === req.madrassaId
    );
    if (!stu) return res.status(404).json({ error: 'Student not found' });
    if (!isParentOfStudent(req.user, stu)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    const invoices = db.feeInvoices.filter(
      (i) => i.studentId === stu._id && i.madrassaId === req.madrassaId
    );
    res.json({ invoices });
  }
);

// ============================================================================
// F. PUBLIC SELF-LEARNER ROUTES (/api/v1/learner)
// ============================================================================
app.get('/api/v1/learner/progress', verifyToken, (req, res) => {
  const db = getDB();
  const progress = db.learnerProgress[req.user._id] || {
    bookmarks: [],
    memorizedSurahs: [],
    memorizedParas: [],
  };
  res.json(progress);
});

app.post('/api/v1/learner/bookmark', verifyToken, (req, res) => {
  const { surah, ayah, surahName, textArabic, note } = req.body;
  const db = getDB();
  if (!db.learnerProgress[req.user._id]) {
    db.learnerProgress[req.user._id] = { bookmarks: [], memorizedSurahs: [], memorizedParas: [] };
  }
  const prog = db.learnerProgress[req.user._id];
  const existsIdx = prog.bookmarks.findIndex((b) => b.surah === surah && b.ayah === ayah);
  if (existsIdx >= 0) {
    prog.bookmarks.splice(existsIdx, 1);
    saveDB();
    return res.json({ action: 'removed', progress: prog });
  }
  prog.bookmarks.unshift({
    _id: `bm_${Date.now()}`,
    surah,
    ayah,
    surahName,
    textArabic,
    note: note || '',
    createdAt: new Date().toISOString(),
  });
  saveDB();
  res.status(201).json({ action: 'added', progress: prog });
});

app.delete('/api/v1/learner/bookmark/:id', verifyToken, (req, res) => {
  const db = getDB();
  const prog = db.learnerProgress[req.user._id];
  if (prog) {
    prog.bookmarks = prog.bookmarks.filter((b) => b._id !== req.params.id);
    saveDB();
  }
  res.json({ progress: prog });
});

app.post('/api/v1/learner/toggle-para', verifyToken, (req, res) => {
  const para = Number(req.body.para);
  const db = getDB();
  if (!db.learnerProgress[req.user._id]) {
    db.learnerProgress[req.user._id] = { bookmarks: [], memorizedSurahs: [], memorizedParas: [] };
  }
  const prog = db.learnerProgress[req.user._id];
  if (prog.memorizedParas.includes(para)) {
    prog.memorizedParas = prog.memorizedParas.filter((p) => p !== para);
  } else {
    prog.memorizedParas.push(para);
  }
  saveDB();
  res.json({ progress: prog });
});

app.post('/api/v1/learner/toggle-surah', verifyToken, (req, res) => {
  const surah = Number(req.body.surah);
  const db = getDB();
  if (!db.learnerProgress[req.user._id]) {
    db.learnerProgress[req.user._id] = { bookmarks: [], memorizedSurahs: [], memorizedParas: [] };
  }
  const prog = db.learnerProgress[req.user._id];
  if (prog.memorizedSurahs.includes(surah)) {
    prog.memorizedSurahs = prog.memorizedSurahs.filter((s) => s !== surah);
  } else {
    prog.memorizedSurahs.push(surah);
  }
  saveDB();
  res.json({ progress: prog });
});

// ============================================================================
// F2. DAILY 5-NAMAZ TRACKER FOR ALL USERS & STUDENTS (/api/v1/namaz)
// ============================================================================
app.get('/api/v1/namaz/today', verifyToken, (req, res) => {
  const db = getDB();
  const dateKey = req.query.dateKey || getTodayKey();
  if (!db.namazTracker) db.namazTracker = {};
  const userLogs = db.namazTracker[req.user._id] || {};
  const prayers = userLogs[dateKey] || {
    Fajr: false,
    Dhuhr: false,
    Asr: false,
    Maghrib: false,
    Isha: false,
  };
  res.json({ dateKey, prayers, history: userLogs });
});

app.post('/api/v1/namaz/track', verifyToken, (req, res) => {
  const db = getDB();
  const dateKey = req.body.dateKey || getTodayKey();
  const prayers = req.body.prayers || {};
  if (!db.namazTracker) db.namazTracker = {};
  if (!db.namazTracker[req.user._id]) db.namazTracker[req.user._id] = {};
  db.namazTracker[req.user._id][dateKey] = {
    Fajr: Boolean(prayers.Fajr),
    Dhuhr: Boolean(prayers.Dhuhr),
    Asr: Boolean(prayers.Asr),
    Maghrib: Boolean(prayers.Maghrib),
    Isha: Boolean(prayers.Isha),
  };
  saveDB();
  res.json({ dateKey, prayers: db.namazTracker[req.user._id][dateKey] });
});

app.patch(
  '/api/v1/students/:id/namaz',
  verifyToken,
  requireRole(['MADRASSA_ADMIN', 'TEACHER', 'PARENT']),
  tenantIsolation,
  (req, res) => {
    const db = getDB();
    const stu = db.students.find(
      (s) => s._id === req.params.id && s.madrassaId === req.madrassaId
    );
    if (!stu) return res.status(404).json({ error: 'Student not found' });
    if (req.user.role === 'PARENT' && !isParentOfStudent(req.user, stu)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    const dateKey = req.body.dateKey || getTodayKey();
    if (!stu.dailyNamaz) stu.dailyNamaz = {};
    const current = stu.dailyNamaz[dateKey] || {
      Fajr: false,
      Dhuhr: false,
      Asr: false,
      Maghrib: false,
      Isha: false,
    };
    if (req.body.prayerKey) {
      const k = req.body.prayerKey;
      current[k] = req.body.completed !== undefined ? Boolean(req.body.completed) : !current[k];
    } else if (req.body.prayers && typeof req.body.prayers === 'object') {
      Object.assign(current, req.body.prayers);
    }
    stu.dailyNamaz[dateKey] = current;
    saveDB();
    res.json({ studentId: stu._id, dateKey, todayNamaz: current });
  }
);

// ============================================================================
// G. WHATSAPP & SMS NOTIFICATIONS LOGS & DISPATCH (/api/v1/whatsapp)
// ============================================================================
app.get(
  '/api/v1/whatsapp/logs',
  verifyToken,
  requireRole(['MADRASSA_ADMIN', 'TEACHER', 'SUPER_ADMIN']),
  tenantIsolation,
  (req, res) => {
    const db = getDB();
    const logs = req.madrassaId
      ? db.notifications.filter((n) => n.madrassaId === req.madrassaId)
      : db.notifications;
    res.json({ notifications: logs });
  }
);

app.post(
  '/api/v1/whatsapp/send',
  verifyToken,
  requireRole(['MADRASSA_ADMIN', 'TEACHER']),
  tenantIsolation,
  async (req, res) => {
    const {
      studentId,
      notificationType = 'Weekly Progress Report',
      channel = 'BOTH', // 'WHATSAPP' | 'SMS' | 'BOTH'
      customNote = '',
    } = req.body;
    const db = getDB();
    const stu = db.students.find(
      (s) => s._id === studentId && s.madrassaId === req.madrassaId
    );
    if (!stu) return res.status(404).json({ error: 'Student not found' });

    const parent = db.users.find((u) => u._id === stu.parentId);
    const latestLog =
      db.hifzLogs.find((l) => l.studentId === stu._id) || db.hifzLogs[0] || {
        dateKey: getTodayKey(),
        mode: stu.currentTrack,
        sabq: { surahStart: stu.currentPosition?.surah || 1, ayahStart: 1, ayahEnd: 10, status: 'PASS', grade: 'A' },
        sabqi: { surah: 1, ayahStart: 1, ayahEnd: 7, grade: 'A' },
        manzil: { para: stu.currentPosition?.para || 1, portion: 'FULL', grade: 'A' },
      };

    const formatted = formatSabqWhatsappMessage({
      student: stu,
      log: latestLog,
      madrassaName: req.tenant.name,
    });
    const enMsg = customNote ? `${formatted.en}\n*Note:* ${customNote}` : formatted.en;
    const urMsg = customNote ? `${formatted.ur}\n*نوٹ:* ${customNote}` : formatted.ur;
    const smsText = customNote ? `${formatted.smsShort} Note: ${customNote}` : formatted.smsShort;

    const toPhone = parent?.phone || '+92-300-0000000';
    let statusParts = [];
    let waId = '';

    if (channel === 'WHATSAPP' || channel === 'BOTH') {
      const waRes = await dispatchWhatsappCloudMessage({
        toPhone,
        whatsappConfig: req.tenant.whatsappConfig,
        messageBodyEn: enMsg,
        messageBodyUr: urMsg,
      });
      statusParts.push(waRes.deliveryStatus);
      waId = waRes.whatsappMessageId;
    }

    if (channel === 'SMS' || channel === 'BOTH') {
      const smsRes = await dispatchSmsMessage({
        toPhone,
        smsConfig: req.tenant.smsConfig,
        smsBody: smsText,
      });
      statusParts.push(smsRes.deliveryStatus);
    }

    const notif = {
      _id: `notif_${Date.now()}`,
      madrassaId: req.madrassaId,
      studentId: stu._id,
      recipientName: parent?.name || stu.fatherName,
      recipientPhone: toPhone,
      channel: channel === 'BOTH' ? 'WhatsApp + SMS' : channel,
      notificationType,
      deliveryStatus: statusParts.join(' & '),
      whatsappMessageId: waId,
      messageBodyEn: enMsg,
      messageBodyUr: urMsg,
      smsBody: smsText,
      sentAt: new Date().toISOString(),
    };
    db.notifications.unshift(notif);
    saveDB();
    res.status(201).json({ notification: notif });
  }
);

// ============================================================================
// AUTOMATED CRON JOBS (node-cron)
// ============================================================================
if (!isServerless) {
  import('node-cron')
    .then(({ default: cron }) => {
      cron.schedule('5 0 1 * *', () => {
        const db = getDB();
        const month = getTodayKey().slice(0, 7);
        let total = 0;
        for (const mad of db.madrassas.filter((m) => m.status === 'ACTIVE')) {
          total += generateMonthlyInvoicesForMadrassa(db, mad._id, month);
        }
        if (total > 0) saveDB();
        console.log(`[node-cron] Auto-generated ${total} monthly fee invoices for ${month}`);
      });
    })
    .catch(() => {});

  initMongoConnection().then(() => {
    app.listen(PORT, () => {
      getDB();
      console.log(`HifzTracker SaaS Multi-Tenant API running on http://localhost:${PORT}`);
    });
  });
}

export { app };
export default app;
