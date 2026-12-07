import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  RotateCcw,
  Layers,
  Volume2,
  Flame,
  Calendar as CalendarIcon,
  Award,
  FileText,
  Receipt,
  Users,
  ExternalLink,
  KeyRound,
  Bell,
  MessageSquare,
  CheckCircle2,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import api from '../../services/api';
import { SURAHS, JUZ_NAMES } from '../../data/quranMetadata';
import { tr } from '../../utils/i18n';
import ProgressRing from '../../components/common/ProgressRing';
import Juz30Grid from '../../components/hifz/Juz30Grid';
import {
  generateFeeReceiptPDF,
  generateHifzCertificatePDF,
  generateProgressReportPDF,
} from '../../utils/pdfGenerator';

export default function ParentDashboard({ lang = 'ur', onOpenQuranAt, onOpenChangePassword }) {
  const isRtl = lang !== 'en';
  const [children, setChildren] = useState([]);
  const [selectedChildId, setSelectedChildId] = useState('');
  const [dashboard, setDashboard] = useState(null);
  const [fees, setFees] = useState([]);

  useEffect(() => {
    async function fetchChildren() {
      const res = await api.get('/parent/my-children');
      setChildren(res.data.children);
      if (res.data.children[0]) {
        setSelectedChildId(res.data.children[0]._id);
      }
    }
    fetchChildren();
  }, []);

  useEffect(() => {
    if (!selectedChildId) return;
    async function fetchStudentDetails() {
      const [dashRes, feeRes] = await Promise.all([
        api.get(`/parent/student/${selectedChildId}/dashboard`),
        api.get(`/parent/student/${selectedChildId}/fees`),
      ]);
      setDashboard(dashRes.data);
      setFees(feeRes.data.invoices);
    }
    fetchStudentDetails();
  }, [selectedChildId]);

  if (!dashboard) {
    return (
      <div className="apple-glass rounded-[32px] p-10 text-center text-sm font-extrabold text-slate-600">
        {tr(
          lang,
          'Loading Child Progress & Attendance Portal...',
          'بچے کا تعلیمی ریکارڈ اور حاضری لوڈ ہو رہی ہے...',
          'جاري تحميل سجل الطالب والحضور...'
        )}
      </div>
    );
  }

  const {
    student,
    madrassa,
    todayAttendance,
    todayHifzLog,
    recentLogs,
    attendanceHistory,
    attendanceRate,
    completionPct,
    notifications = [],
    announcements = [],
  } = dashboard;

  const sabqSurah = SURAHS.find((s) => s.number === todayHifzLog?.sabq?.surahStart);
  const sabqiSurah = SURAHS.find((s) => s.number === todayHifzLog?.sabqi?.surah);

  const calendarDays = Array.from({ length: 30 }, (_, i) => {
    const day = i + 1;
    const dateKey = `2026-11-${String(day).padStart(2, '0')}`;
    const dow = new Date(2026, 10, day).getDay();
    const rec = attendanceHistory.find((a) => a.dateKey === dateKey);
    let status = rec?.status || null;
    if (!status && dow === 5) status = 'JUMUAH';
    else if (!status && day <= 15) status = 'PRESENT';
    return { day, dateKey, status };
  });

  const mistakeChartData = [...recentLogs]
    .reverse()
    .map((l) => ({
      date: l.dateKey.slice(5),
      Mistakes:
        (l.sabq?.mistakes?.atkan || 0) +
        (l.sabq?.mistakes?.tajweed || 0) +
        (l.sabq?.mistakes?.harakat || 0),
    }));

  const attStatusBadge = todayAttendance?.status || 'PRESENT';

  const translateAttStatus = (st) => {
    if (st === 'PRESENT') return tr(lang, 'Present Today', 'آج حاضر ہے', 'حاضر اليوم');
    if (st === 'ABSENT') return tr(lang, 'Absent Today', 'آج غیر حاضر ہے', 'غائب اليوم');
    if (st === 'LATE') return tr(lang, 'Late Today', 'آج تاخیر سے آیا', 'متأخر اليوم');
    return tr(lang, 'On Leave', 'چھٹی پر ہے', 'في إجازة');
  };

  const handleToggleChildNamaz = async (prayerKey) => {
    const res = await api.patch(`/students/${student._id}/namaz`, {
      prayerKey,
    });
    setDashboard((prev) => ({
      ...prev,
      student: {
        ...prev.student,
        todayNamaz: res.data.todayNamaz,
      },
    }));
  };

  const childNamaz = student.todayNamaz || {};
  const childNamazCount = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].filter(
    (k) => childNamaz[k]
  ).length;

  return (
    <div className="space-y-6">
      {/* 1. Sibling Switcher & PDF Reports Bar (Apple Glass) */}
      <div className="apple-glass rounded-[28px] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-emerald-900 bg-emerald-50 px-3.5 py-2 rounded-2xl border border-emerald-200">
            <Users className="w-4 h-4 text-emerald-700" />
            <span>
              {tr(lang, 'Select Your Child:', 'اپنے بچے کا نام منتخب کریں:', 'اختر اسم الابن:')}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {children.map((child) => (
              <button
                key={child._id}
                type="button"
                onClick={() => setSelectedChildId(child._id)}
                className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold transition ${
                  child._id === selectedChildId
                    ? 'apple-btn-emerald text-white shadow-md'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-emerald-50'
                }`}
              >
                {isRtl && child.nameUrdu ? child.nameUrdu : child.name} ({child.rollNumber})
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => generateProgressReportPDF({ student, madrassa, logs: recentLogs })}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs sm:text-sm font-extrabold shadow-sm"
          >
            <FileText className="w-4 h-4 text-emerald-700" />
            <span>
              {tr(lang, 'Download Progress Report', 'پروگریس رپورٹ ڈاؤن لوڈ کریں', 'تحميل تقرير التقدم')}
            </span>
          </button>
          <button
            type="button"
            onClick={() => generateHifzCertificatePDF({ student, madrassa })}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl apple-btn-gold text-xs sm:text-sm font-extrabold"
          >
            <Award className="w-4 h-4" />
            <span>
              {tr(lang, 'Download Hifz Certificate', 'حفظ سرٹیفکیٹ حاصل کریں', 'تحميل شهادة الحفظ')}
            </span>
          </button>
          {onOpenChangePassword && (
            <button
              type="button"
              onClick={onOpenChangePassword}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl apple-btn-emerald text-xs sm:text-sm font-extrabold"
            >
              <KeyRound className="w-4 h-4 text-amber-300" />
              <span>
                {tr(lang, 'Change My Password', 'اپنا پاس ورڈ تبدیل کریں', 'تغيير كلمة المرور')}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Glossy Hero Banner with 3D Trophy & Circular Ring */}
      <div className="apple-emerald-gloss rounded-[36px] p-6 sm:p-8 text-white shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 flex flex-wrap sm:flex-nowrap items-center gap-5">
            <ProgressRing
              percentage={completionPct}
              size={116}
              strokeWidth={10}
              label={`${completionPct}%`}
              sublabel={`${student.completedParas?.length || 0}/30`}
              darkBg
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold bg-amber-400/20 text-amber-300 px-3 py-1 rounded-full border border-amber-300/30">
                  {student.currentTrack} • {student.className}
                </span>
                <span
                  className={`text-xs font-extrabold px-3 py-1 rounded-full ${
                    attStatusBadge === 'PRESENT'
                      ? 'bg-emerald-500 text-white'
                      : attStatusBadge === 'ABSENT'
                      ? 'bg-rose-500 text-white'
                      : 'bg-amber-400 text-slate-950'
                  }`}
                >
                  {translateAttStatus(attStatusBadge)}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold">
                {isRtl && student.nameUrdu ? student.nameUrdu : student.name}
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100">
                {tr(lang, 'Current Lesson:', 'موجودہ سبق:', 'الموضع الحالي:')}{' '}
                {tr(lang, 'Para', 'سپارہ نمبر', 'الجزء')} {student.currentPosition?.para} •{' '}
                {SURAHS.find((s) => s.number === student.currentPosition?.surah)?.arabic || ''}{' '}
                ({tr(lang, 'Ayah', 'آیت', 'آية')} {student.currentPosition?.ayah})
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-4 gap-3 items-center">
            <div className="bg-white/15 backdrop-blur-md rounded-2xl p-4 border border-white/20">
              <div className="text-xs text-emerald-100">
                {tr(lang, 'Completed Paras', 'مکمل سپارے', 'الأجزاء المكتملة')}
              </div>
              <div className="text-2xl font-extrabold text-amber-300 mt-1">
                {student.completedParas?.length || 0} <span className="text-xs text-white">/ 30</span>
              </div>
            </div>
            <div className="bg-white/15 backdrop-blur-md rounded-2xl p-4 border border-white/20">
              <div className="text-xs text-emerald-100 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-amber-300" />
                <span>{tr(lang, 'Regular Streak', 'مسلسل حاضری', 'أيام متواصلة')}</span>
              </div>
              <div className="text-2xl font-extrabold text-white mt-1">
                {student.streakDays || 0} {tr(lang, 'Days', 'دن', 'يوم')}
              </div>
            </div>
            <div className="bg-white/15 backdrop-blur-md rounded-2xl p-4 border border-white/20">
              <div className="text-xs text-emerald-100">
                {tr(lang, 'Attendance', 'حاضری کی شرح', 'نسبة الحضور')}
              </div>
              <div className="text-2xl font-extrabold text-emerald-300 mt-1">{attendanceRate}%</div>
            </div>
            <div className="bg-white/15 backdrop-blur-md rounded-2xl p-3 border border-white/20 flex flex-col items-center justify-center">
              <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#f5f5f5] border border-amber-300/60">
                <img
                  src="/assets/3d/hifz-trophy-3d.png"
                  alt="Trophy"
                  className="w-full h-full object-cover scale-110"
                />
              </div>
              <span className="text-xs font-extrabold text-amber-300 mt-1">
                {tr(lang, 'Grade:', 'گریڈ:', 'التقدير:')} {todayHifzLog?.sabq?.grade || 'A+'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2B. Child's Daily 5-Namaz Habit Tracker Card (Interactive for Parents & Students) */}
      <div className="apple-glass rounded-[32px] p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
              {tr(
                lang,
                'Today’s 5 Daily Prayers Tracker (Click to Mark Prayed)',
                'آج کی پانچ نمازوں کا ریکارڈ (نماز ادا کرنے پر کلک کر کے نشان لگائیں)',
                'سجل الصلوات الخمس اليومية للطالب (اضغط لتسجيل الأداء)'
              )}
            </h3>
          </div>
          <span className="px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-extrabold">
            {childNamazCount} / 5 {tr(lang, 'Prayers Completed', 'نمازیں ادا شدہ', 'صلوات مؤداة')}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {[
            { k: 'Fajr', ur: 'نمازِ فجر', en: 'Fajr' },
            { k: 'Dhuhr', ur: 'نمازِ ظہر', en: 'Dhuhr' },
            { k: 'Asr', ur: 'نمازِ عصر', en: 'Asr' },
            { k: 'Maghrib', ur: 'نمازِ مغرب', en: 'Maghrib' },
            { k: 'Isha', ur: 'نمازِ عشاء', en: 'Isha' },
          ].map((np) => {
            const done = Boolean(childNamaz[np.k]);
            return (
              <button
                key={np.k}
                type="button"
                onClick={() => handleToggleChildNamaz(np.k)}
                className={`p-3 rounded-2xl border text-center transition flex flex-col items-center justify-center gap-1 ${
                  done
                    ? 'apple-btn-emerald text-white shadow-md'
                    : 'bg-white hover:bg-emerald-50 border-slate-200 text-slate-700'
                }`}
              >
                <span className="text-xs sm:text-sm font-extrabold">
                  {lang === 'ur' ? np.ur : np.en}
                </span>
                <span className="text-[11px] font-bold opacity-90">
                  {done
                    ? tr(lang, 'Prayed', 'ادا کی', 'تم الأداء')
                    : tr(lang, 'Tap to Mark', 'نشان لگائیں', 'سجّل الأداء')}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2C. Live Parent News & Alerts Center (Ustad Reports, Attendance, Fee & Announcements) */}
      <div className="apple-glass rounded-[32px] p-5 sm:p-6 border-2 border-emerald-300/80 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl apple-btn-emerald text-white flex items-center justify-center">
              <Bell className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                {tr(
                  lang,
                  'Complete Parent Information & Live Madrassa Alerts Feed',
                  'والدین کے لیے مکمل خبرنامہ: حاضری، سبق، نماز، فیس اور استاد کی رپورٹس',
                  'مركز إشعارات وتقارير ولي الأمر الشامل'
                )}
              </h3>
              <p className="text-xs text-slate-600">
                {tr(
                  lang,
                  'Every update about your child’s attendance, Sabq, Sabqi, Manzil, Namaz, and Madrassa announcements in one place.',
                  'بچے کی حاضری، روزانہ سبق، سبقی، منزل، پانچ نمازوں اور مدرسہ کے اعلانات کی ہر خبر یہاں فوری اپڈیٹ ہوتی ہے۔',
                  'جميع تحديثات حضور الطالب والسبق والصلوات وإعلانات المدرسة في مكان واحد.'
                )}
              </p>
            </div>
          </div>
          <span className="px-3.5 py-1 rounded-full bg-amber-100 text-amber-950 text-xs font-extrabold">
            {tr(lang, 'Total Logs:', 'کل تعلیمی ریکارڈز:', 'إجمالي السجلات:')} {recentLogs.length}
          </span>
        </div>

        {/* 4 Summary Status Cards for Parents */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 space-y-1">
            <div className="text-xs font-extrabold text-emerald-800">
              {tr(lang, 'Today Attendance Status', 'آج کی حاضری کی صورتحال', 'حالة الحضور اليوم')}
            </div>
            <div className="text-base font-extrabold text-slate-900">
              {translateAttStatus(attStatusBadge)}
            </div>
            <div className="text-[11px] font-bold text-slate-600">
              {tr(lang, 'Monthly Rate:', 'ماہانہ اوسط:', 'المعدل الشهري:')} {attendanceRate}%
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-1">
            <div className="text-xs font-extrabold text-amber-900">
              {tr(lang, 'Latest Sabq Evaluation', 'آج کے سبق کی کیفیت', 'تقييم السبق اليوم')}
            </div>
            <div className="text-base font-extrabold text-slate-900">
              {todayHifzLog
                ? `${tr(lang, 'Grade', 'گریڈ', 'التقدير')}: ${todayHifzLog.sabq?.grade || 'A'}`
                : tr(lang, 'Awaiting Today’s Sabq', 'آج کا سبق ابھی درج نہیں ہوا', 'بانتظار التسميع')}
            </div>
            <div className="text-[11px] font-bold text-slate-600">
              {todayHifzLog
                ? `${tr(lang, 'Para', 'سپارہ', 'الجزء')} ${todayHifzLog.sabq?.para} (${todayHifzLog.sabq?.ayahStart}–${todayHifzLog.sabq?.ayahEnd})`
                : `${tr(lang, 'Current Para:', 'موجودہ سپارہ:', 'الجزء الحالي:')} ${student.currentPosition?.para}`}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 space-y-1">
            <div className="text-xs font-extrabold text-emerald-800">
              {tr(lang, 'Daily 5-Namaz Report', 'آج کی پانچ نمازوں کی خبر', 'تقرير الصلوات الخمس')}
            </div>
            <div className="text-base font-extrabold text-slate-900">
              {childNamazCount} / 5 {tr(lang, 'Prayed', 'نمازیں ادا شدہ', 'صلوات')}
            </div>
            <div className="text-[11px] font-bold text-slate-600">
              {childNamazCount === 5
                ? tr(lang, 'MashaAllah! All 5 completed', 'ماشاءاللہ! آج پانچوں نمازیں مکمل', 'ما شاء الله! اكتملت الصلوات')
                : tr(lang, 'Mark remaining prayers above', 'باقی نمازیں اوپر کلک کر کے درج کریں', 'سجل الصلوات المتبقية أعلاه')}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="text-xs font-extrabold text-slate-700">
              {tr(lang, 'Fee Voucher Status', 'ماہانہ فیس کی صورتحال', 'حالة الرسوم الشهرية')}
            </div>
            <div className="text-base font-extrabold text-slate-900">
              {fees[0]
                ? fees[0].status === 'PAID'
                  ? tr(lang, 'Paid & Cleared', 'فیس ادا شدہ ہے', 'مدفوع بالكامل')
                  : `${fees[0].status} (PKR ${fees[0].amount})`
                : tr(lang, 'No Pending Dues', 'کوئی بقایا فیس نہیں', 'لا توجد مستحقات')}
            </div>
            <div className="text-[11px] font-bold text-slate-500">
              {madrassa?.name || 'Dar-ul-Huda'}
            </div>
          </div>
        </div>

        {/* Recent WhatsApp/SMS Reports Sent by Ustad & Madrassa Announcements */}
        {(notifications.length > 0 || announcements.length > 0 || recentLogs.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
            {/* Column 1: Recent Daily Lesson History Table */}
            <div className="bg-white/90 rounded-2xl p-4 border border-slate-200/80 space-y-2.5">
              <div className="text-xs font-extrabold text-emerald-950 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>
                  {tr(
                    lang,
                    'Recent Daily Sabq, Sabqi & Manzil Log History',
                    'حالیہ دنوں کا مکمل تعلیمی ریکارڈ (سبق، سبقی، منزل اور استاد کی رائے)',
                    'سجل التسميع اليومي الأخير'
                  )}
                </span>
              </div>
              {recentLogs.length === 0 ? (
                <p className="text-xs text-slate-500">
                  {tr(
                    lang,
                    'No Hifz logs recorded yet.',
                    'ابھی تک استاد نے کوئی سبق ریکارڈ درج نہیں کیا۔',
                    'لا توجد سجلات حتى الآن.'
                  )}
                </p>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {recentLogs.slice(0, 7).map((lg) => (
                    <div
                      key={lg._id}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between font-extrabold text-emerald-950">
                        <span>{lg.dateKey}</span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900">
                          {tr(lang, 'Grade:', 'گریڈ:', 'التقدير:')} {lg.sabq?.grade || 'A'}
                        </span>
                      </div>
                      <div className="font-bold text-slate-700">
                        {tr(lang, 'Sabq:', 'نیا سبق:', 'السبق:')} {tr(lang, 'Para', 'سپارہ', 'الجزء')}{' '}
                        {lg.sabq?.para} ({tr(lang, 'Ayah', 'آیت', 'آية')} {lg.sabq?.ayahStart}–
                        {lg.sabq?.ayahEnd}) • {tr(lang, 'Manzil Para:', 'منزل سپارہ:', 'المنزل:')}{' '}
                        {lg.manzil?.para}
                      </div>
                      {(lg.teacherRemarksUrdu || lg.teacherRemarks) && (
                        <div className="text-slate-600">
                          <strong>{tr(lang, 'Ustad:', 'استاد کی رائے:', 'المعلم:')} </strong>
                          {lang === 'en'
                            ? lg.teacherRemarks
                            : lg.teacherRemarksUrdu || lg.teacherRemarks}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Column 2: Direct WhatsApp / SMS Reports & Madrassa Alerts */}
            <div className="bg-white/90 rounded-2xl p-4 border border-slate-200/80 space-y-2.5">
              <div className="text-xs font-extrabold text-emerald-950 flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-emerald-700" />
                <span>
                  {tr(
                    lang,
                    'Ustad WhatsApp/SMS Alerts & Madrassa Announcements',
                    'استاد اور مدرسہ کی طرف سے بھیجے گئے پیغامات اور اعلانات',
                    'رسائل المعلم وإعلانات المدرسة'
                  )}
                </span>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {notifications.map((n) => (
                  <div
                    key={n._id}
                    className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between font-extrabold text-emerald-900">
                      <span>{n.notificationType}</span>
                      <span className="text-[11px] text-slate-500">
                        {String(n.sentAt || '').slice(0, 10)}
                      </span>
                    </div>
                    <p className="text-slate-800 font-semibold whitespace-pre-line">
                      {lang === 'en' ? n.messageBodyEn || n.smsBody : n.messageBodyUr || n.smsBody}
                    </p>
                  </div>
                ))}
                {announcements.map((a) => (
                  <div
                    key={a._id}
                    className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs space-y-1"
                  >
                    <div className="font-extrabold text-amber-950">{a.title}</div>
                    <p className="text-slate-700 font-semibold">{a.message}</p>
                  </div>
                ))}
                {notifications.length === 0 && announcements.length === 0 && (
                  <p className="text-xs text-slate-500">
                    {tr(
                      lang,
                      'All Ustad reports and Madrassa alerts sent to your phone will appear here.',
                      'استاد یا مدرسہ کی طرف سے بھیجی جانے والی ہر رپورٹ اور اطلاع یہاں نظر آئے گی۔',
                      'ستظهر هنا جميع التقارير والإشعارات المرسلة.'
                    )}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. Today's 3 Lesson Cards (Sabq, Sabqi, Manzil) */}
      {todayHifzLog && (
        <div className="space-y-4">
          <h3 className="text-lg sm:text-xl font-extrabold text-emerald-950 px-1">
            {tr(
              lang,
              'Today’s Quran Lesson Report (Sabq, Sabqi & Manzil)',
              'آج کی تعلیمی رپورٹ (سبق، سبقی اور منزل)',
              'تقرير التسميع اليومي (السبق، السبقي والمنزل)'
            )}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Card 1: Sabq */}
            <div
              onClick={() =>
                onOpenQuranAt &&
                onOpenQuranAt({
                  surahNumber: todayHifzLog.sabq.surahStart,
                  startAyah: todayHifzLog.sabq.ayahStart,
                  endAyah: todayHifzLog.sabq.ayahEnd,
                })
              }
              className="apple-glass-Interactive rounded-[28px] p-5 border-t-4 border-t-emerald-700 cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-emerald-900 bg-emerald-100 px-3 py-1 rounded-xl flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4" />
                    <span>{tr(lang, '1. Sabq (New Lesson)', '1۔ آج کا نیا سبق', '١. السبق (الحفظ الجديد)')}</span>
                  </span>
                  <span className="px-3 py-1 rounded-xl bg-emerald-800 text-amber-300 text-xs font-extrabold">
                    {todayHifzLog.sabq.grade}
                  </span>
                </div>

                <h4 className="text-lg font-extrabold text-slate-900 mt-3 flex items-center justify-between">
                  <span>{lang === 'en' ? `Surah ${sabqSurah?.name}` : sabqSurah?.arabic}</span>
                  <span className="font-arabic text-2xl text-emerald-800">{sabqSurah?.arabic}</span>
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 font-semibold">
                  {tr(lang, 'Para', 'سپارہ', 'الجزء')} {todayHifzLog.sabq.para} •{' '}
                  {tr(lang, 'Ayah', 'آیت نمبر', 'الآيات')} {todayHifzLog.sabq.ayahStart} –{' '}
                  {todayHifzLog.sabq.ayahEnd}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs">
                <span className="text-slate-600 font-bold">
                  {tr(lang, 'Mistakes:', 'غلطیاں:', 'الأخطاء:')}{' '}
                  {(todayHifzLog.sabq.mistakes?.atkan || 0) +
                    (todayHifzLog.sabq.mistakes?.tajweed || 0) +
                    (todayHifzLog.sabq.mistakes?.harakat || 0)}
                </span>
                <span className="text-emerald-800 font-extrabold inline-flex items-center gap-1">
                  <Volume2 className="w-4 h-4" />
                  <span>{tr(lang, 'Listen & Practice', 'تلاوت سنیں اور مشق کریں', 'استمع وتدرب')}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>

            {/* Card 2: Sabqi */}
            <div className="apple-glass rounded-[28px] p-5 border-t-4 border-t-amber-500 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-amber-950 bg-amber-100 px-3 py-1 rounded-xl flex items-center gap-1.5">
                    <RotateCcw className="w-4 h-4" />
                    <span>{tr(lang, '2. Sabqi (Recent Revision)', '2۔ سبقی (حالیہ دہرائی)', '٢. السبقي (المراجعة القريبة)')}</span>
                  </span>
                  <span className="px-3 py-1 rounded-xl bg-amber-500 text-white text-xs font-extrabold">
                    {todayHifzLog.sabqi.grade}
                  </span>
                </div>
                <h4 className="text-lg font-extrabold text-slate-900 mt-3">
                  {lang === 'en'
                    ? `Surah ${sabqiSurah?.name || sabqSurah?.name}`
                    : sabqiSurah?.arabic || sabqSurah?.arabic}
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 font-semibold">
                  {tr(lang, 'Ayah', 'آیت نمبر', 'الآيات')} {todayHifzLog.sabqi.ayahStart} –{' '}
                  {todayHifzLog.sabqi.ayahEnd}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-200/80 text-xs font-bold text-slate-600">
                {tr(lang, 'Mistakes:', 'غلطیاں:', 'الأخطاء:')}{' '}
                {todayHifzLog.sabqi.mistakes?.atkan || 0}
              </div>
            </div>

            {/* Card 3: Manzil */}
            <div className="apple-glass rounded-[28px] p-5 border-t-4 border-t-emerald-900 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-emerald-950 bg-emerald-100 px-3 py-1 rounded-xl flex items-center gap-1.5">
                    <Layers className="w-4 h-4" />
                    <span>{tr(lang, '3. Manzil (Old Para)', '3۔ منزل (پرانوں سپاروں کی دہرائی)', '٣. المنزل (مراجعة الأجزاء)')}</span>
                  </span>
                  <span className="px-3 py-1 rounded-xl bg-emerald-900 text-amber-300 text-xs font-extrabold">
                    {todayHifzLog.manzil.grade}
                  </span>
                </div>
                <h4 className="text-lg font-extrabold text-slate-900 mt-3">
                  {tr(lang, 'Para / Juz', 'سپارہ نمبر', 'الجزء')} {todayHifzLog.manzil.para} (
                  {JUZ_NAMES.find((j) => j.number === todayHifzLog.manzil.para)?.arabic})
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 font-semibold">
                  {tr(lang, 'Portion:', 'حصہ:', 'المقدار:')} {todayHifzLog.manzil.portion}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-200/80 text-xs font-bold text-slate-600">
                {tr(lang, 'Mistakes:', 'غلطیاں:', 'الأخطاء:')}{' '}
                {todayHifzLog.manzil.mistakes?.atkan || 0}
              </div>
            </div>
          </div>

          {/* Ustad Remarks + Voice Note Audio Player */}
          <div className="apple-glass rounded-[28px] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-emerald-200">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl overflow-hidden bg-[#f5f5f5] border border-emerald-200 shrink-0">
                <img
                  src="/assets/3d/teacher-student-3d.png"
                  alt="Ustad"
                  className="w-full h-full object-cover scale-110"
                />
              </div>
              <div className="space-y-1">
                <span className="text-xs font-extrabold text-emerald-800">
                  {tr(
                    lang,
                    'Ustad’s Daily Message for Parents:',
                    'استادِ محترم کی طرف سے والدین کے لیے پیغام:',
                    'ملاحظة المعلم اليومية لولي الأمر:'
                  )}
                </span>
                <p className="text-sm sm:text-base font-bold text-slate-900">
                  {lang === 'en'
                    ? todayHifzLog.teacherRemarks
                    : todayHifzLog.teacherRemarksUrdu || todayHifzLog.teacherRemarks}
                </p>
              </div>
            </div>

            {todayHifzLog.voiceNoteUrl && (
              <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-200 shrink-0">
                <div className="text-xs font-extrabold text-emerald-900 mb-1 flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4" />
                  <span>
                    {tr(
                      lang,
                      'Listen to Ustad’s Voice Note:',
                      'استاد کا آڈیو پیغام سنیں:',
                      'استمع للتسجيل الصوتي للمعلم:'
                    )}
                  </span>
                </div>
                <audio controls src={todayHifzLog.voiceNoteUrl} className="h-9 w-64" />
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. 30-Para Visual Grid + Monthly Attendance Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 apple-glass rounded-[32px] p-5 sm:p-6 space-y-4">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
            {tr(
              lang,
              '30-Para (Juz) Memorization Map',
              '30 سپاروں کا مکمل حفظ چارٹ',
              'خريطة حفظ الأجزاء الثلاثين'
            )}
          </h3>
          <Juz30Grid
            lang={lang}
            completedParas={student.completedParas || []}
            currentPara={student.currentPosition?.para}
          />
        </div>

        <div className="lg:col-span-5 apple-glass rounded-[32px] p-5 sm:p-6 space-y-4">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-emerald-700" />
            <span>
              {tr(
                lang,
                'Monthly Attendance Calendar',
                'ماہانہ حاضری کیلنڈر',
                'جدول الحضور الشهري'
              )}
            </span>
          </h3>
          <div className="grid grid-cols-7 gap-1.5">
            {calendarDays.map((d) => {
              let cls = 'bg-slate-50 text-slate-400 border-slate-100';
              if (d.status === 'PRESENT')
                cls = 'bg-emerald-100 text-emerald-900 border-emerald-300 font-extrabold';
              else if (d.status === 'ABSENT')
                cls = 'bg-rose-600 text-white border-rose-700 font-extrabold';
              else if (d.status === 'LATE')
                cls = 'bg-amber-100 text-amber-900 border-amber-300 font-extrabold';
              else if (d.status === 'JUMUAH')
                cls = 'bg-emerald-50/50 text-emerald-700 border-emerald-100';
              return (
                <div
                  key={d.day}
                  className={`h-10 rounded-xl border flex flex-col items-center justify-center text-xs ${cls}`}
                >
                  <span>{d.day}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 5. Bottom Row: Accuracy Chart & Monthly Fee Receipts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 apple-glass rounded-[32px] p-5 sm:p-6">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mb-3">
            {tr(
              lang,
              'Daily Recitation Accuracy Chart',
              'روزانہ سبق میں بہتری کا گراف',
              'مخطط دقة التسميع اليومي'
            )}
          </h3>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mistakeChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="Mistakes"
                  stroke="#059669"
                  fill="#a7f3d0"
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 apple-glass rounded-[32px] p-5 sm:p-6 space-y-3">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Receipt className="w-5 h-5 text-emerald-700" />
            <span>
              {tr(
                lang,
                'Monthly Fee Vouchers & Receipts',
                'ماہانہ فیس اور رسیدیں',
                'إيصالات الرسوم الشهرية'
              )}
            </span>
          </h3>
          <div className="space-y-2.5">
            {fees.length === 0 ? (
              <p className="text-xs sm:text-sm text-slate-500">
                {tr(
                  lang,
                  'No fee vouchers issued yet.',
                  'ابھی کوئی فیس واؤچر جاری نہیں ہوا۔',
                  'لا توجد فواتير رسوم حتى الآن.'
                )}
              </p>
            ) : (
              fees.map((inv) => (
                <div
                  key={inv._id}
                  className="p-3.5 rounded-2xl bg-white border border-slate-200 flex items-center justify-between text-xs sm:text-sm"
                >
                  <div>
                    <div className="font-extrabold text-slate-900">
                      {inv.month} • {inv.receiptNumber}
                    </div>
                    <div className="text-slate-600">
                      PKR {inv.amount.toLocaleString()} ({tr(lang, 'Paid:', 'جمع شدہ:', 'المدفوع:')}{' '}
                      PKR {inv.paidAmount.toLocaleString()})
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full font-extrabold text-xs ${
                        inv.status === 'PAID'
                          ? 'bg-emerald-100 text-emerald-800'
                          : inv.status === 'PARTIAL'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {inv.status === 'PAID'
                        ? tr(lang, 'PAID', 'ادا شدہ', 'مدفوع')
                        : inv.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => generateFeeReceiptPDF({ invoice: inv, student, madrassa })}
                      className="px-3 py-1.5 rounded-xl apple-btn-emerald text-xs font-extrabold"
                    >
                      {tr(lang, 'Receipt PDF', 'رسید ڈاؤن لوڈ', 'تحميل الإيصال')}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
