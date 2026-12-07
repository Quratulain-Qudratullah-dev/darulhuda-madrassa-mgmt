import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  RotateCcw,
  Layers,
  UserCheck,
  CheckCircle2,
  Clock,
  Plus,
  Minus,
  Send,
  Sparkles,
  X,
  Check,
  KeyRound,
} from 'lucide-react';
import api from '../../services/api';
import { SURAHS, JUZ_NAMES } from '../../data/quranMetadata';
import { tr } from '../../utils/i18n';
import AudioRecorder from '../../components/common/AudioRecorder';

export default function TeacherDashboard({ lang = 'ur', onOpenChangePassword }) {
  const isRtl = lang !== 'en';
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [students, setStudents] = useState([]);
  const [todayKey, setTodayKey] = useState('');
  const [viewMode, setViewMode] = useState('roster'); // 'roster' | 'attendance'
  const [toast, setToast] = useState('');

  // Daily Evaluation Modal State
  const [evalStudent, setEvalStudent] = useState(null);
  const [evalTab, setEvalTab] = useState('sabq'); // 'sabq' | 'sabqi' | 'manzil'
  const [lessonMode, setLessonMode] = useState('HIFZ');
  const [sabqForm, setSabqForm] = useState({
    para: 1,
    surahStart: 1,
    ayahStart: 1,
    surahEnd: 1,
    ayahEnd: 7,
    linesCount: 15,
    mistakes: { atkan: 0, tajweed: 0, harakat: 0 },
    status: 'PASS',
    grade: 'A+',
  });
  const [sabqiForm, setSabqiForm] = useState({
    para: 1,
    surah: 1,
    ayahStart: 1,
    ayahEnd: 20,
    daysWindow: 7,
    mistakes: { atkan: 0, tajweed: 0, harakat: 0 },
    status: 'PASS',
    grade: 'A',
  });
  const [manzilForm, setManzilForm] = useState({
    para: 1,
    portion: 'FULL',
    mistakes: { atkan: 0, tajweed: 0, harakat: 0 },
    status: 'PASS',
    grade: 'A',
  });
  const [remarksEn, setRemarksEn] = useState('');
  const [remarksUr, setRemarksUr] = useState('');
  const [voiceNoteUrl, setVoiceNoteUrl] = useState('');
  const [markParaCompleted, setMarkParaCompleted] = useState('');
  const [sendWhatsapp, setSendWhatsapp] = useState(true);
  const [sendSms, setSendSms] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadClasses = async () => {
    const res = await api.get('/teacher/my-classes');
    setClasses(res.data.classes);
    if (res.data.classes[0] && !selectedClassId) {
      setSelectedClassId(res.data.classes[0]._id);
    }
  };

  const loadClassStudents = async (clsId) => {
    if (!clsId) return;
    const res = await api.get(`/teacher/classes/${clsId}/students-today`);
    setStudents(res.data.students);
    setTodayKey(res.data.todayKey);
  };

  useEffect(() => {
    loadClasses();
  }, []);

  useEffect(() => {
    if (selectedClassId) loadClassStudents(selectedClassId);
  }, [selectedClassId]);

  const openEvaluationModal = (stu) => {
    setEvalStudent(stu);
    setEvalTab('sabq');
    setMarkParaCompleted('');

    if (stu.todayHifzLog) {
      const log = stu.todayHifzLog;
      setLessonMode(log.mode || 'HIFZ');
      setSabqForm(log.sabq);
      setSabqiForm(log.sabqi);
      setManzilForm(log.manzil);
      setRemarksEn(log.teacherRemarks || '');
      setRemarksUr(log.teacherRemarksUrdu || '');
      setVoiceNoteUrl(log.voiceNoteUrl || '');
    } else {
      const next = stu.suggestedNextSabq;
      setLessonMode(next?.mode || stu.currentTrack || 'HIFZ');
      setSabqForm({
        para: next?.para || stu.currentPosition?.para || 1,
        surahStart: next?.surahStart || 1,
        ayahStart: next?.ayahStart || 1,
        surahEnd: next?.surahEnd || next?.surahStart || 1,
        ayahEnd: next?.ayahEnd || 15,
        linesCount: 15,
        mistakes: { atkan: 0, tajweed: 0, harakat: 0 },
        status: 'PASS',
        grade: 'A+',
      });
      setSabqiForm({
        para: next?.para || 1,
        surah: next?.surahStart || 1,
        ayahStart: Math.max(1, (next?.ayahStart || 1) - 20),
        ayahEnd: Math.max(1, (next?.ayahStart || 2) - 1),
        daysWindow: 7,
        mistakes: { atkan: 0, tajweed: 0, harakat: 0 },
        status: 'PASS',
        grade: 'A',
      });
      setManzilForm({
        para: Math.max(1, stu.completedParas?.[0] || 1),
        portion: 'FULL',
        mistakes: { atkan: 0, tajweed: 0, harakat: 0 },
        status: 'PASS',
        grade: 'A',
      });
      setRemarksEn('MashaAllah! Consistent recitation today.');
      setRemarksUr('ماشاءاللہ! آج کا سبق بہت عمدہ سنایا۔');
      setVoiceNoteUrl('');
    }
  };

  const adjustMistake = (setter, key, delta) => {
    setter((prev) => ({
      ...prev,
      mistakes: {
        ...prev.mistakes,
        [key]: Math.max(0, (prev.mistakes?.[key] || 0) + delta),
      },
    }));
  };

  const handleSaveEvaluation = async (e) => {
    e.preventDefault();
    if (!evalStudent) return;
    setSubmitting(true);
    try {
      await api.post('/teacher/hifz-log', {
        studentId: evalStudent._id,
        dateKey: todayKey,
        mode: lessonMode,
        sabq: sabqForm,
        sabqi: sabqiForm,
        manzil: manzilForm,
        teacherRemarks: remarksEn,
        teacherRemarksUrdu: remarksUr,
        voiceNoteUrl,
        markParaCompleted: markParaCompleted ? Number(markParaCompleted) : null,
        sendWhatsapp,
        sendSms,
      });
      setToast(
        tr(
          lang,
          `Saved Hifz log for ${evalStudent.name} & sent Parent Alert!`,
          `ماشاءاللہ! ${evalStudent.nameUrdu || evalStudent.name} کا آج کا سبق محفوظ ہو گیا اور والدین کو پیغام بھیج دیا گیا!`,
          `تم حفظ تسميع الطالب ${evalStudent.name} وإرسال التقرير لولي الأمر!`
        )
      );
      setTimeout(() => setToast(''), 4000);
      setEvalStudent(null);
      await Promise.all([loadClassStudents(selectedClassId), loadClasses()]);
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkAttendance = async (records) => {
    await api.post('/teacher/attendance/bulk', {
      classId: selectedClassId,
      dateKey: todayKey,
      records,
      notifyAbsent: true,
    });
    setToast(
      tr(
        lang,
        'Attendance saved & parents notified!',
        'حاضری محفوظ ہو گئی اور غیر حاضر طلباء کے والدین کو اطلاع بھیج دی گئی!',
        'تم حفظ الحضور وإشعار أولياء الأمور!'
      )
    );
    setTimeout(() => setToast(''), 3500);
    await Promise.all([loadClassStudents(selectedClassId), loadClasses()]);
  };

  const handleToggleStudentNamaz = async (e, studentId, prayerKey) => {
    e.stopPropagation();
    const res = await api.patch(`/students/${studentId}/namaz`, {
      dateKey: todayKey,
      prayerKey,
    });
    setStudents((prev) =>
      prev.map((s) =>
        s._id === studentId ? { ...s, todayNamaz: res.data.todayNamaz } : s
      )
    );
  };

  const activeClass = classes.find((c) => c._id === selectedClassId);
  const selectedSabqSurah = SURAHS.find((s) => s.number === Number(sabqForm.surahStart)) || SURAHS[0];

  return (
    <div className="space-y-6">
      {toast && (
        <div className="apple-emerald-gloss text-white px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs sm:text-sm font-extrabold">
          <CheckCircle2 className="w-5 h-5 text-amber-300 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* 1. Glossy Welcome Banner for Ustad */}
      <div className="apple-emerald-gloss rounded-[32px] p-6 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[#f5f5f5] border-2 border-amber-300/60 shrink-0 shadow-lg">
            <img
              src="/assets/3d/teacher-student-3d.png"
              alt="Ustad 3D"
              className="w-full h-full object-cover scale-110"
            />
          </div>
          <div>
            <span className="text-xs font-extrabold text-amber-300 uppercase">
              {tr(lang, 'Quran Teacher Portal', 'استادِ محترم پورٹل', 'بوابة معلم الحلقات')}
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold mt-0.5">
              {tr(
                lang,
                'Daily Class Attendance & Sabq Evaluation',
                'کلاس کی روزانہ حاضری اور سبق، سبقی، منزل کا اندراج',
                'تسجيل الحضور اليومي وتقييم السبق والمراجعة'
              )}
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100 mt-0.5">
              {tr(
                lang,
                'Step 1: Select your Class below. Step 2: Click any Student card to record today’s Sabq.',
                'پہلا قدم: اپنی کلاس منتخب کریں۔ دوسرا قدم: کسی بھی طالب علم پر کلک کر کے آج کا سبق درج کریں۔',
                'الخطوة ١: اختر الحلقة. الخطوة ٢: اضغط على بطاقة الطالب لتسجيل التسميع اليومي.'
              )}
            </p>
          </div>
        </div>
        {onOpenChangePassword && (
          <button
            type="button"
            onClick={onOpenChangePassword}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 border border-amber-300/40 text-white text-xs sm:text-sm font-extrabold transition shrink-0"
          >
            <KeyRound className="w-4 h-4 text-amber-300" />
            <span>
              {tr(lang, 'Change My Password', 'اپنا پاس ورڈ تبدیل کریں', 'تغيير كلمة المرور')}
            </span>
          </button>
        )}
      </div>

      {/* 2. Class Cards Selector */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {classes.map((cls) => {
          const isSelected = cls._id === selectedClassId;
          return (
            <button
              key={cls._id}
              type="button"
              onClick={() => setSelectedClassId(cls._id)}
              className={`text-start rounded-[28px] p-5 transition-all ${
                isSelected
                  ? 'apple-emerald-gloss text-white shadow-xl'
                  : 'apple-glass-Interactive text-slate-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs font-extrabold px-3 py-1 rounded-full ${
                    isSelected ? 'bg-amber-400/20 text-amber-300' : 'bg-emerald-100 text-emerald-900'
                  }`}
                >
                  {cls.type} • {cls.code}
                </span>
                <span className={`text-xs font-extrabold ${isSelected ? 'text-emerald-100' : 'text-slate-600'}`}>
                  {cls.studentCount} {tr(lang, 'Students', 'طلباء', 'طالب')}
                </span>
              </div>
              <h3 className="font-extrabold text-lg mt-2.5">
                {isRtl && cls.nameUrdu ? cls.nameUrdu : cls.name}
              </h3>
              <p className={`text-xs mt-1 ${isSelected ? 'text-emerald-100' : 'text-slate-500'}`}>
                {cls.schedule}
              </p>
              <div className="mt-4 pt-3 border-t border-current/15 flex items-center justify-between text-xs font-extrabold">
                <span>
                  {tr(lang, 'Attendance:', 'حاضری:', 'الحضور:')} {cls.attendanceMarkedCount}/
                  {cls.studentCount}
                </span>
                <span>
                  {tr(lang, 'Sabq Recorded:', 'سبق درج ہوا:', 'تم التسميع:')} {cls.sabqLoggedCount}/
                  {cls.studentCount}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* 3. Mode Switcher Bar: Sabq Evaluation vs One-Tap Attendance */}
      <div className="apple-glass rounded-[28px] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-xl font-extrabold text-slate-900">
            {isRtl && activeClass?.nameUrdu ? activeClass.nameUrdu : activeClass?.name || ''}{' '}
            <span className="text-emerald-700 text-sm">({todayKey})</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            {tr(
              lang,
              'Click any student below to enter today’s Sabq, Sabqi, Manzil & send WhatsApp/SMS report.',
              'نیچے کسی بھی طالب علم کے کارڈ پر کلک کر کے آج کا سبق، سبقی اور منزل درج کریں۔',
              'اضغط على بطاقة أي طالب بالأسفل لتسجيل السبق والسبقي والمنزل.'
            )}
          </p>
        </div>

        <div className="inline-flex rounded-2xl bg-slate-200/70 p-1.5">
          <button
            type="button"
            onClick={() => setViewMode('roster')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-2 transition ${
              viewMode === 'roster' ? 'apple-btn-emerald text-white shadow-sm' : 'text-slate-700'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>{tr(lang, 'Record Daily Sabq', 'روزانہ سبق درج کریں', 'تسميع الحفظ اليومي')}</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('attendance')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-2 transition ${
              viewMode === 'attendance' ? 'apple-btn-emerald text-white shadow-sm' : 'text-slate-700'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>{tr(lang, 'Mark Class Attendance', 'کلاس حاضری لگائیں', 'تسجيل حضور الحلقة')}</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: STUDENT CARDS FOR SABQ EVALUATION */}
      {viewMode === 'roster' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {students.map((stu) => {
            const attMarked = Boolean(stu.todayAttendance);
            const sabqDone = Boolean(stu.todayHifzLog);
            const next = stu.suggestedNextSabq;
            const surahMeta = SURAHS.find((s) => s.number === next?.surahStart);

            return (
              <div
                key={stu._id}
                onClick={() => openEvaluationModal(stu)}
                className="apple-glass-Interactive rounded-[28px] p-5 cursor-pointer flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-mono font-extrabold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-lg">
                        {stu.rollNumber} • {stu.currentTrack}
                      </span>
                      <h3 className="text-lg font-extrabold text-slate-900 mt-2">
                        {isRtl && stu.nameUrdu ? stu.nameUrdu : stu.name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {tr(lang, 'Father:', 'والد کا نام:', 'اسم الأب:')} {stu.fatherName}
                      </p>
                    </div>
                    <span className="text-xs font-extrabold text-amber-900 bg-amber-100 border border-amber-300 px-3 py-1 rounded-xl">
                      {stu.completedParas?.length || 0}/30 {tr(lang, 'Paras', 'سپارے', 'جزء')}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-extrabold">
                    <div
                      className={`px-3 py-2 rounded-xl flex items-center gap-1.5 ${
                        attMarked ? 'bg-emerald-50 text-emerald-900' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {attMarked ? <Check className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                      <span>
                        {tr(lang, 'Att:', 'حاضری:', 'الحضور:')}{' '}
                        {attMarked
                          ? tr(lang, 'Marked', 'لگ گئی', 'تم')
                          : tr(lang, 'Pending', 'باقی', 'لم يسجل')}
                      </span>
                    </div>
                    <div
                      className={`px-3 py-2 rounded-xl flex items-center gap-1.5 ${
                        sabqDone
                          ? 'apple-btn-emerald text-white'
                          : 'bg-amber-50 text-amber-900 border border-amber-200'
                      }`}
                    >
                      {sabqDone ? <Check className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                      <span>
                        {tr(lang, 'Sabq:', 'سبق:', 'السبق:')}{' '}
                        {sabqDone
                          ? stu.todayHifzLog.sabq.grade
                          : tr(lang, 'Pending', 'درج کریں', 'بانتظار التسميع')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200/70 space-y-2.5">
                  {/* 1-Click Daily 5-Namaz Pills for Student */}
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-extrabold text-slate-500">
                      {tr(lang, 'Namaz:', 'نمازیں:', 'الصلوات:')}
                    </span>
                    <div className="flex items-center gap-1">
                      {[
                        { k: 'Fajr', l: tr(lang, 'F', 'فجر', 'ف') },
                        { k: 'Dhuhr', l: tr(lang, 'D', 'ظہر', 'ظ') },
                        { k: 'Asr', l: tr(lang, 'A', 'عصر', 'ع') },
                        { k: 'Maghrib', l: tr(lang, 'M', 'مغرب', 'م') },
                        { k: 'Isha', l: tr(lang, 'I', 'عشاء', 'عش') },
                      ].map((np) => {
                        const done = Boolean(stu.todayNamaz?.[np.k]);
                        return (
                          <button
                            key={np.k}
                            type="button"
                            onClick={(e) => handleToggleStudentNamaz(e, stu._id, np.k)}
                            className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold transition ${
                              done
                                ? 'bg-emerald-600 text-white shadow-sm'
                                : 'bg-slate-100 hover:bg-emerald-50 text-slate-600 border border-slate-200'
                            }`}
                          >
                            {np.l}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <div className="text-slate-700 font-bold truncate">
                      {sabqDone ? (
                        <span className="text-emerald-800">
                          {tr(lang, 'Completed Today', 'آج کا سبق درج ہو چکا', 'تم تسجيل اليوم')}
                        </span>
                      ) : (
                        <span>
                          {surahMeta?.arabic} ({next?.ayahStart}–{next?.ayahEnd})
                        </span>
                      )}
                    </div>
                    <span className="px-3 py-1 rounded-xl bg-emerald-800 text-amber-300 font-extrabold shrink-0 whitespace-nowrap">
                      {tr(lang, 'Enter Sabq', 'سبق درج کریں', 'سجل التسميع')}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* VIEW 2: ONE-TAP BULK ATTENDANCE */
        <div className="apple-glass rounded-[32px] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                {tr(
                  lang,
                  'One-Tap Class Attendance Register',
                  'ایک کلک سے پوری کلاس کی حاضری لگائیں',
                  'سجل حضور الحلقة بضغطة واحدة'
                )}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                {tr(
                  lang,
                  'Marking Absent or Late automatically sends a WhatsApp & SMS alert to parents.',
                  'غیر حاضر یا تاخیر لکھنے پر والدین کو خودکار واٹس ایپ اور ایس ایم ایس چلا جائے گا۔',
                  'عند تسجيل غائب أو متأخر يتم إرسال تنبيه فوري لولي الأمر.'
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                handleMarkAttendance(
                  students.map((s) => ({ studentId: s._id, status: 'PRESENT' }))
                )
              }
              className="px-5 py-2.5 rounded-2xl apple-btn-emerald text-xs sm:text-sm font-extrabold"
            >
              {tr(lang, 'Mark All Present', 'سب کو حاضر لگائیں', 'تحضير الجميع')}
            </button>
          </div>

          <div className="divide-y divide-slate-200/70">
            {students.map((stu) => {
              const cur = stu.todayAttendance?.status || 'NOT_MARKED';
              return (
                <div
                  key={stu._id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-extrabold text-base text-slate-900">
                      {isRtl && stu.nameUrdu ? stu.nameUrdu : stu.name}{' '}
                      <span className="text-xs font-mono text-slate-500">({stu.rollNumber})</span>
                    </div>
                    <div className="text-xs text-slate-500">
                      {tr(lang, 'Father:', 'والد:', 'الأب:')} {stu.fatherName}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {[
                      {
                        s: 'PRESENT',
                        label: tr(lang, 'Present', 'حاضر', 'حاضر'),
                        cls: 'bg-emerald-700 text-white',
                      },
                      {
                        s: 'LATE',
                        label: tr(lang, 'Late', 'تاخیر', 'متأخر'),
                        cls: 'bg-amber-500 text-white',
                      },
                      {
                        s: 'LEAVE',
                        label: tr(lang, 'Leave', 'رخصت', 'إجازة'),
                        cls: 'bg-sky-600 text-white',
                      },
                      {
                        s: 'ABSENT',
                        label: tr(lang, 'Absent', 'غیر حاضر', 'غائب'),
                        cls: 'bg-rose-600 text-white',
                      },
                    ].map((btn) => (
                      <button
                        key={btn.s}
                        type="button"
                        onClick={() =>
                          handleMarkAttendance([{ studentId: stu._id, status: btn.s }])
                        }
                        className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                          cur === btn.s
                            ? btn.cls
                            : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* DAILY EVALUATION MODAL (Apple Glass) */}
      {evalStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveEvaluation}
            className="apple-glass rounded-[36px] max-w-3xl w-full p-5 sm:p-7 shadow-2xl space-y-5 my-auto max-h-[94vh] overflow-y-auto"
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-200/80 pb-4">
              <div>
                <span className="text-xs font-mono font-extrabold bg-emerald-100 text-emerald-900 px-3 py-1 rounded-full">
                  {evalStudent.rollNumber}
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1.5">
                  {tr(lang, 'Daily Sabq Evaluation:', 'روزانہ سبق کا اندراج:', 'تقييم التسميع اليومي:')}{' '}
                  {isRtl && evalStudent.nameUrdu ? evalStudent.nameUrdu : evalStudent.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEvalStudent(null)}
                className="p-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 3 Section Tabs: Sabq, Sabqi, Manzil */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-2xl bg-slate-200/70 p-1.5">
                {[
                  {
                    id: 'sabq',
                    label: tr(lang, '1. Sabq (New Lesson)', '1۔ آج کا نیا سبق', '١. السبق (الجديد)'),
                    icon: BookOpen,
                  },
                  {
                    id: 'sabqi',
                    label: tr(lang, '2. Sabqi (Recent Rev)', '2۔ سبقی (حالیہ دہرائی)', '٢. السبقي'),
                    icon: RotateCcw,
                  },
                  {
                    id: 'manzil',
                    label: tr(lang, '3. Manzil (Old Para)', '3۔ منزل (پرانا سپارہ)', '٣. المنزل'),
                    icon: Layers,
                  },
                ].map((tabItem) => {
                  const Icon = tabItem.icon;
                  return (
                    <button
                      key={tabItem.id}
                      type="button"
                      onClick={() => setEvalTab(tabItem.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-1.5 transition ${
                        evalTab === tabItem.id
                          ? 'apple-btn-emerald text-white shadow-sm'
                          : 'text-slate-700'
                      }`}
                    >
                      <Icon className="w-4 h-4" /> {tabItem.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SECTION 1: SABQ */}
            {evalTab === 'sabq' && (
              <div className="space-y-4 bg-white/80 p-5 rounded-3xl border border-slate-200">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs sm:text-sm">
                  <div>
                    <label className="font-extrabold text-slate-700 block mb-1">
                      {tr(lang, 'Para / Juz (1–30)', 'سپارہ نمبر (1 تا 30)', 'الجزء (١–٣٠)')}
                    </label>
                    <select
                      value={sabqForm.para}
                      onChange={(e) => setSabqForm({ ...sabqForm, para: Number(e.target.value) })}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-bold"
                    >
                      {JUZ_NAMES.map((j) => (
                        <option key={j.number} value={j.number}>
                          {tr(lang, 'Para', 'سپارہ', 'الجزء')} {j.number} ({j.arabic})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="font-extrabold text-slate-700 block mb-1">
                      {tr(lang, 'Select Surah (1–114)', 'سورۃ منتخب کریں (1 تا 114)', 'اختر السورة (١–١١٤)')}
                    </label>
                    <select
                      value={sabqForm.surahStart}
                      onChange={(e) =>
                        setSabqForm({
                          ...sabqForm,
                          surahStart: Number(e.target.value),
                          surahEnd: Number(e.target.value),
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-bold"
                    >
                      {SURAHS.map((s) => (
                        <option key={s.number} value={s.number}>
                          {s.number}. {s.arabic} ({s.name}) — {s.ayahs}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-extrabold text-slate-700 block mb-1">
                      {tr(lang, 'Total Lines', 'کل سطریں (لائنیں)', 'عدد الأسطر')}
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={sabqForm.linesCount}
                      onChange={(e) =>
                        setSabqForm({ ...sabqForm, linesCount: Number(e.target.value) })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs sm:text-sm">
                  <div>
                    <label className="font-extrabold text-slate-700 block mb-1">
                      {tr(lang, 'From Ayah #', 'شروع کی آیت نمبر', 'من الآية رقم')}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={selectedSabqSurah.ayahs}
                      value={sabqForm.ayahStart}
                      onChange={(e) =>
                        setSabqForm({ ...sabqForm, ayahStart: Number(e.target.value) })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-extrabold"
                    />
                  </div>
                  <div>
                    <label className="font-extrabold text-slate-700 block mb-1">
                      {tr(lang, 'To Ayah #', 'آخری آیت نمبر', 'إلى الآية رقم')}
                    </label>
                    <input
                      type="number"
                      min={sabqForm.ayahStart}
                      max={selectedSabqSurah.ayahs}
                      value={sabqForm.ayahEnd}
                      onChange={(e) =>
                        setSabqForm({ ...sabqForm, ayahEnd: Number(e.target.value) })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-extrabold"
                    />
                  </div>
                </div>

                {/* Mistake Counters */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    {
                      key: 'atkan',
                      label: tr(lang, 'Atkan (Memory Slip)', 'اٹکنا / بھولنا', 'تردد في الحفظ'),
                      color: 'text-rose-700',
                    },
                    {
                      key: 'tajweed',
                      label: tr(lang, 'Tajweed Mistake', 'تجوید و مخارج کی غلطی', 'خطأ تجويد'),
                      color: 'text-amber-700',
                    },
                    {
                      key: 'harakat',
                      label: tr(lang, 'Harakat Mistake', 'زبر زیر پیش کی غلطی', 'خطأ حركات'),
                      color: 'text-orange-700',
                    },
                  ].map((m) => (
                    <div
                      key={m.key}
                      className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 flex items-center justify-between"
                    >
                      <div className="text-xs sm:text-sm font-extrabold text-slate-800">
                        {m.label}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => adjustMistake(setSabqForm, m.key, -1)}
                          className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className={`w-6 text-center font-extrabold text-base ${m.color}`}>
                          {sabqForm.mistakes?.[m.key] || 0}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustMistake(setSabqForm, m.key, 1)}
                          className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-900 flex items-center justify-center"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Grade & Pass/Repeat */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-2">
                    {[
                      { id: 'PASS', label: tr(lang, 'PASS', 'کامیاب (پاس)', 'ناجح') },
                      { id: 'REPEAT', label: tr(lang, 'REPEAT', 'دوبارہ یاد کرے', 'إعادة') },
                    ].map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() =>
                          setSabqForm({
                            ...sabqForm,
                            status: st.id,
                            grade: st.id === 'REPEAT' ? 'Repeat' : 'A+',
                          })
                        }
                        className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold border ${
                          sabqForm.status === st.id
                            ? st.id === 'PASS'
                              ? 'bg-emerald-700 text-white border-emerald-700'
                              : 'bg-rose-600 text-white border-rose-600'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {['A+', 'A', 'B', 'C', 'Repeat'].map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() =>
                          setSabqForm({
                            ...sabqForm,
                            grade: g,
                            status: g === 'Repeat' ? 'REPEAT' : 'PASS',
                          })
                        }
                        className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border ${
                          sabqForm.grade === g
                            ? 'bg-amber-500 text-white border-amber-500'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 2: SABQI */}
            {evalTab === 'sabqi' && (
              <div className="space-y-4 bg-amber-50/60 p-5 rounded-3xl border border-amber-200 text-xs sm:text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-extrabold text-slate-700 block mb-1">
                      {tr(lang, 'Surah', 'سورۃ منتخب کریں', 'السورة')}
                    </label>
                    <select
                      value={sabqiForm.surah}
                      onChange={(e) => setSabqiForm({ ...sabqiForm, surah: Number(e.target.value) })}
                      className="w-full rounded-xl border bg-white px-3 py-2.5 font-bold"
                    >
                      {SURAHS.map((s) => (
                        <option key={s.number} value={s.number}>
                          {s.number}. {s.arabic} ({s.name})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-extrabold text-slate-700 block mb-1">
                      {tr(lang, 'Start Ayah', 'شروع کی آیت', 'من الآية')}
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={sabqiForm.ayahStart}
                      onChange={(e) =>
                        setSabqiForm({ ...sabqiForm, ayahStart: Number(e.target.value) })
                      }
                      className="w-full rounded-xl border bg-white px-3 py-2.5 font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-extrabold text-slate-700 block mb-1">
                      {tr(lang, 'End Ayah', 'آخری آیت', 'إلى الآية')}
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={sabqiForm.ayahEnd}
                      onChange={(e) =>
                        setSabqiForm({ ...sabqiForm, ayahEnd: Number(e.target.value) })
                      }
                      className="w-full rounded-xl border bg-white px-3 py-2.5 font-bold"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 3: MANZIL */}
            {evalTab === 'manzil' && (
              <div className="space-y-4 bg-emerald-50/60 p-5 rounded-3xl border border-emerald-200 text-xs sm:text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-extrabold text-slate-700 block mb-1">
                      {tr(lang, 'Para / Juz (1–30)', 'منزل کا سپارہ نمبر', 'جزء المنزل (١–٣٠)')}
                    </label>
                    <select
                      value={manzilForm.para}
                      onChange={(e) =>
                        setManzilForm({ ...manzilForm, para: Number(e.target.value) })
                      }
                      className="w-full rounded-xl border bg-white px-3 py-2.5 font-bold"
                    >
                      {JUZ_NAMES.map((j) => (
                        <option key={j.number} value={j.number}>
                          {tr(lang, 'Para', 'سپارہ', 'الجزء')} {j.number} — {j.arabic}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-extrabold text-slate-700 block mb-1">
                      {tr(lang, 'Portion', 'کتنا سپارہ سنایا؟', 'المقدار')}
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'FULL', label: tr(lang, 'Full Para', 'پورا سپارہ', 'جزء كامل') },
                        { id: 'HALF', label: tr(lang, 'Half Para', 'آدھا سپارہ', 'نصف جزء') },
                        { id: 'QUARTER', label: tr(lang, 'Quarter', 'پاؤ سپارہ', 'ربع جزء') },
                      ].map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setManzilForm({ ...manzilForm, portion: p.id })}
                          className={`py-2.5 rounded-xl font-extrabold border ${
                            manzilForm.portion === p.id
                              ? 'bg-emerald-800 text-white border-emerald-800'
                              : 'bg-white text-slate-700'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Voice Note Recorder + Para Completion */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <AudioRecorder existingUrl={voiceNoteUrl} onVoiceUploaded={setVoiceNoteUrl} />
              <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-3.5 text-xs sm:text-sm">
                <label className="font-extrabold text-amber-950 block mb-1">
                  {tr(
                    lang,
                    'Did student complete a full Para today?',
                    'کیا طالب علم نے آج کوئی پورا سپارہ مکمل کیا؟',
                    'هل أتم الطالب حفظ جزء كامل اليوم؟'
                  )}
                </label>
                <select
                  value={markParaCompleted}
                  onChange={(e) => setMarkParaCompleted(e.target.value)}
                  className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 font-bold text-emerald-950"
                >
                  <option value="">
                    {tr(
                      lang,
                      '-- No New Para Completed Today --',
                      '-- نہیں، ابھی سپارہ جاری ہے --',
                      '-- لا، الجزء قيد الحفظ --'
                    )}
                  </option>
                  {JUZ_NAMES.map((j) => (
                    <option key={j.number} value={j.number}>
                      {tr(lang, 'Mark Para', 'سپارہ نمبر', 'تحديد الجزء')} {j.number} ({j.arabic}){' '}
                      {tr(lang, 'Completed', 'مکمل ہو گیا', 'مكتمل')}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Footer */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-200/80">
              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sendWhatsapp}
                    onChange={(e) => setSendWhatsapp(e.target.checked)}
                    className="w-4 h-4 rounded text-emerald-700"
                  />
                  <span>
                    {tr(lang, 'Send WhatsApp Report', 'واٹس ایپ رپورٹ بھیجیں', 'إرسال تقرير واتساب')}
                  </span>
                </label>
                <label className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sendSms}
                    onChange={(e) => setSendSms(e.target.checked)}
                    className="w-4 h-4 rounded text-amber-600"
                  />
                  <span>
                    {tr(lang, 'Send SMS Alert', 'ایس ایم ایس (SMS) بھیجیں', 'إرسال رسالة SMS')}
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 apple-btn-emerald text-xs sm:text-sm font-extrabold px-6 py-3 rounded-2xl shadow-lg"
              >
                <Send className="w-4 h-4 text-amber-300" />
                <span>
                  {submitting
                    ? tr(lang, 'Saving...', 'محفوظ ہو رہا ہے...', 'جاري الحفظ...')
                    : tr(
                        lang,
                        'Save Evaluation & Notify Parent',
                        'سبق محفوظ کریں اور والدین کو اطلاع بھیجیں',
                        'حفظ التقييم وإشعار ولي الأمر'
                      )}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
