import fs from 'fs';
import os from 'os';
import path from 'path';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

const dataDir = fs.existsSync(path.join(process.cwd(), 'server', 'data'))
  ? path.join(process.cwd(), 'server', 'data')
  : path.join(process.cwd(), 'data');

dotenv.config({ path: path.join(dataDir, '..', '.env') });
dotenv.config({ path: path.join(dataDir, '..', '..', '.env') });

const isServerless = Boolean(
  process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.LAMBDA_TASK_ROOT
);
const DB_FILE = isServerless
  ? path.join(os.tmpdir(), 'hifztracker_database.json')
  : path.join(dataDir, 'database.json');

/**
 * Clean Production Initial State:
 * Contains ZERO dummy Madaris, Teachers, Students, Logs, or Invoices.
 * Only initializes the Platform Owner (Super Admin) account.
 */
function createInitialData() {
  const adminEmail = process.env.SUPER_ADMIN_EMAIL || 'super@hifzsaas.com';
  const adminPassword = process.env.SUPER_ADMIN_PASSWORD || '123456';
  const defaultHash = bcrypt.hashSync(adminPassword, 10);

  return {
    madrassas: [],
    users: [
      {
        _id: 'usr_super_1',
        madrassaId: null,
        name: 'Platform Super Admin',
        nameUrdu: 'سپر ایڈمنسٹریٹر',
        phone: '+92-300-0000001',
        email: adminEmail,
        passwordHash: defaultHash,
        role: 'SUPER_ADMIN',
        languagePref: 'ur',
        avatarUrl: '',
        isActive: true,
      },
    ],
    classes: [],
    students: [],
    hifzLogs: [],
    attendance: [],
    teacherAttendance: [],
    feeInvoices: [],
    announcements: [],
    learnerProgress: {},
    notifications: [],
  };
}

let dbCache = null;
let saveTimer = null;
let dirtyWrite = false;
let mongoConnected = false;
let mongoConnectPromise = null;

function getMongoDbHandle() {
  if (!mongoConnected || mongoose.connection.readyState !== 1) return null;
  try {
    const client = mongoose.connection.getClient();
    return client ? client.db('hifztracker') : mongoose.connection.db;
  } catch {
    return mongoose.connection.db || null;
  }
}

async function syncCollectionsToMongo(data) {
  const db = getMongoDbHandle();
  if (!db) return;
  try {
    await db.collection('app_state').updateOne(
      { _id: 'primary_store' },
      { $set: { state: data, updatedAt: new Date() } },
      { upsert: true }
    );

    const mirrorCols = [
      'madrassas',
      'users',
      'classes',
      'students',
      'hifzLogs',
      'attendance',
      'teacherAttendance',
      'feeInvoices',
      'announcements',
      'notifications',
    ];

    await Promise.all(
      mirrorCols.map(async (colName) => {
        const docs = Array.isArray(data[colName]) ? data[colName] : [];
        const col = db.collection(colName);
        if (docs.length === 0) {
          await col.deleteMany({});
        } else {
          const ids = docs.map((d) => d._id);
          await col.deleteMany({ _id: { $nin: ids } });
          const ops = docs.map((doc) => ({
            replaceOne: {
              filter: { _id: doc._id },
              replacement: doc,
              upsert: true,
            },
          }));
          await col.bulkWrite(ops, { ordered: false });
        }
      })
    );
  } catch (err) {
    console.warn('MongoDB sync warning:', err.message);
  }
}

export async function connectMongoIfConfigured() {
  const uri = process.env.MONGODB_URI || '';
  if (!uri) return false;
  if (mongoConnected && mongoose.connection.readyState === 1 && dbCache) {
    if (isServerless) {
      try {
        const db = getMongoDbHandle();
        if (db) {
          const stored = await db.collection('app_state').findOne({ _id: 'primary_store' });
          if (stored && stored.state && Array.isArray(stored.state.users)) {
            dbCache = stored.state;
          }
        }
      } catch {}
    }
    return true;
  }
  if (mongoConnectPromise) return mongoConnectPromise;

  mongoConnectPromise = (async () => {
    try {
      if (mongoose.connection.readyState !== 1) {
        await mongoose.connect(uri, {
          maxPoolSize: 50,
          minPoolSize: 2,
          serverSelectionTimeoutMS: 8000,
          socketTimeoutMS: 45000,
        });
      }
      mongoConnected = true;
      console.log('Connected to Production MongoDB Atlas:', uri.split('@').pop().split('?')[0]);

      const db = getMongoDbHandle();
      if (db) {
        const stored = await db.collection('app_state').findOne({ _id: 'primary_store' });
        if (stored && stored.state && Array.isArray(stored.state.users)) {
          dbCache = stored.state;
          saveDBSync();
        } else {
          const initial = getDB();
          await syncCollectionsToMongo(initial);
        }
      }
      return true;
    } catch (err) {
      console.warn('MongoDB connection warning (using local persistent store):', err.message);
      return false;
    } finally {
      mongoConnectPromise = null;
    }
  })();

  return mongoConnectPromise;
}

export function isMongoConnected() {
  return mongoConnected && mongoose.connection.readyState === 1;
}

export function getDB() {
  if (dbCache) return dbCache;
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      dbCache = JSON.parse(raw);
      return dbCache;
    } catch (err) {
      console.warn('Resetting database.json:', err.message);
    }
  }
  dbCache = createInitialData();
  saveDBSync();
  return dbCache;
}

export function saveDBSync() {
  if (!dbCache) return;
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(dbCache, null, 2), 'utf-8');
  } catch {}
}

/**
 * Non-blocking debounced write to both MongoDB Atlas (maxPoolSize: 50) & local disk
 */
export function saveDB() {
  if (!dbCache) return;
  dirtyWrite = true;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    dirtyWrite = false;
    fs.promises
      .writeFile(DB_FILE, JSON.stringify(dbCache, null, 2), 'utf-8')
      .catch(() => {});
    syncCollectionsToMongo(dbCache).catch(() => {});
  }, 150);
}

export async function flushPendingWrites() {
  if (!dbCache || !dirtyWrite) return;
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
  dirtyWrite = false;
  saveDBSync();
  await syncCollectionsToMongo(dbCache);
}

export function resetCleanDB() {
  dbCache = createInitialData();
  saveDBSync();
  syncCollectionsToMongo(dbCache).catch(() => {});
  return dbCache;
}

export function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}
