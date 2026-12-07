import React, { useState, useEffect } from 'react';
import {
  Users,
  GraduationCap,
  TrendingUp,
  Wallet,
  PlusCircle,
  Trash2,
  Receipt,
  MessageSquare,
  Send,
  Upload,
  CheckCircle2,
  Award,
  Smartphone,
  Edit3,
  BookOpen,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import api from '../../services/api';
import { generateFeeReceiptPDF } from '../../utils/pdfGenerator';
import { SURAHS } from '../../data/quranMetadata';
import { tr } from '../../utils/i18n';

export default function MadrassaAdminDashboard({
  lang = 'ur',
  activeSection = 'overview',
  onNavigate,
}) {
  const isRtl = lang !== 'en';
  const [tab, setTab] = useState(activeSection);
  const [analytics, setAnalytics] = useState(null);
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [settings, setSettings] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [toast, setToast] = useState('');

  // Forms
  const [showClassModal, setShowClassModal] = useState(false);
  const [clsForm, setClsForm] = useState({
    name: '',
    nameUrdu: '',
    type: 'HIFZ',
    teacherId: '',
    schedule: 'Fajr to Asr (06:30 AM - 03:30 PM)',
  });

  const [showTeacherModal, setShowTeacherModal] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [tForm, setTForm] = useState({
    name: '',
    nameUrdu: '',
    email: '',
    phone: '+92-300-',
    password: '',
    cnic: '35202-1234567-1',
    qualification: 'Hafiz-ul-Quran & Qari (Tajweed Sanad)',
    specialization: 'Hifz & Sabat',
    monthlySalary: 45000,
    address: '',
  });

  const [showStudentModal, setShowStudentModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [sForm, setSForm] = useState({
    name: '',
    nameUrdu: '',
    fatherName: '',
    fatherCnic: '35202-7654321-1',
    parentPhone: '+92-301-5566778',
    parentEmail: '',
    parentPassword: '',
    dob: '2014-05-10',
    gender: 'Male',
    bloodGroup: 'O+',
    address: '',
    classId: '',
    currentTrack: 'HIFZ',
    startingPara: 1,
    startingSurah: 1,
    startingAyah: 1,
    monthlyFee: 3500,
  });

  const [waStudentId, setWaStudentId] = useState('');
  const [waType, setWaType] = useState('Weekly Progress Report');
  const [waChannel, setWaChannel] = useState('BOTH');
  const [waNote, setWaNote] = useState('MashaAllah! Consistent Sabq and Manzil progress this week.');

  useEffect(() => {
    setTab(activeSection);
  }, [activeSection]);

  const showNotice = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const loadAll = async () => {
    const [anaRes, clsRes, teaRes, stuRes, feeRes, setRes, waRes] = await Promise.all([
      api.get('/admin/analytics'),
      api.get('/admin/classes'),
      api.get('/admin/teachers'),
      api.get('/admin/students'),
      api.get('/admin/fees'),
      api.get('/admin/settings'),
      api.get('/whatsapp/logs'),
    ]);
    setAnalytics(anaRes.data);
    setClasses(clsRes.data.classes);
    setTeachers(teaRes.data.teachers);
    setStudents(stuRes.data.students);
    setInvoices(feeRes.data.invoices);
    setSettings(setRes.data.madrassa);
    setNotifications(waRes.data.notifications);

    if (clsRes.data.classes[0]) {
      setSForm((p) => ({ ...p, classId: p.classId || clsRes.data.classes[0]._id }));
    }
    if (teaRes.data.teachers[0]) {
      setClsForm((p) => ({ ...p, teacherId: p.teacherId || teaRes.data.teachers[0]._id }));
    }
    if (stuRes.data.students[0]) {
      setWaStudentId((p) => p || stuRes.data.students[0]._id);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateClass = async (e) => {
    e.preventDefault();
    await api.post('/admin/classes', clsForm);
    setShowClassModal(false);
    setClsForm({
      name: '',
      nameUrdu: '',
      type: 'HIFZ',
      teacherId: teachers[0]?._id || '',
      schedule: 'Fajr to Asr (06:30 AM - 03:30 PM)',
    });
    showNotice(tr(lang, 'Class created!', 'نئی کلاس کامیابی سے بن گئی!', 'تم إنشاء الحلقة بنجاح!'));
    loadAll();
  };

  const handleDeleteClass = async (id) => {
    await api.delete(`/admin/classes/${id}`);
    showNotice(tr(lang, 'Class removed.', 'کلاس ختم کر دی گئی۔', 'تم حذف الحلقة.'));
    loadAll();
  };

  const handleCreateTeacher = async (e) => {
    e.preventDefault();
    const res = await api.post('/admin/teachers', tForm);
    setShowTeacherModal(false);
    const created = res.data.teacher;
    showNotice(
      tr(
        lang,
        `Teacher created! Login ID: ${created.email} or ${created.phone} | Password: ${created.loginPassword || tForm.password}`,
        `استاد کا اکاؤنٹ بن گیا! لاگ ان آئی ڈی: ${created.email} یا ${created.phone} | پاس ورڈ: ${created.loginPassword || tForm.password}`,
        `تم إنشاء حساب المعلم! الدخول: ${created.email} | كلمة المرور: ${created.loginPassword || tForm.password}`
      )
    );
    loadAll();
  };

  const openEditTeacher = (t) => {
    setEditingTeacher({
      _id: t._id,
      name: t.name || '',
      nameUrdu: t.nameUrdu || '',
      email: t.email || '',
      phone: t.phone || '',
      password: '',
      cnic: t.teacherMeta?.cnic || '',
      qualification: t.teacherMeta?.qualification || 'Hafiz-ul-Quran & Qari',
      monthlySalary: t.teacherMeta?.monthlySalary || 45000,
    });
  };

  const handleUpdateTeacher = async (e) => {
    e.preventDefault();
    if (!editingTeacher) return;
    await api.put(`/admin/teachers/${editingTeacher._id}`, {
      name: editingTeacher.name,
      nameUrdu: editingTeacher.nameUrdu,
      email: editingTeacher.email,
      phone: editingTeacher.phone,
      password: editingTeacher.password,
      teacherMeta: {
        cnic: editingTeacher.cnic,
        qualification: editingTeacher.qualification,
        monthlySalary: Number(editingTeacher.monthlySalary) || 45000,
      },
    });
    setEditingTeacher(null);
    showNotice(
      tr(
        lang,
        'Teacher profile & login password updated!',
        'استاد کی تفصیلات اور لاگ ان پاس ورڈ اپڈیٹ ہو گیا!',
        'تم تحديث بيانات المعلم وكلمة المرور بنجاح!'
      )
    );
    loadAll();
  };

  const handleDeleteTeacher = async (id) => {
    await api.delete(`/admin/teachers/${id}`);
    showNotice(tr(lang, 'Teacher removed.', 'استاد کا ریکارڈ حذف کر دیا گیا۔', 'تم حذف المعلم.'));
    loadAll();
  };

  const handleTeacherAtt = async (teacherId, status) => {
    await api.post('/admin/teachers/attendance', { teacherId, status });
    loadAll();
  };

  const handlePaySalary = async (teacherId) => {
    await api.patch(`/admin/teachers/${teacherId}/salary-pay`);
    showNotice(
      tr(
        lang,
        'Monthly salary marked as Paid!',
        'استاد کی ماہانہ تنخواہ ادا شدہ درج ہو گئی!',
        'تم تسجيل صرف الراتب!'
      )
    );
    loadAll();
  };

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    const res = await api.post('/admin/students', sForm);
    setShowStudentModal(false);
    const linked = res.data.linkedParent;
    const passUsed = linked.loginPassword || sForm.parentPassword || '123456';
    showNotice(
      linked.newlyCreated
        ? tr(
            lang,
            `Student registered! Parent Login ID: ${linked.phone} | Password: ${passUsed}`,
            `طالب علم رجسٹر ہو گیا! والدین لاگ ان نمبر: ${linked.phone} | پاس ورڈ: ${passUsed}`,
            `تم تسجيل الطالب! دخول ولي الأمر: ${linked.phone} | كلمة المرور: ${passUsed}`
          )
        : tr(
            lang,
            `Student linked to Parent account! Login ID: ${linked.phone} | Password: ${passUsed}`,
            `طالب علم والدین کے اکاؤنٹ سے لنک ہو گیا! لاگ ان نمبر: ${linked.phone} | پاس ورڈ: ${passUsed}`,
            `تم ربط الطالب بحساب ولي الأمر (${linked.phone}) | كلمة المرور: ${passUsed}`
          )
    );
    loadAll();
  };

  const handleDeleteStudent = async (id) => {
    await api.delete(`/admin/students/${id}`);
    showNotice(tr(lang, 'Student removed.', 'طالب علم کا ریکارڈ حذف ہو گیا۔', 'تم حذف الطالب.'));
    loadAll();
  };

  const handleToggleStudentNamaz = async (studentId, prayerKey) => {
    const res = await api.patch(`/students/${studentId}/namaz`, { prayerKey });
    setStudents((prev) =>
      prev.map((s) => (s._id === studentId ? { ...s, todayNamaz: res.data.todayNamaz } : s))
    );
  };

  const handleQuickAdvanceAyah = async (stu, deltaAyah = 5) => {
    const nextAyah = Math.max(1, (stu.currentPosition?.ayah || 1) + deltaAyah);
    const nextPos = {
      para: stu.currentPosition?.para || 1,
      surah: stu.currentPosition?.surah || 1,
      ayah: nextAyah,
    };
    await api.put(`/admin/students/${stu._id}`, {
      currentPosition: nextPos,
      currentPara: nextPos.para,
      currentSurah: nextPos.surah,
      currentAyah: nextPos.ayah,
    });
    showNotice(
      tr(
        lang,
        `Updated ${stu.name} to Ayah #${nextAyah}!`,
        `${stu.nameUrdu || stu.name} کا سبق آیت نمبر ${nextAyah} پر اپڈیٹ ہو گیا!`,
        `تم تحديث سبق الطالب إلى الآية ${nextAyah}!`
      )
    );
    loadAll();
  };

  const openEditStudent = (stu) => {
    setEditingStudent({
      _id: stu._id,
      name: stu.name || '',
      nameUrdu: stu.nameUrdu || '',
      fatherName: stu.fatherName || '',
      parentPhone: stu.parentPhone || '',
      parentEmail: stu.parentEmail || '',
      parentPassword: '',
      classId: stu.classId || '',
      currentTrack: stu.currentTrack || 'HIFZ',
      monthlyFee: stu.monthlyFee || 3500,
      currentPara: stu.currentPosition?.para || 1,
      currentSurah: stu.currentPosition?.surah || 1,
      currentAyah: stu.currentPosition?.ayah || 1,
      completedParas: Array.isArray(stu.completedParas) ? [...stu.completedParas] : [],
    });
  };

  const toggleEditStudentPara = (paraNum) => {
    if (!editingStudent) return;
    const exists = editingStudent.completedParas.includes(paraNum);
    const updated = exists
      ? editingStudent.completedParas.filter((p) => p !== paraNum)
      : [...editingStudent.completedParas, paraNum].sort((a, b) => a - b);
    setEditingStudent({ ...editingStudent, completedParas: updated });
  };

  const handleUpdateStudent = async (e) => {
    e.preventDefault();
    if (!editingStudent) return;
    await api.put(`/admin/students/${editingStudent._id}`, {
      name: editingStudent.name,
      nameUrdu: editingStudent.nameUrdu,
      fatherName: editingStudent.fatherName,
      parentPhone: editingStudent.parentPhone,
      parentEmail: editingStudent.parentEmail,
      parentPassword: editingStudent.parentPassword,
      classId: editingStudent.classId,
      currentTrack: editingStudent.currentTrack,
      monthlyFee: Number(editingStudent.monthlyFee),
      currentPara: Number(editingStudent.currentPara),
      currentSurah: Number(editingStudent.currentSurah),
      currentAyah: Number(editingStudent.currentAyah),
      currentPosition: {
        para: Number(editingStudent.currentPara),
        surah: Number(editingStudent.currentSurah),
        ayah: Number(editingStudent.currentAyah),
      },
      completedParas: editingStudent.completedParas,
    });
    setEditingStudent(null);
    showNotice(
      tr(
        lang,
        'Student details, Parent login & Hifz progress updated!',
        'طالب علم کی تفصیلات، والدین کا پاس ورڈ اور حفظ کی پیشرفت اپڈیٹ ہو گئی!',
        'تم تحديث بيانات الطالب وحساب ولي الأمر وتقدم الحفظ بنجاح!'
      )
    );
    loadAll();
  };

  const handleGenerateInvoices = async () => {
    const month = new Date().toISOString().slice(0, 7);
    const res = await api.post('/admin/fees/generate-monthly', { month });
    showNotice(
      tr(
        lang,
        `Generated ${res.data.createdCount} monthly fee vouchers for ${month}.`,
        `اس مہینے (${month}) کے ${res.data.createdCount} فیس واؤچرز جاری کر دیے گئے۔`,
        `تم إصدار ${res.data.createdCount} فاتورة رسوم لشهر ${month}.`
      )
    );
    loadAll();
  };

  const handlePayInvoice = async (inv, paidAmount) => {
    await api.patch(`/admin/fees/${inv._id}/pay`, { paidAmount, paymentMethod: 'Cash' });
    showNotice(
      tr(lang, 'Fee payment recorded!', 'فیس وصولی درج ہو گئی!', 'تم تسجيل دفع الرسوم!')
    );
    loadAll();
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    await api.put('/admin/settings', settings);
    showNotice(
      tr(
        lang,
        'Settings & WhatsApp/SMS API saved!',
        'مدرسہ کی سیٹنگز اور واٹس ایپ/ایس ایم ایس کنکشن محفوظ ہو گئے!',
        'تم حفظ إعدادات المدرسة وبوابات الرسائل!'
      )
    );
    loadAll();
  };

  const handleUploadLogo = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('logo', file);
    await api.post('/admin/upload-logo', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    showNotice(tr(lang, 'Logo uploaded!', 'مدرسہ کا لوگو اپ لوڈ ہو گیا!', 'تم رفع الشعار!'));
    loadAll();
  };

  const handleSendWhatsapp = async (e) => {
    e.preventDefault();
    await api.post('/whatsapp/send', {
      studentId: waStudentId,
      notificationType: waType,
      customNote: waNote,
      channel: waChannel,
    });
    showNotice(
      tr(
        lang,
        'Parent alert dispatched!',
        'والدین کو واٹس ایپ اور ایس ایم ایس بھیج دیا گیا!',
        'تم إرسال الإشعار لولي الأمر!'
      )
    );
    loadAll();
  };

  const revenueChartData = [
    { name: tr(lang, 'Billed', 'کل بل', 'المطلوب'), Amount: analytics?.totalBilled || 0 },
    { name: tr(lang, 'Collected', 'وصول شدہ', 'المحصّل'), Amount: analytics?.totalCollected || 0 },
    { name: tr(lang, 'Pending', 'بقایا', 'المتبقي'), Amount: analytics?.pendingRevenue || 0 },
  ];

  return (
    <div className="space-y-6">
      {toast && (
        <div className="apple-emerald-gloss text-white px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-2 text-xs sm:text-sm font-extrabold">
          <CheckCircle2 className="w-5 h-5 text-amber-300 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* 1. Glossy Welcome & Sub-Navigation Bar */}
      <div className="apple-emerald-gloss rounded-[32px] p-6 text-white space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[#f5f5f5] border-2 border-amber-300/60 shrink-0 shadow-lg">
              <img
                src="/assets/3d/madrassa-mosque-3d.png"
                alt="Madrassa 3D"
                className="w-full h-full object-cover scale-110"
              />
            </div>
            <div>
              <span className="text-xs font-extrabold uppercase text-amber-300">
                {tr(
                  lang,
                  'Principal / Mohtamim Control Center',
                  'مہتمم / مدرسہ پرنسپل کنٹرول سینٹر',
                  'لوحة تحكم مدير المدرسة'
                )}
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold mt-0.5">
                {isRtl && settings?.nameUrdu
                  ? settings.nameUrdu
                  : settings?.name ||
                    tr(lang, 'Madrassa Dashboard', 'مدرسہ ڈیش بورڈ', 'لوحة تحكم المدرسة')}
              </h2>
            </div>
          </div>
        </div>

        {/* Simple, Glossy Pill Tabs */}
        <div className="flex flex-wrap gap-2 bg-white/10 backdrop-blur-md p-2 rounded-2xl border border-white/15">
          {[
            {
              id: 'overview',
              label: tr(lang, '1. Summary', '1۔ خلاصہ اور رپورٹس', '١. الملخص العام'),
            },
            {
              id: 'teachers',
              label: `${tr(lang, '2. Teachers', '2۔ اساتذہ کرام', '٢. المعلمون')} (${teachers.length})`,
            },
            {
              id: 'classes',
              label: `${tr(lang, '3. Classes', '3۔ کلاسز اور حلقات', '٣. الحلقات')} (${classes.length})`,
            },
            {
              id: 'students',
              label: `${tr(lang, '4. Students', '4۔ طلباء اور داخلہ', '٤. الطلاب')} (${students.length})`,
            },
            {
              id: 'fees',
              label: `${tr(lang, '5. Fees & Receipts', '5۔ ماہانہ فیس', '٥. الرسوم')} (${invoices.length})`,
            },
            {
              id: 'whatsapp',
              label: `${tr(lang, '6. WhatsApp & SMS', '6۔ واٹس ایپ و ایس ایم ایس', '٦. الرسائل')} (${notifications.length})`,
            },
            {
              id: 'settings',
              label: tr(lang, '7. Settings', '7۔ مدرسہ سیٹنگز', '٧. الإعدادات'),
            },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                if (onNavigate) onNavigate(item.id);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                tab === item.id
                  ? 'apple-btn-gold shadow-md'
                  : 'text-emerald-100 hover:bg-white/15'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="apple-glass rounded-[28px] p-5 flex items-center justify-between">
          <div>
            <div className="text-xs sm:text-sm font-extrabold text-slate-500">
              {tr(lang, 'Total Students', 'کل زیرِ تعلیم طلباء', 'إجمالي الطلاب')}
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              {analytics?.totalStudents || 0}
            </div>
            <div className="text-xs text-emerald-700 font-bold">
              {analytics?.totalClasses || 0} {tr(lang, 'Active Classes', 'فعال کلاسز', 'حلقات نشطة')}
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="apple-glass rounded-[28px] p-5 flex items-center justify-between">
          <div>
            <div className="text-xs sm:text-sm font-extrabold text-slate-500">
              {tr(lang, 'Huffaz Completed', 'مکمل حفاظ کرام', 'الحفاظ الخاتمون')}
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-1">
              {analytics?.totalHuffaz || 0}
            </div>
            <div className="text-xs text-amber-800 font-bold">
              30/30 {tr(lang, 'Paras Completed', 'سپارے مکمل', 'جزء مكتمل')}
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
            <GraduationCap className="w-6 h-6" />
          </div>
        </div>

        <div className="apple-glass rounded-[28px] p-5 flex items-center justify-between">
          <div>
            <div className="text-xs sm:text-sm font-extrabold text-slate-500">
              {tr(lang, 'Today Attendance', 'آج حاضری کی شرح', 'نسبة الحضور اليوم')}
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-1">
              {analytics?.attendancePct || 94}%
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="apple-glass rounded-[28px] p-5 flex items-center justify-between">
          <div>
            <div className="text-xs sm:text-sm font-extrabold text-slate-500">
              {tr(lang, 'Fee Collected', 'وصول شدہ فیس', 'الرسوم المحصلة')}
            </div>
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
              PKR {(analytics?.totalCollected || 0).toLocaleString()}
            </div>
            <div className="text-xs text-rose-600 font-bold">
              PKR {(analytics?.pendingRevenue || 0).toLocaleString()}{' '}
              {tr(lang, 'Pending', 'بقایا', 'متبقي')}
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
            <Wallet className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* TAB 1: OVERVIEW */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 apple-glass rounded-[32px] p-6">
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mb-4">
              {tr(
                lang,
                'Monthly Fee Collection Overview (PKR)',
                'ماہانہ فیس اور آمدن کا خلاصہ (روپے)',
                'ملخص تحصيل الرسوم الشهرية'
              )}
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="Amount" fill="#059669" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 apple-glass rounded-[32px] p-6 space-y-3">
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              <span>
                {tr(
                  lang,
                  'Top Performing Hifz Students',
                  'نمایاں کارکردگی والے حفظ کے طلباء',
                  'الطلاب المتميزون في الحفظ'
                )}
              </span>
            </h3>
            <div className="space-y-2.5">
              {(analytics?.topStudents || []).map((stu, idx) => (
                <div
                  key={stu._id}
                  className="p-3.5 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-between text-xs sm:text-sm"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-xl bg-emerald-800 text-amber-300 font-extrabold flex items-center justify-center">
                      #{idx + 1}
                    </span>
                    <div>
                      <div className="font-extrabold text-slate-900">
                        {isRtl && stu.nameUrdu ? stu.nameUrdu : stu.name}
                      </div>
                      <div className="text-xs text-slate-500">{stu.rollNumber}</div>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 font-extrabold text-xs">
                    {stu.completedParas?.length || 0}/30 {tr(lang, 'Paras', 'سپارے', 'جزء')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CLASSES */}
      {tab === 'classes' && (
        <div className="apple-glass rounded-[32px] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-extrabold text-slate-900">
              {tr(
                lang,
                'Classes & Halqat Management',
                'کلاسز اور حلقات کا انتظام',
                'إدارة الحلقات والفصول'
              )}
            </h3>
            <button
              type="button"
              onClick={() => setShowClassModal(true)}
              className="inline-flex items-center gap-2 apple-btn-emerald text-xs sm:text-sm font-extrabold px-4 py-2.5 rounded-2xl"
            >
              <PlusCircle className="w-4 h-4 text-amber-300" />
              <span>{tr(lang, 'Create New Class', 'نئی کلاس بنائیں', 'إنشاء حلقة جديدة')}</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {classes.map((cls) => (
              <div
                key={cls._id}
                className="p-5 rounded-3xl border border-slate-200 bg-white space-y-2 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-900">
                    {cls.type} • {cls.code}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteClass(cls._id)}
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <h4 className="font-extrabold text-lg text-slate-900">
                  {isRtl && cls.nameUrdu ? cls.nameUrdu : cls.name}
                </h4>
                <div className="text-xs sm:text-sm text-slate-600 pt-2 border-t border-slate-200 space-y-1">
                  <div>
                    {tr(lang, 'Teacher:', 'استاد:', 'المعلم:')} <strong>{cls.teacherName}</strong>
                  </div>
                  <div>{cls.schedule}</div>
                  <div>
                    {tr(lang, 'Students:', 'طلباء کی تعداد:', 'عدد الطلاب:')}{' '}
                    <strong>{cls.studentCount}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: TEACHERS */}
      {tab === 'teachers' && (
        <div className="apple-glass rounded-[32px] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                {tr(
                  lang,
                  'Teachers (Asatiza) — Login Credentials, Attendance & Monthly Salary',
                  'اساتذہ کرام — لاگ ان پاس ورڈ، حاضری اور ماہانہ تنخواہ کا ریکارڈ',
                  'المعلمون — بيانات الدخول وسجل الحضور والرواتب الشهرية'
                )}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                {tr(
                  lang,
                  'Teachers can log into their Teacher Dashboard from the Home Page using their Email or Mobile Number and Password shown below.',
                  'اساتذہ ہوم پیج پر اپنی ای میل یا موبائل نمبر اور نیچے دیے گئے پاس ورڈ سے لاگ ان کر کے اپنا "استاد ڈیش بورڈ" کھول سکتے ہیں۔',
                  'يمكن للمعلمين تسجيل الدخول من الصفحة الرئيسية بالبريد أو الجوال وكلمة المرور الموضحة أدناه.'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowTeacherModal(true)}
              className="inline-flex items-center gap-2 apple-btn-emerald text-xs sm:text-sm font-extrabold px-4 py-2.5 rounded-2xl"
            >
              <PlusCircle className="w-4 h-4 text-amber-300" />
              <span>{tr(lang, 'Add New Teacher', 'نیا استاد شامل کریں', 'إضافة معلم جديد')}</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-start border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-extrabold text-slate-500">
                  <th className="py-3 px-3 text-start whitespace-nowrap">
                    {tr(lang, 'Teacher Name & Login ID', 'استاد کا نام اور لاگ ان آئی ڈی', 'اسم المعلم وحساب الدخول')}
                  </th>
                  <th className="py-3 px-3 text-start whitespace-nowrap">
                    {tr(lang, 'Login Password & CNIC', 'لاگ ان پاس ورڈ اور قابلیت', 'كلمة المرور والمؤهل')}
                  </th>
                  <th className="py-3 px-3 text-start whitespace-nowrap">
                    {tr(lang, 'Today Attendance', 'آج کی حاضری', 'حضور اليوم')}
                  </th>
                  <th className="py-3 px-3 text-start whitespace-nowrap">
                    {tr(lang, 'Monthly Salary', 'ماہانہ تنخواہ', 'الراتب الشهري')}
                  </th>
                  <th className="py-3 px-3 text-end whitespace-nowrap">
                    {tr(lang, 'Actions', 'کارروائی', 'الإجراءات')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70">
                {teachers.map((t) => (
                  <tr key={t._id}>
                    <td className="py-3.5 px-3">
                      <div className="font-extrabold text-slate-900">
                        {isRtl && t.nameUrdu ? t.nameUrdu : t.name}
                      </div>
                      <div className="text-xs text-emerald-800 font-mono font-bold mt-0.5">
                        {t.email}
                      </div>
                      <div className="text-xs text-slate-600 font-mono font-semibold">
                        {t.phone}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-xs text-slate-600 space-y-1">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-900 font-extrabold border border-emerald-200">
                        <span>{tr(lang, 'Password Protected', 'پاس ورڈ محفوظ ہے', 'كلمة المرور محمية')}</span>
                      </div>
                      <div className="font-bold text-slate-800">
                        {t.teacherMeta?.qualification || 'Qari & Hafiz'}
                      </div>
                      <div>CNIC: {t.teacherMeta?.cnic || '35202-1234567-1'}</div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex gap-1.5">
                        {[
                          { id: 'PRESENT', label: tr(lang, 'Present', 'حاضر', 'حاضر') },
                          { id: 'ABSENT', label: tr(lang, 'Absent', 'غیر حاضر', 'غائب') },
                          { id: 'LEAVE', label: tr(lang, 'Leave', 'رخصت', 'إجازة') },
                        ].map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => handleTeacherAtt(t._id, st.id)}
                            className={`px-3 py-1 rounded-xl text-xs font-extrabold ${
                              t.todayStatus === st.id
                                ? st.id === 'PRESENT'
                                  ? 'bg-emerald-700 text-white'
                                  : 'bg-rose-600 text-white'
                                : 'bg-white border border-slate-200 text-slate-700'
                            }`}
                          >
                            {st.label}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold">
                          PKR {(t.teacherMeta?.monthlySalary || 40000).toLocaleString()}
                        </span>
                        {t.salaryPaidThisMonth ? (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                            {tr(lang, 'Paid', 'ادا شدہ', 'مدفوع')}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handlePaySalary(t._id)}
                            className="px-3 py-1 rounded-xl apple-btn-gold text-xs font-extrabold"
                          >
                            {tr(lang, 'Pay Salary', 'تنخواہ ادا کریں', 'صرف الراتب')}
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-end">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditTeacher(t)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl apple-btn-emerald text-xs font-extrabold"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-amber-300" />
                          <span>
                            {tr(lang, 'Edit / Password', 'ترمیم / پاس ورڈ', 'تعديل / كلمة المرور')}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTeacher(t._id)}
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: STUDENTS */}
      {tab === 'students' && (
        <div className="apple-glass rounded-[32px] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                {tr(
                  lang,
                  'Students (Talaba), Hifz Progress & Parent Login Credentials',
                  'طلباء کا ریکارڈ، سبق اپڈیٹ اور والدین لاگ ان تفصیلات',
                  'سجل الطلاب وتحديث الحفظ وبيانات دخول أولياء الأمور'
                )}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                {tr(
                  lang,
                  'Parents can log in from the Home Page using their Mobile Number (or Email / Roll #) and the Password shown below. Click "Edit / Progress" to change password or update Hifz progress.',
                  'والدین ہوم پیج پر اپنا موبائل نمبر (یا ای میل / رول نمبر) اور نیچے دکھایا گیا پاس ورڈ لگا کر لاگ ان کر سکتے ہیں۔ پاس ورڈ یا سبق اپڈیٹ کرنے کے لیے "ترمیم / سبق اپڈیٹ" پر کلک کریں۔',
                  'يمكن لولي الأمر الدخول من الصفحة الرئيسية برقم الجوال وكلمة المرور الموضحة أدناه.'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowStudentModal(true)}
              className="inline-flex items-center gap-2 apple-btn-emerald text-xs sm:text-sm font-extrabold px-4 py-2.5 rounded-2xl"
            >
              <PlusCircle className="w-4 h-4 text-amber-300" />
              <span>{tr(lang, 'Register New Student', 'نیا طالب علم داخل کریں', 'تسجيل طالب جديد')}</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-start border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-extrabold text-slate-500">
                  <th className="py-3 px-3 text-start whitespace-nowrap">
                    {tr(lang, 'Roll #', 'رول نمبر', 'الرقم')}
                  </th>
                  <th className="py-3 px-3 text-start whitespace-nowrap">
                    {tr(lang, 'Student Name', 'طالب علم کا نام', 'اسم الطالب')}
                  </th>
                  <th className="py-3 px-3 text-start whitespace-nowrap">
                    {tr(lang, 'Father & Parent Login Credentials', 'والد کا نام اور لاگ ان آئی ڈی', 'اسم الأب وبيانات الدخول')}
                  </th>
                  <th className="py-3 px-3 text-start whitespace-nowrap">
                    {tr(lang, 'Class & Fee', 'کلاس اور ماہانہ فیس', 'الحلقة والرسوم')}
                  </th>
                  <th className="py-3 px-3 text-start whitespace-nowrap">
                    {tr(lang, 'Hifz Progress & Daily 5 Namaz', 'حفظ، سبق اور روزانہ 5 نمازیں', 'تقدم الحفظ والصلوات الخمس')}
                  </th>
                  <th className="py-3 px-3 text-end whitespace-nowrap">
                    {tr(lang, 'Actions', 'کارروائی', 'الإجراءات')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70">
                {students.map((stu) => (
                  <tr key={stu._id}>
                    <td className="py-3.5 px-3 font-mono font-extrabold text-emerald-800 whitespace-nowrap">
                      {stu.rollNumber}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <div className="font-extrabold text-slate-900">
                        {isRtl && stu.nameUrdu ? stu.nameUrdu : stu.name}
                      </div>
                      <div className="text-xs text-slate-500">
                        {stu.dob} • {stu.bloodGroup || 'O+'}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-xs space-y-1 whitespace-nowrap">
                      <div className="font-bold text-slate-900">{stu.fatherName}</div>
                      <div className="text-emerald-800 font-mono font-bold">{stu.parentPhone}</div>
                      {stu.parentEmail && (
                        <div className="text-slate-600 font-mono text-[11px]">{stu.parentEmail}</div>
                      )}
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-900 font-extrabold border border-emerald-200">
                        <span>{tr(lang, 'Password Protected', 'پاس ورڈ محفوظ ہے', 'كلمة المرور محمية')}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-xs whitespace-nowrap">
                      <div className="font-bold">{stu.className}</div>
                      <span className="inline-block px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-900 font-extrabold">
                        {stu.currentTrack} • PKR {(stu.monthlyFee || 3500).toLocaleString()}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-xs space-y-1.5 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-emerald-800">
                          {stu.completedParas?.length || 0}/30 {tr(lang, 'Paras', 'سپارے', 'جزء')}
                        </span>
                        <span className="text-slate-600 font-semibold">
                          • {tr(lang, 'Para', 'سپارہ', 'جزء')} {stu.currentPosition?.para || 1},{' '}
                          {tr(lang, 'Surah', 'سورۃ', 'سورة')} #{stu.currentPosition?.surah || 1} (
                          {tr(lang, 'Ayah', 'آیت', 'آية')} {stu.currentPosition?.ayah || 1})
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQuickAdvanceAyah(stu, 5)}
                          title={tr(lang, 'Quick +5 Ayahs', 'فوری +5 آیات آگے بڑھائیں', '+٥ آيات')}
                          className="px-2 py-0.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 font-extrabold text-[11px] border border-amber-300"
                        >
                          +5 {tr(lang, 'Ayahs', 'آیات', 'آيات')}
                        </button>
                      </div>

                      {/* 1-Click Daily 5-Namaz Pills */}
                      <div className="flex items-center gap-1">
                        <span className="text-[11px] font-bold text-slate-500 me-1">
                          {tr(lang, 'Namaz:', 'نماز:', 'الصلاة:')}
                        </span>
                        {[
                          { k: 'Fajr', l: tr(lang, 'Fajr', 'فجر', 'فجر') },
                          { k: 'Dhuhr', l: tr(lang, 'Dhuhr', 'ظہر', 'ظهر') },
                          { k: 'Asr', l: tr(lang, 'Asr', 'عصر', 'عصر') },
                          { k: 'Maghrib', l: tr(lang, 'Maghrib', 'مغرب', 'مغرب') },
                          { k: 'Isha', l: tr(lang, 'Isha', 'عشاء', 'عشاء') },
                        ].map((np) => {
                          const done = Boolean(stu.todayNamaz?.[np.k]);
                          return (
                            <button
                              key={np.k}
                              type="button"
                              onClick={() => handleToggleStudentNamaz(stu._id, np.k)}
                              className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold transition ${
                                done
                                  ? 'bg-emerald-600 text-white shadow-sm'
                                  : 'bg-white hover:bg-emerald-50 text-slate-600 border border-slate-200'
                              }`}
                            >
                              {np.l}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-end whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditStudent(stu)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl apple-btn-emerald text-xs font-extrabold whitespace-nowrap"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-amber-300" />
                          <span>
                            {tr(lang, 'Edit / Progress', 'ترمیم / سبق اپڈیٹ', 'تعديل / تحديث الحفظ')}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteStudent(stu._id)}
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: FEES */}
      {tab === 'fees' && (
        <div className="apple-glass rounded-[32px] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                {tr(
                  lang,
                  'Monthly Fee Vouchers & Receipts',
                  'ماہانہ فیس واؤچرز اور وصولی کی رسیدیں',
                  'فواتير وإيصالات الرسوم الشهرية'
                )}
              </h3>
            </div>
            <button
              type="button"
              onClick={handleGenerateInvoices}
              className="inline-flex items-center gap-2 apple-btn-gold text-xs sm:text-sm font-extrabold px-4 py-2.5 rounded-2xl"
            >
              <Receipt className="w-4 h-4" />
              <span>
                {tr(
                  lang,
                  'Generate This Month Invoices',
                  'اس مہینے کے فیس واؤچرز بنائیں',
                  'إصدار فواتير هذا الشهر'
                )}
              </span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-extrabold text-slate-500">
                  <th className="py-3 px-3 text-start">
                    {tr(lang, 'Receipt #', 'رسید نمبر', 'رقم الإيصال')}
                  </th>
                  <th className="py-3 px-3 text-start">
                    {tr(lang, 'Student', 'طالب علم', 'الطالب')}
                  </th>
                  <th className="py-3 px-3 text-start">
                    {tr(lang, 'Month', 'مہینہ', 'الشهر')}
                  </th>
                  <th className="py-3 px-3 text-start">
                    {tr(lang, 'Fee / Paid', 'کل فیس / وصول شدہ', 'المطلوب / المدفوع')}
                  </th>
                  <th className="py-3 px-3 text-start">
                    {tr(lang, 'Status', 'حالت', 'الحالة')}
                  </th>
                  <th className="py-3 px-3 text-start">
                    {tr(lang, 'Actions', 'کارروائی', 'الإجراءات')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70">
                {invoices.map((inv) => (
                  <tr key={inv._id}>
                    <td className="py-3.5 px-3 font-mono font-bold text-slate-700">
                      {inv.receiptNumber}
                    </td>
                    <td className="py-3.5 px-3 font-extrabold text-slate-900">
                      {inv.studentName} ({inv.rollNumber})
                    </td>
                    <td className="py-3.5 px-3">{inv.month}</td>
                    <td className="py-3.5 px-3 font-extrabold">
                      PKR {inv.amount.toLocaleString()} /{' '}
                      <span className="text-emerald-700">PKR {inv.paidAmount.toLocaleString()}</span>
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                          inv.status === 'PAID'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {inv.status === 'PAID'
                          ? tr(lang, 'PAID', 'ادا شدہ', 'مدفوع')
                          : tr(lang, 'UNPAID', 'واجب الادا', 'غير مدفوع')}
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex flex-wrap gap-2">
                        {inv.status !== 'PAID' && (
                          <button
                            type="button"
                            onClick={() => handlePayInvoice(inv, inv.amount)}
                            className="px-3 py-1.5 rounded-xl apple-btn-emerald text-xs font-extrabold"
                          >
                            {tr(lang, 'Mark Paid', 'وصولی درج کریں', 'تسجيل الدفع')}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            generateFeeReceiptPDF({
                              invoice: inv,
                              madrassa: settings,
                            })
                          }
                          className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-extrabold"
                        >
                          {tr(lang, 'PDF Receipt', 'پی ڈی ایف رسید', 'إيصال PDF')}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: WHATSAPP & SMS */}
      {tab === 'whatsapp' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleSendWhatsapp}
            className="lg:col-span-5 apple-glass rounded-[32px] p-6 space-y-4 text-xs sm:text-sm"
          >
            <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-emerald-700" />
              <span>
                {tr(
                  lang,
                  'Send Parent WhatsApp & SMS Alert',
                  'والدین کو واٹس ایپ اور ایس ایم ایس بھیجیں',
                  'إرسال رسالة واتساب و SMS لولي الأمر'
                )}
              </span>
            </h3>
            <div>
              <label className="font-extrabold text-slate-700 block mb-1">
                {tr(lang, 'Select Student', 'طالب علم منتخب کریں', 'اختر الطالب')}
              </label>
              <select
                value={waStudentId}
                onChange={(e) => setWaStudentId(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 font-bold"
              >
                {students.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} ({s.parentPhone})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-extrabold text-slate-700 block mb-1">
                {tr(lang, 'Delivery Channel', 'میسج کیسے بھیجیں؟', 'قناة الإرسال')}
              </label>
              <select
                value={waChannel}
                onChange={(e) => setWaChannel(e.target.value)}
                className="w-full rounded-2xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 font-extrabold text-emerald-950"
              >
                <option value="BOTH">
                  {tr(lang, 'WhatsApp + SMS Both', 'واٹس ایپ اور ایس ایم ایس دونوں', 'واتساب + SMS معاً')}
                </option>
                <option value="WHATSAPP">WhatsApp Only</option>
                <option value="SMS">SMS Only</option>
              </select>
            </div>
            <div>
              <label className="font-extrabold text-slate-700 block mb-1">
                {tr(lang, 'Message Note', 'پیغام لکھیں', 'نص الرسالة')}
              </label>
              <textarea
                rows={3}
                value={waNote}
                onChange={(e) => setWaNote(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-white p-3.5"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-2xl apple-btn-emerald font-extrabold flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4 text-amber-300" />
              <span>{tr(lang, 'Send Alert Now', 'ابھی پیغام بھیجیں', 'إرسال الآن')}</span>
            </button>
          </form>

          <div className="lg:col-span-7 apple-glass rounded-[32px] p-6 space-y-3">
            <h3 className="text-lg font-extrabold text-slate-900">
              {tr(
                lang,
                'Sent WhatsApp & SMS Messages Log',
                'بھیجے گئے واٹس ایپ اور ایس ایم ایس پیغامات کا ریکارڈ',
                'سجل رسائل الواتساب و SMS المرسلة'
              )}{' '}
              ({notifications.length})
            </h3>
            <div className="space-y-3 max-h-[460px] overflow-y-auto">
              {notifications.map((n) => (
                <div
                  key={n._id}
                  className="p-4 rounded-2xl bg-white border border-emerald-200 space-y-2 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-extrabold text-emerald-950">
                    <span>
                      {n.recipientName} ({n.recipientPhone})
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-800 text-amber-300">
                      {n.channel || 'WHATSAPP'} • {n.deliveryStatus}
                    </span>
                  </div>
                  <div
                    dir="rtl"
                    className="bg-[#d9fdd3] p-3 rounded-xl font-urdu whitespace-pre-line text-sm"
                  >
                    {n.messageBodyUr || n.messageBodyEn}
                  </div>
                  {n.smsBody && (
                    <div className="bg-slate-900 text-amber-200 px-3 py-2 rounded-xl font-mono text-[11px] flex items-center gap-2">
                      <Smartphone className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>SMS: {n.smsBody}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: SETTINGS */}
      {tab === 'settings' && settings && (
        <form
          onSubmit={handleSaveSettings}
          className="apple-glass rounded-[32px] p-6 sm:p-8 space-y-6 max-w-4xl text-xs sm:text-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                {tr(
                  lang,
                  'Madrassa Profile, WhatsApp Cloud API & SMS Gateway',
                  'مدرسہ پروفائل، واٹس ایپ اور ایس ایم ایس سیٹنگز',
                  'إعدادات المدرسة وبوابة واتساب و SMS'
                )}
              </h3>
            </div>
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white border border-slate-200 font-extrabold cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>{tr(lang, 'Upload Logo', 'لوگو اپ لوڈ کریں', 'رفع الشعار')}</span>
              <input type="file" accept="image/*" onChange={handleUploadLogo} className="hidden" />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-extrabold text-slate-700 block mb-1">
                {tr(lang, 'Madrassa Name (English)', 'مدرسہ کا نام (انگلش)', 'اسم المدرسة (إنجليزي)')}
              </label>
              <input
                value={settings.name || ''}
                onChange={(e) => setSettings({ ...settings, name: e.target.value })}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5"
              />
            </div>
            <div>
              <label className="font-extrabold text-slate-700 block mb-1">
                {tr(lang, 'Madrassa Name (Urdu)', 'مدرسہ کا نام (اردو)', 'اسم المدرسة (عربي)')}
              </label>
              <input
                dir="rtl"
                value={settings.nameUrdu || ''}
                onChange={(e) => setSettings({ ...settings, nameUrdu: e.target.value })}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 font-urdu"
              />
            </div>
          </div>

          <div className="p-5 rounded-3xl bg-emerald-50/80 border border-emerald-200 space-y-3">
            <h4 className="font-extrabold text-emerald-950">
              1. {tr(lang, 'WhatsApp Business Cloud API', 'واٹس ایپ کلاؤڈ اے پی آئی سیٹنگز', 'إعدادات واتساب الأعمال')}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                placeholder="WhatsApp Phone Number ID"
                value={settings.whatsappConfig?.phoneId || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    whatsappConfig: { ...settings.whatsappConfig, phoneId: e.target.value },
                  })
                }
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 font-mono"
              />
              <input
                type="password"
                placeholder="WhatsApp Permanent Access Token"
                value={settings.whatsappConfig?.apiKey || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    whatsappConfig: { ...settings.whatsappConfig, apiKey: e.target.value },
                  })
                }
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 font-mono"
              />
            </div>
          </div>

          <div className="p-5 rounded-3xl bg-amber-50/80 border border-amber-200 space-y-3">
            <h4 className="font-extrabold text-amber-950">
              2. {tr(lang, 'SMS Gateway (Twilio / Branded PK SMS)', 'ایس ایم ایس گیٹ وے سیٹنگز', 'إعدادات بوابة الرسائل النصية SMS')}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                placeholder="Account SID / API URL"
                value={settings.smsConfig?.accountSid || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    smsConfig: { ...settings.smsConfig, accountSid: e.target.value },
                  })
                }
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 font-mono"
              />
              <input
                type="password"
                placeholder="SMS Auth Token / API Key"
                value={settings.smsConfig?.authToken || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    smsConfig: { ...settings.smsConfig, authToken: e.target.value },
                  })
                }
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 font-mono"
              />
              <input
                placeholder="Sender Phone / Mask"
                value={settings.smsConfig?.fromPhone || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    smsConfig: { ...settings.smsConfig, fromPhone: e.target.value },
                  })
                }
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-6 py-3 rounded-2xl apple-btn-emerald font-extrabold text-sm shadow-lg"
          >
            {tr(lang, 'Save All Settings', 'تمام سیٹنگز محفوظ کریں', 'حفظ جميع الإعدادات')}
          </button>
        </form>
      )}

      {/* MODAL 1: CREATE CLASS */}
      {showClassModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateClass}
            className="apple-glass rounded-[32px] max-w-md w-full p-6 space-y-3 text-xs sm:text-sm"
          >
            <h3 className="text-lg font-extrabold text-slate-900">
              {tr(lang, 'Create New Class / Halqa', 'نئی کلاس یا حلقہ بنائیں', 'إنشاء حلقة جديدة')}
            </h3>
            <input
              required
              placeholder={tr(lang, 'Class Name (English)', 'کلاس کا نام (انگلش)', 'اسم الحلقة')}
              value={clsForm.name}
              onChange={(e) => setClsForm({ ...clsForm, name: e.target.value })}
              className="w-full rounded-2xl border px-4 py-2.5"
            />
            <input
              dir="rtl"
              placeholder={tr(lang, 'Class Name (Urdu)', 'کلاس کا اردو نام', 'اسم الحلقة بالعربية')}
              value={clsForm.nameUrdu}
              onChange={(e) => setClsForm({ ...clsForm, nameUrdu: e.target.value })}
              className="w-full rounded-2xl border px-4 py-2.5 font-urdu"
            />
            <select
              value={clsForm.teacherId}
              onChange={(e) => setClsForm({ ...clsForm, teacherId: e.target.value })}
              className="w-full rounded-2xl border px-4 py-2.5 font-bold"
            >
              <option value="">
                {tr(lang, '-- Select Teacher --', '-- استاد منتخب کریں --', '-- اختر المعلم --')}
              </option>
              {teachers.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name}
                </option>
              ))}
            </select>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowClassModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 font-bold"
              >
                {tr(lang, 'Cancel', 'واپس', 'إلغاء')}
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl apple-btn-emerald font-extrabold"
              >
                {tr(lang, 'Save Class', 'کلاس محفوظ کریں', 'حفظ الحلقة')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 2: ADD TEACHER */}
      {showTeacherModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleCreateTeacher}
            className="apple-glass rounded-[32px] max-w-lg w-full p-6 space-y-3.5 text-xs sm:text-sm my-8"
          >
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                {tr(lang, 'Add New Teacher (Ustad)', 'نیا استاد شامل کریں اور لاگ ان پاس ورڈ بنائیں', 'إضافة معلم جديد وإنشاء كلمة المرور')}
              </h3>
              <p className="text-xs text-emerald-800 font-semibold mt-1">
                {tr(
                  lang,
                  'The teacher will log in on the Home Page using their Email or Mobile Number and the Password you set below.',
                  'استاد ہوم پیج پر اپنی ای میل یا موبائل نمبر اور نیچے دیے گئے لاگ ان پاس ورڈ سے لاگ ان کر کے اپنا "استاد ڈیش بورڈ" کھول سکے گا۔',
                  'سيدخل المعلم من الصفحة الرئيسية بالبريد أو الجوال وكلمة المرور المحددة أدناه.'
                )}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'Full Name (English) *', 'پورا نام (انگلش) *', 'الاسم الكامل *')}
                </label>
                <input
                  required
                  placeholder="Qari Muhammad Usman"
                  value={tForm.name}
                  onChange={(e) => setTForm({ ...tForm, name: e.target.value })}
                  className="w-full rounded-2xl border px-4 py-2.5 bg-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'Name in Urdu', 'اردو میں نام', 'الاسم بالعربية')}
                </label>
                <input
                  dir="rtl"
                  placeholder="قاری محمد عثمان"
                  value={tForm.nameUrdu}
                  onChange={(e) => setTForm({ ...tForm, nameUrdu: e.target.value })}
                  className="w-full rounded-2xl border px-4 py-2.5 bg-white font-urdu"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'Teacher Login Email *', 'استاد لاگ ان ای میل *', 'البريد الإلكتروني *')}
                </label>
                <input
                  required
                  type="email"
                  placeholder="ustad@madrassa.edu"
                  value={tForm.email}
                  onChange={(e) => setTForm({ ...tForm, email: e.target.value })}
                  className="w-full rounded-2xl border px-4 py-2.5 bg-white font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'Teacher Mobile (Login ID) *', 'موبائل نمبر (لاگ ان آئی ڈی) *', 'رقم الجوال *')}
                </label>
                <input
                  required
                  placeholder="03001234567"
                  value={tForm.phone}
                  onChange={(e) => setTForm({ ...tForm, phone: e.target.value })}
                  className="w-full rounded-2xl border px-4 py-2.5 bg-white font-mono"
                />
              </div>
              <div>
                <label className="block font-extrabold text-emerald-900 mb-1">
                  {tr(lang, 'Teacher Login Password *', 'استاد کا لاگ ان پاس ورڈ *', 'كلمة مرور المعلم *')}
                </label>
                <input
                  required
                  type="password"
                  placeholder={tr(lang, 'Create teacher password', 'استاد کے لیے پاس ورڈ بنائیں', 'أنشئ كلمة مرور المعلم')}
                  value={tForm.password}
                  onChange={(e) => setTForm({ ...tForm, password: e.target.value })}
                  className="w-full rounded-2xl border-2 border-emerald-500 px-4 py-2.5 bg-emerald-50/50 font-mono font-extrabold text-emerald-950"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'Monthly Salary (PKR)', 'ماہانہ تنخواہ (روپے)', 'الراتب الشهري')}
                </label>
                <input
                  type="number"
                  value={tForm.monthlySalary}
                  onChange={(e) => setTForm({ ...tForm, monthlySalary: Number(e.target.value) })}
                  className="w-full rounded-2xl border px-4 py-2.5 bg-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'CNIC Number', 'شناختی کارڈ نمبر', 'رقم الهوية')}
                </label>
                <input
                  value={tForm.cnic}
                  onChange={(e) => setTForm({ ...tForm, cnic: e.target.value })}
                  className="w-full rounded-2xl border px-4 py-2.5 bg-white font-mono"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowTeacherModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 font-bold"
              >
                {tr(lang, 'Cancel', 'واپس', 'إلغاء')}
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl apple-btn-emerald font-extrabold"
              >
                {tr(lang, 'Save Teacher Account', 'استاد کا اکاؤنٹ محفوظ کریں', 'حفظ حساب المعلم')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 2B: EDIT TEACHER & PASSWORD */}
      {editingTeacher && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleUpdateTeacher}
            className="apple-glass rounded-[32px] max-w-lg w-full p-6 space-y-3.5 text-xs sm:text-sm my-8"
          >
            <h3 className="text-lg font-extrabold text-slate-900">
              {tr(lang, 'Edit Teacher & Reset Login Password', 'استاد کی تفصیلات اور لاگ ان پاس ورڈ اپڈیٹ کریں', 'تعديل بيانات المعلم وكلمة المرور')}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'Full Name (English)', 'پورا نام (انگلش)', 'الاسم')}
                </label>
                <input
                  required
                  value={editingTeacher.name}
                  onChange={(e) => setEditingTeacher({ ...editingTeacher, name: e.target.value })}
                  className="w-full rounded-2xl border px-4 py-2.5 bg-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'Name in Urdu', 'اردو میں نام', 'الاسم بالعربية')}
                </label>
                <input
                  dir="rtl"
                  value={editingTeacher.nameUrdu}
                  onChange={(e) => setEditingTeacher({ ...editingTeacher, nameUrdu: e.target.value })}
                  className="w-full rounded-2xl border px-4 py-2.5 bg-white font-urdu"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'Login Email', 'لاگ ان ای میل', 'البريد الإلكتروني')}
                </label>
                <input
                  required
                  type="email"
                  value={editingTeacher.email}
                  onChange={(e) => setEditingTeacher({ ...editingTeacher, email: e.target.value })}
                  className="w-full rounded-2xl border px-4 py-2.5 bg-white font-mono"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'Mobile Number (Login ID)', 'موبائل نمبر (لاگ ان)', 'رقم الجوال')}
                </label>
                <input
                  required
                  value={editingTeacher.phone}
                  onChange={(e) => setEditingTeacher({ ...editingTeacher, phone: e.target.value })}
                  className="w-full rounded-2xl border px-4 py-2.5 bg-white font-mono"
                />
              </div>
              <div>
                <label className="block font-extrabold text-emerald-900 mb-1">
                  {tr(lang, 'Reset Password (Optional)', 'نیا پاس ورڈ مقرر کریں (اختیاری)', 'تعيين كلمة مرور جديدة (اختياري)')}
                </label>
                <input
                  type="password"
                  placeholder={tr(lang, 'Leave blank to keep current', 'تبدیل کرنے کے لیے نیا پاس ورڈ لکھیں', 'اتركه فارغاً للإبقاء على الحالية')}
                  value={editingTeacher.password}
                  onChange={(e) => setEditingTeacher({ ...editingTeacher, password: e.target.value })}
                  className="w-full rounded-2xl border-2 border-emerald-500 px-4 py-2.5 bg-emerald-50/50 font-mono font-extrabold text-emerald-950"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'Monthly Salary (PKR)', 'ماہانہ تنخواہ', 'الراتب الشهري')}
                </label>
                <input
                  type="number"
                  value={editingTeacher.monthlySalary}
                  onChange={(e) =>
                    setEditingTeacher({ ...editingTeacher, monthlySalary: Number(e.target.value) })
                  }
                  className="w-full rounded-2xl border px-4 py-2.5 bg-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingTeacher(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 font-bold"
              >
                {tr(lang, 'Cancel', 'واپس', 'إلغاء')}
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl apple-btn-emerald font-extrabold"
              >
                {tr(lang, 'Save Changes', 'تبدیلیاں محفوظ کریں', 'حفظ التغييرات')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 3: REGISTER STUDENT */}
      {showStudentModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleCreateStudent}
            className="apple-glass rounded-[32px] max-w-xl w-full p-6 space-y-3.5 text-xs sm:text-sm my-8"
          >
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                {tr(
                  lang,
                  'Register Student & Create Parent Login Account',
                  'طالب علم کا داخلہ اور والدین کا لاگ ان اکاؤنٹ بنائیں',
                  'تسجيل طالب جديد وإنشاء حساب دخول ولي الأمر'
                )}
              </h3>
              <p className="text-xs text-emerald-800 font-semibold mt-1">
                {tr(
                  lang,
                  'Parents will log in on the Home Page using the Mobile Number (or Email / Roll #) and Password you set below.',
                  'والدین ہوم پیج پر نیچے دیے گئے موبائل نمبر (یا ای میل) اور پاس ورڈ سے لاگ ان کر کے اپنے بچے کا ڈیش بورڈ دیکھ سکیں گے۔',
                  'سيدخل ولي الأمر من الصفحة الرئيسية برقم الجوال وكلمة المرور المحددة أدناه.'
                )}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'Student Name (English) *', 'طالب علم کا نام (انگلش) *', 'اسم الطالب *')}
                </label>
                <input
                  required
                  placeholder="Abdullah Khan"
                  value={sForm.name}
                  onChange={(e) => setSForm({ ...sForm, name: e.target.value })}
                  className="w-full rounded-2xl border px-4 py-2.5 bg-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'Student Name (Urdu)', 'طالب علم کا اردو نام', 'اسم الطالب بالعربية')}
                </label>
                <input
                  dir="rtl"
                  placeholder="عبداللہ خان"
                  value={sForm.nameUrdu}
                  onChange={(e) => setSForm({ ...sForm, nameUrdu: e.target.value })}
                  className="w-full rounded-2xl border px-4 py-2.5 bg-white font-urdu"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'Father Name *', 'والد کا نام *', 'اسم الأب *')}
                </label>
                <input
                  required
                  placeholder="Tariq Khan"
                  value={sForm.fatherName}
                  onChange={(e) => setSForm({ ...sForm, fatherName: e.target.value })}
                  className="w-full rounded-2xl border px-4 py-2.5 bg-white"
                />
              </div>
              <div>
                <label className="block font-extrabold text-emerald-900 mb-1">
                  {tr(lang, 'Parent Mobile (Login ID) *', 'والد کا موبائل نمبر (لاگ ان آئی ڈی) *', 'رقم جوال الأب *')}
                </label>
                <input
                  required
                  placeholder="03015566778"
                  value={sForm.parentPhone}
                  onChange={(e) => setSForm({ ...sForm, parentPhone: e.target.value })}
                  className="w-full rounded-2xl border-2 border-emerald-400 px-4 py-2.5 bg-white font-mono font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'Parent Email (Optional Login ID)', 'والد کی ای میل (اختیاری لاگ ان)', 'بريد ولي الأمر (اختياري)')}
                </label>
                <input
                  type="email"
                  placeholder="parent@email.com"
                  value={sForm.parentEmail}
                  onChange={(e) => setSForm({ ...sForm, parentEmail: e.target.value })}
                  className="w-full rounded-2xl border px-4 py-2.5 bg-white font-mono"
                />
              </div>
              <div>
                <label className="block font-extrabold text-emerald-900 mb-1">
                  {tr(lang, 'Parent Login Password *', 'والدین کا لاگ ان پاس ورڈ *', 'كلمة مرور ولي الأمر *')}
                </label>
                <input
                  required
                  type="password"
                  placeholder={tr(lang, 'Create parent password', 'والدین کے لیے پاس ورڈ بنائیں', 'أنشئ كلمة مرور ولي الأمر')}
                  value={sForm.parentPassword}
                  onChange={(e) => setSForm({ ...sForm, parentPassword: e.target.value })}
                  className="w-full rounded-2xl border-2 border-emerald-500 px-4 py-2.5 bg-emerald-50/50 font-mono font-extrabold text-emerald-950"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'Assign Class', 'کلاس منتخب کریں', 'الحلقة')}
                </label>
                <select
                  value={sForm.classId}
                  onChange={(e) => setSForm({ ...sForm, classId: e.target.value })}
                  className="w-full rounded-2xl border px-4 py-2.5 bg-white font-bold"
                >
                  {classes.length === 0 && (
                    <option value="">
                      {tr(lang, 'Hifz Halqa A (Auto-Create)', 'حلقہ حفظ الف (خودکار کلاس)', 'حلقة الحفظ أ (تلقائي)')}
                    </option>
                  )}
                  {classes.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'Monthly Fee (PKR)', 'ماہانہ فیس (روپے)', 'الرسوم الشهرية')}
                </label>
                <input
                  type="number"
                  value={sForm.monthlyFee}
                  onChange={(e) => setSForm({ ...sForm, monthlyFee: Number(e.target.value) })}
                  className="w-full rounded-2xl border px-4 py-2.5 bg-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowStudentModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 font-bold"
              >
                {tr(lang, 'Cancel', 'واپس', 'إلغاء')}
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl apple-btn-emerald font-extrabold"
              >
                {tr(lang, 'Register Student & Parent Account', 'طالب علم اور والدین اکاؤنٹ رجسٹر کریں', 'تسجيل الطالب وحساب ولي الأمر')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL 4: EDIT STUDENT & UPDATE HIFZ PROGRESS */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleUpdateStudent}
            className="apple-glass rounded-[32px] max-w-2xl w-full p-6 space-y-4 text-xs sm:text-sm my-8"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-700" />
                <h3 className="text-lg font-extrabold text-slate-900">
                  {tr(
                    lang,
                    'Update Student Details, Parent Login & Hifz Progress',
                    'طالب علم، والدین کا لاگ ان پاس ورڈ اور سبق / حفظ اپڈیٹ کریں',
                    'تعديل بيانات الطالب وحساب ولي الأمر وتحديث الحفظ'
                  )}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="px-3 py-1 rounded-xl bg-slate-100 text-slate-700 font-bold"
              >
                {tr(lang, 'Close', 'بند کریں', 'إغلاق')}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'Student Name (English)', 'طالب علم کا نام (انگلش)', 'اسم الطالب')}
                </label>
                <input
                  required
                  value={editingStudent.name}
                  onChange={(e) => setEditingStudent({ ...editingStudent, name: e.target.value })}
                  className="w-full rounded-2xl border px-4 py-2.5 bg-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'Student Name (Urdu)', 'طالب علم کا نام (اردو)', 'الاسم بالعربية')}
                </label>
                <input
                  dir="rtl"
                  value={editingStudent.nameUrdu}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, nameUrdu: e.target.value })
                  }
                  className="w-full rounded-2xl border px-4 py-2.5 bg-white font-urdu"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'Father Name', 'والد کا نام', 'اسم الأب')}
                </label>
                <input
                  required
                  value={editingStudent.fatherName}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, fatherName: e.target.value })
                  }
                  className="w-full rounded-2xl border px-4 py-2.5 bg-white"
                />
              </div>
              <div>
                <label className="block font-extrabold text-emerald-900 mb-1">
                  {tr(lang, 'Parent Mobile (Login ID)', 'والد کا موبائل نمبر (لاگ ان آئی ڈی)', 'رقم جوال الأب')}
                </label>
                <input
                  required
                  value={editingStudent.parentPhone}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, parentPhone: e.target.value })
                  }
                  className="w-full rounded-2xl border px-4 py-2.5 bg-white font-mono font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'Parent Email (Login ID)', 'والد کی ای میل (لاگ ان آئی ڈی)', 'بريد ولي الأمر')}
                </label>
                <input
                  type="email"
                  value={editingStudent.parentEmail || ''}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, parentEmail: e.target.value })
                  }
                  className="w-full rounded-2xl border px-4 py-2.5 bg-white font-mono"
                />
              </div>
              <div>
                <label className="block font-extrabold text-emerald-900 mb-1">
                  {tr(lang, 'Reset Parent Password (Optional)', 'والدین کا نیا پاس ورڈ (اختیاری)', 'تعيين كلمة مرور جديدة لولي الأمر (اختياري)')}
                </label>
                <input
                  type="password"
                  placeholder={tr(lang, 'Leave blank to keep current', 'تبدیل کرنے کے لیے نیا پاس ورڈ لکھیں', 'اتركه فارغاً للإبقاء على الحالية')}
                  value={editingStudent.parentPassword || ''}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, parentPassword: e.target.value })
                  }
                  className="w-full rounded-2xl border-2 border-emerald-500 px-4 py-2.5 bg-emerald-50/50 font-mono font-extrabold text-emerald-950"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'Assigned Class', 'کلاس منتخب کریں', 'الحلقة')}
                </label>
                <select
                  value={editingStudent.classId}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, classId: e.target.value })
                  }
                  className="w-full rounded-2xl border px-4 py-2.5 bg-white font-bold"
                >
                  {classes.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'Monthly Fee (PKR)', 'ماہانہ فیس (روپے)', 'الرسوم الشهرية')}
                </label>
                <input
                  type="number"
                  value={editingStudent.monthlyFee}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, monthlyFee: Number(e.target.value) })
                  }
                  className="w-full rounded-2xl border px-4 py-2.5 bg-white"
                />
              </div>
            </div>

            {/* Hifz Progress Section */}
            <div className="p-4 rounded-3xl bg-emerald-50/90 border border-emerald-200 space-y-3">
              <div className="font-extrabold text-emerald-950 text-sm">
                {tr(
                  lang,
                  'Current Hifz / Sabq Position',
                  'طالب علم کا موجودہ سبق اور سپارہ اپڈیٹ کریں',
                  'تحديث موضع الحفظ والسبق الحالي'
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {tr(lang, 'Current Para (1-30)', 'موجودہ سپارہ (1 تا 30)', 'الجزء الحالي')}
                  </label>
                  <select
                    value={editingStudent.currentPara}
                    onChange={(e) =>
                      setEditingStudent({
                        ...editingStudent,
                        currentPara: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-2xl border px-3 py-2 bg-white font-bold"
                  >
                    {Array.from({ length: 30 }, (_, i) => i + 1).map((p) => (
                      <option key={p} value={p}>
                        {tr(lang, 'Para', 'سپارہ', 'جزء')} #{p}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {tr(lang, 'Current Surah (1-114)', 'موجودہ سورۃ (1 تا 114)', 'السورة الحالية')}
                  </label>
                  <select
                    value={editingStudent.currentSurah}
                    onChange={(e) =>
                      setEditingStudent({
                        ...editingStudent,
                        currentSurah: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-2xl border px-3 py-2 bg-white font-bold"
                  >
                    {SURAHS.map((s) => (
                      <option key={s.number} value={s.number}>
                        {s.number}. {s.name} ({s.englishName})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {tr(lang, 'Current Ayah #', 'موجودہ آیت نمبر', 'رقم الآية')}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={editingStudent.currentAyah}
                    onChange={(e) =>
                      setEditingStudent({
                        ...editingStudent,
                        currentAyah: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-2xl border px-3 py-2 bg-white font-bold"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-slate-700">
                    {tr(
                      lang,
                      'Completed Paras (Click to Mark / Unmark):',
                      'مکمل شدہ سپارے (کلک کر کے نشان لگائیں):',
                      'الأجزاء المكتملة (اضغط للتحديد):'
                    )}
                  </span>
                  <span className="font-extrabold text-emerald-800">
                    {editingStudent.completedParas.length}/30
                  </span>
                </div>
                <div className="grid grid-cols-6 sm:grid-cols-10 gap-1.5">
                  {Array.from({ length: 30 }, (_, i) => i + 1).map((p) => {
                    const done = editingStudent.completedParas.includes(p);
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => toggleEditStudentPara(p)}
                        className={`py-1.5 rounded-xl text-xs font-extrabold transition ${
                          done
                            ? 'bg-emerald-700 text-amber-300 shadow-sm'
                            : 'bg-white border border-slate-200 text-slate-700 hover:bg-emerald-50'
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 font-bold"
              >
                {tr(lang, 'Cancel', 'واپس', 'إلغاء')}
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl apple-btn-emerald font-extrabold shadow-md"
              >
                {tr(
                  lang,
                  'Save Student & Progress',
                  'تفصیلات اور سبق محفوظ کریں',
                  'حفظ التعديلات وتقدم الحفظ'
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
