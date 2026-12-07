import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  RotateCcw,
  Layers,
  AlertTriangle,
  CheckCircle2,
  Send,
  Sparkles,
  UserCheck,
  Clock,
  Award,
  Plus,
  Minus,
  Calendar,
  MessageSquare,
  Check,
} from 'lucide-react';
import { SURAHS, JUZ_NAMES } from '../data/quranMetadata';

const GRADES = [
  { value: 'A+', label: 'A+ (Mumtaz)', urdu: 'ممتاز (A+)', color: 'bg-emerald-700 text-white border-emerald-700' },
  { value: 'A', label: 'A (Jayyid Jiddan)', urdu: 'جید جداً (A)', color: 'bg-emerald-600 text-white border-emerald-600' },
  { value: 'B', label: 'B (Jayyid)', urdu: 'جید (B)', color: 'bg-amber-500 text-white border-amber-500' },
  { value: 'C', label: 'C (Maqbool)', urdu: 'مقبول (C)', color: 'bg-orange-500 text-white border-orange-500' },
  {
    value: 'Need Improvement',
    label: 'Needs Improvement',
    urdu: 'مزید محنت درکار',
    color: 'bg-rose-600 text-white border-rose-600',
  },
];

const REMARK_PRESETS = [
  {
    en: 'MashaAllah! Excellent Tajweed & smooth Sabq recitation today.',
    ur: 'ماشاءاللہ! آج تجوید اور روانی کے ساتھ بہت عمدہ سبق سنایا۔',
  },
  {
    en: 'Good Sabq, please revise Manzil Juz at home before Maghrib.',
    ur: 'سبق اچھا رہا، براہ کرم مغرب سے قبل گھر پر منزل کی دہرائی کروائیں۔',
  },
  {
    en: 'Needs extra listening to Qari Al-Husary on today’s Ayah range.',
    ur: 'آج کی آیات قاری الحصری کی تلاوت کے ساتھ دو بار سن کر پختہ کریں۔',
  },
];

export default function TeacherSabqView({
  lang,
  t,
  students,
  classes,
  hifzLogs,
  attendanceRecords,
  onSaveHifzLog,
  onSaveAttendance,
  onInspectStudentInParentView,
}) {
  const isRtl = lang !== 'en';
  const [subTab, setSubTab] = useState('sabq'); // 'sabq' | 'attendance'
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?._id || 'cls_hifz_a');

  const classStudents = students.filter((s) => s.classId === selectedClassId);
  const [selectedStudentId, setSelectedStudentId] = useState(
    classStudents[0]?._id || students[0]?._id
  );

  const activeStudent =
    students.find((s) => s._id === selectedStudentId) || classStudents[0] || students[0];

  // Form state for Sabq, Sabqi, Manzil
  const [sabqSurahNum, setSabqSurahNum] = useState(23);
  const [sabqStartAyah, setSabqStartAyah] = useState(28);
  const [sabqEndAyah, setSabqEndAyah] = useState(45);
  const [sabqLines, setSabqLines] = useState(16);
  const [sabqGrade, setSabqGrade] = useState('A+');
  const [sabqMistakes, setSabqMistakes] = useState({
    tajweedErrors: 1,
    memorizationSlips: 0,
    harakatErrors: 0,
    specificNotes: '',
  });

  // Sabqi (Recent Revision 5-15 days)
  const [sabqiDaysWindow, setSabqiDaysWindow] = useState(7);
  const [sabqiSurahNum, setSabqiSurahNum] = useState(23);
  const [sabqiStartAyah, setSabqiStartAyah] = useState(1);
  const [sabqiEndAyah, setSabqiEndAyah] = useState(27);
  const [sabqiGrade, setSabqiGrade] = useState('A+');
  const [sabqiMistakes, setSabqiMistakes] = useState({
    tajweedErrors: 0,
    memorizationSlips: 0,
    harakatErrors: 0,
  });

  // Manzil (Old Revision)
  const [manzilJuz, setManzilJuz] = useState(14);
  const [manzilPortion, setManzilPortion] = useState('Full Juz');
  const [manzilGrade, setManzilGrade] = useState('A');
  const [manzilMistakes, setManzilMistakes] = useState({
    tajweedErrors: 0,
    memorizationSlips: 1,
    harakatErrors: 0,
  });

  const [teacherRemarks, setTeacherRemarks] = useState(
    'MashaAllah! Very strong Sabq fluency and clear Makharij today.'
  );
  const [teacherRemarksUrdu, setTeacherRemarksUrdu] = useState(
    'ماشاءاللہ! آج بہت عمدہ مخارج اور روانی کے ساتھ سبق سنایا۔'
  );
  const [sendWhatsapp, setSendWhatsapp] = useState(true);
  const [savingBanner, setSavingBanner] = useState(false);

  // Sync form when switching student
  useEffect(() => {
    if (!activeStudent) return;
    const todayLog = hifzLogs.find(
      (l) => l.studentId === activeStudent._id && l.dateKey === '2026-11-12'
    );
    if (todayLog) {
      setSabqSurahNum(todayLog.sabq.surahNumber);
      setSabqStartAyah(todayLog.sabq.startAyah);
      setSabqEndAyah(todayLog.sabq.endAyah);
      setSabqLines(todayLog.sabq.linesMemorized || 15);
      setSabqGrade(todayLog.sabq.grade);
      setSabqMistakes({
        tajweedErrors: todayLog.sabq.mistakes?.tajweedErrors || 0,
        memorizationSlips: todayLog.sabq.mistakes?.memorizationSlips || 0,
        harakatErrors: todayLog.sabq.mistakes?.harakatErrors || 0,
        specificNotes: todayLog.sabq.mistakes?.specificNotes || '',
      });
      setSabqiDaysWindow(todayLog.sabqi.daysWindow || 7);
      setSabqiSurahNum(todayLog.sabqi.surahNumber || todayLog.sabq.surahNumber);
      setSabqiStartAyah(todayLog.sabqi.startAyah || 1);
      setSabqiEndAyah(todayLog.sabqi.endAyah || 20);
      setSabqiGrade(todayLog.sabqi.grade || 'A');
      setSabqiMistakes({
        tajweedErrors: todayLog.sabqi.mistakes?.tajweedErrors || 0,
        memorizationSlips: todayLog.sabqi.mistakes?.memorizationSlips || 0,
        harakatErrors: todayLog.sabqi.mistakes?.harakatErrors || 0,
      });
      setManzilJuz(todayLog.manzil.juzNumber || 1);
      setManzilPortion(todayLog.manzil.portion || 'Full Juz');
      setManzilGrade(todayLog.manzil.grade || 'A');
      setManzilMistakes({
        tajweedErrors: todayLog.manzil.mistakes?.tajweedErrors || 0,
        memorizationSlips: todayLog.manzil.mistakes?.memorizationSlips || 0,
        harakatErrors: todayLog.manzil.mistakes?.harakatErrors || 0,
      });
      setTeacherRemarks(todayLog.teacherRemarks || '');
      setTeacherRemarksUrdu(todayLog.teacherRemarksUrdu || '');
    } else {
      const curSurah = activeStudent.hifzProgress?.currentSurahNumber || 2;
      const curAyah = activeStudent.hifzProgress?.currentAyah || 1;
      setSabqSurahNum(curSurah);
      setSabqStartAyah(curAyah);
      setSabqEndAyah(curAyah + 12);
      setSabqLines(15);
      setSabqGrade('A');
      setSabqMistakes({ tajweedErrors: 0, memorizationSlips: 0, harakatErrors: 0, specificNotes: '' });
      setSabqiSurahNum(curSurah);
      setSabqiStartAyah(Math.max(1, curAyah - 25));
      setSabqiEndAyah(Math.max(1, curAyah - 1));
      setManzilJuz(Math.max(1, (activeStudent.hifzProgress?.currentJuz || 2) - 1));
    }
  }, [selectedStudentId, activeStudent?._id]);

  const selectedSabqSurah =
    SURAHS.find((s) => s.number === Number(sabqSurahNum)) || SURAHS[0];
  const selectedSabqiSurah =
    SURAHS.find((s) => s.number === Number(sabqiSurahNum)) || SURAHS[0];

  const totalMistakesToday =
    sabqMistakes.tajweedErrors +
    sabqMistakes.memorizationSlips +
    sabqMistakes.harakatErrors +
    sabqiMistakes.tajweedErrors +
    sabqiMistakes.memorizationSlips +
    manzilMistakes.tajweedErrors +
    manzilMistakes.memorizationSlips;

  const adjustMistake = (setter, key, delta) => {
    setter((prev) => ({
      ...prev,
      [key]: Math.max(0, (prev[key] || 0) + delta),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!activeStudent) return;
    await onSaveHifzLog({
      studentId: activeStudent._id,
      dateKey: '2026-11-12',
      sabq: {
        juzNumber: selectedSabqSurah.juz,
        surahNumber: selectedSabqSurah.number,
        surahName: selectedSabqSurah.name,
        surahNameArabic: selectedSabqSurah.arabic,
        startAyah: Number(sabqStartAyah),
        endAyah: Number(sabqEndAyah),
        linesMemorized: Number(sabqLines),
        mistakes: sabqMistakes,
        grade: sabqGrade,
      },
      sabqi: {
        daysWindow: Number(sabqiDaysWindow),
        surahNumber: selectedSabqiSurah.number,
        surahName: selectedSabqiSurah.name,
        startAyah: Number(sabqiStartAyah),
        endAyah: Number(sabqiEndAyah),
        mistakes: sabqiMistakes,
        grade: sabqiGrade,
      },
      manzil: {
        juzNumber: Number(manzilJuz),
        portion: manzilPortion,
        mistakes: manzilMistakes,
        grade: manzilGrade,
      },
      overallGrade: sabqGrade,
      teacherRemarks,
      teacherRemarksUrdu,
      sendWhatsapp,
    });
    setSavingBanner(true);
    setTimeout(() => setSavingBanner(false), 4000);
  };

  // Attendance calculation for selected class
  const todayClassAttendance = students.map((stu) => {
    const rec = attendanceRecords.find(
      (r) => r.studentId === stu._id && r.dateKey === '2026-11-12'
    );
    return {
      student: stu,
      status: rec?.status || 'Present',
      checkInTime: rec?.checkInTime || '05:50 AM',
    };
  });

  const presentCount = todayClassAttendance.filter(
    (a) => a.status === 'Present' || a.status === 'Late'
  ).length;
  const attendancePct =
    todayClassAttendance.length > 0
      ? Math.round((presentCount / todayClassAttendance.length) * 100)
      : 100;

  return (
    <div className="space-y-6">
      {/* Top Bar: Halqa Selector & Sub-navigation */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-soft islamic-card-border flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-800 text-amber-300 flex items-center justify-center font-arabic text-xl shadow-sm">
            قرآن
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                Ustad Portal • Halqa Register
              </span>
              <span className="text-xs text-slate-500 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-amber-600" /> 12 Nov 2026 (12 Jumada al-Awwal 1448H)
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
              {isRtl ? 'روزانہ سبق، سبقی، منزل اور حاضری رجسٹر' : "Teacher's Daily Sabq Entry & Attendance"}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Class Filter */}
          <select
            value={selectedClassId}
            onChange={(e) => {
              setSelectedClassId(e.target.value);
              const firstInClass = students.find((s) => s.classId === e.target.value);
              if (firstInClass) setSelectedStudentId(firstInClass._id);
            }}
            className="text-sm font-medium bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            {classes.map((cls) => (
              <option key={cls._id} value={cls._id}>
                {isRtl ? cls.nameUrdu : `${cls.code} — ${cls.name}`}
              </option>
            ))}
          </select>

          {/* Sub-mode Switcher */}
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setSubTab('sabq')}
              className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center gap-1.5 ${
                subTab === 'sabq'
                  ? 'bg-emerald-800 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              {t.nav.teacherSabq}
            </button>
            <button
              type="button"
              onClick={() => setSubTab('attendance')}
              className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center gap-1.5 ${
                subTab === 'attendance'
                  ? 'bg-emerald-800 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              {t.nav.attendance} ({attendancePct}%)
            </button>
          </div>
        </div>
      </div>

      {savingBanner && (
        <div className="bg-emerald-800 text-white px-5 py-3.5 rounded-2xl shadow-lg flex items-center justify-between border border-amber-400/40">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-amber-300 shrink-0" />
            <span className="text-sm font-medium">{t.hifz.savedSuccess}</span>
          </div>
          <button
            type="button"
            onClick={() => onInspectStudentInParentView(activeStudent._id)}
            className="text-xs font-semibold bg-amber-400 text-slate-950 px-3 py-1.5 rounded-lg hover:bg-amber-300 transition"
          >
            {isRtl ? 'والدین ڈیش بورڈ پر دیکھیں ←' : 'View on Parent Dashboard →'}
          </button>
        </div>
      )}

      {subTab === 'sabq' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Class Student Roster (hifztracker.com style student queue) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-2xl p-4 shadow-soft islamic-card-border">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">
                  {isRtl ? 'حلقہ کے طلباء کی فہرست' : 'Halqa Student Queue'}
                </h3>
                <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full">
                  {classStudents.length} Students
                </span>
              </div>

              <div className="space-y-2.5">
                {classStudents.map((stu) => {
                  const hasLogToday = hifzLogs.some(
                    (l) => l.studentId === stu._id && l.dateKey === '2026-11-12'
                  );
                  const todayLog = hifzLogs.find(
                    (l) => l.studentId === stu._id && l.dateKey === '2026-11-12'
                  );
                  const isSelected = stu._id === activeStudent?._id;

                  return (
                    <button
                      key={stu._id}
                      type="button"
                      onClick={() => setSelectedStudentId(stu._id)}
                      className={`w-full text-start p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                        isSelected
                          ? 'bg-emerald-900 text-white border-emerald-800 shadow-md'
                          : 'bg-slate-50/70 hover:bg-emerald-50/50 text-slate-800 border-slate-200/80'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm truncate">
                            {isRtl ? stu.fullNameUrdu : stu.fullName}
                          </span>
                          <span
                            className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                              isSelected
                                ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            Juz {stu.hifzProgress?.currentJuz}
                          </span>
                        </div>
                        <p
                          className={`text-xs mt-1 truncate ${
                            isSelected ? 'text-emerald-100' : 'text-slate-500'
                          }`}
                        >
                          {stu.admissionNo} • Surah {stu.hifzProgress?.currentSurahName} (Ayah{' '}
                          {stu.hifzProgress?.currentAyah})
                        </p>
                      </div>

                      <div className="shrink-0 flex flex-col items-end gap-1">
                        {hasLogToday ? (
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                              isSelected
                                ? 'bg-emerald-700 text-amber-300'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            <Check className="w-3 h-3" /> {todayLog?.overallGrade}
                          </span>
                        ) : (
                          <span
                            className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                              isSelected
                                ? 'bg-amber-500/30 text-amber-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                          >
                            {isRtl ? 'باقی' : 'Pending'}
                          </span>
                        )}
                        <span
                          className={`text-[10px] ${
                            isSelected ? 'text-emerald-200' : 'text-slate-400'
                          }`}
                        >
                          🔥 {stu.hifzProgress?.streakDays}d streak
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Student Quick Hifz Snapshot */}
            {activeStudent && (
              <div className="islamic-pattern text-white rounded-2xl p-5 shadow-md">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-amber-300 font-semibold">
                      Student Hifz Profile
                    </span>
                    <h4 className="text-lg font-bold mt-0.5">
                      {isRtl ? activeStudent.fullNameUrdu : activeStudent.fullName}
                    </h4>
                    <p className="text-xs text-emerald-100">
                      S/O {isRtl ? activeStudent.fatherNameUrdu : activeStudent.fatherName}
                    </p>
                  </div>
                  <div className="text-center bg-white/10 backdrop-blur-sm px-3.5 py-2 rounded-xl border border-white/15">
                    <div className="text-xl font-extrabold text-amber-300">
                      {activeStudent.hifzProgress?.completedJuzCount}/30
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-emerald-100">
                      Juz Done
                    </div>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-white/15 flex items-center justify-between text-xs text-emerald-100">
                  <span>Current Juz: Para {activeStudent.hifzProgress?.currentJuz}</span>
                  <span>Streak: {activeStudent.hifzProgress?.streakDays} Days</span>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: HifzTracker.com Inspired Sabq, Sabqi, Manzil Entry Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-5">
            {/* 1. SABQ (New Lesson) Card */}
            <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-soft islamic-card-border border-t-4 border-t-emerald-700">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900">
                      1. {t.hifz.sabq}
                    </h3>
                    <p className="text-xs text-slate-500">{t.hifz.sabqDesc}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-amber-50 border border-amber-200/80 px-3 py-1.5 rounded-xl">
                  <span className="font-arabic text-xl text-emerald-900">
                    سورۃ {selectedSabqSurah.arabic}
                  </span>
                  <span className="text-xs font-semibold text-amber-800">
                    (Juz {selectedSabqSurah.juz} • {selectedSabqSurah.ayahs} Ayahs)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    {t.hifz.selectSurah}
                  </label>
                  <select
                    value={sabqSurahNum}
                    onChange={(e) => setSabqSurahNum(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  >
                    {SURAHS.map((s) => (
                      <option key={s.number} value={s.number}>
                        {s.number}. {s.name} ({s.arabic}) — {s.ayahs} Ayahs
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    {t.hifz.startAyah}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={selectedSabqSurah.ayahs}
                    value={sabqStartAyah}
                    onChange={(e) => setSabqStartAyah(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    {t.hifz.endAyah}
                  </label>
                  <input
                    type="number"
                    min={sabqStartAyah}
                    max={selectedSabqSurah.ayahs}
                    value={sabqEndAyah}
                    onChange={(e) => setSabqEndAyah(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              {/* Mistake Counter & Lines Row */}
              <div className="mt-5 p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    {t.hifz.mistakeCounter} — Sabq
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">{t.hifz.linesMemorized}:</span>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={sabqLines}
                      onChange={(e) => setSabqLines(Number(e.target.value))}
                      className="w-16 text-center rounded-lg border border-slate-300 bg-white py-1 text-xs font-bold text-emerald-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Tajweed Errors Counter */}
                  <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-slate-800">{t.hifz.tajweedErrors}</div>
                      <div className="text-[11px] text-slate-400">Makharij / Ghunnah / Madd</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => adjustMistake(setSabqMistakes, 'tajweedErrors', -1)}
                        className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center font-extrabold text-sm text-amber-700">
                        {sabqMistakes.tajweedErrors}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustMistake(setSabqMistakes, 'tajweedErrors', 1)}
                        className="w-7 h-7 rounded-lg bg-amber-100 hover:bg-amber-200 flex items-center justify-center text-amber-900"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Memorization Slips Counter */}
                  <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-slate-800">
                        {t.hifz.memorizationSlips}
                      </div>
                      <div className="text-[11px] text-slate-400">Hesitation / Prompted</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => adjustMistake(setSabqMistakes, 'memorizationSlips', -1)}
                        className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center font-extrabold text-sm text-rose-600">
                        {sabqMistakes.memorizationSlips}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustMistake(setSabqMistakes, 'memorizationSlips', 1)}
                        className="w-7 h-7 rounded-lg bg-rose-100 hover:bg-rose-200 flex items-center justify-center text-rose-900"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Harakat / Tashkeel Counter */}
                  <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-slate-800">{t.hifz.harakatErrors}</div>
                      <div className="text-[11px] text-slate-400">Zabar / Zer / Pesh</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => adjustMistake(setSabqMistakes, 'harakatErrors', -1)}
                        className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center font-extrabold text-sm text-orange-600">
                        {sabqMistakes.harakatErrors}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustMistake(setSabqMistakes, 'harakatErrors', 1)}
                        className="w-7 h-7 rounded-lg bg-orange-100 hover:bg-orange-200 flex items-center justify-center text-orange-900"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Grade Selector Pills */}
                <div className="pt-2">
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                    {t.hifz.grade} (Sabq)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {GRADES.map((g) => (
                      <button
                        key={g.value}
                        type="button"
                        onClick={() => setSabqGrade(g.value)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                          sabqGrade === g.value
                            ? g.color
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {isRtl ? g.urdu : g.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 2. SABQI (Recent Revision - Last 5 to 15 Days) & 3. MANZIL (Old Revision) Side-by-Side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* SABQI Card */}
              <div className="bg-white rounded-2xl p-5 shadow-soft islamic-card-border border-t-4 border-t-amber-500 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                      <RotateCcw className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900">
                        2. {t.hifz.sabqi}
                      </h3>
                      <p className="text-[11px] text-slate-500">{t.hifz.sabqiDesc}</p>
                    </div>
                  </div>
                  <select
                    value={sabqiDaysWindow}
                    onChange={(e) => setSabqiDaysWindow(Number(e.target.value))}
                    className="text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200 rounded-lg px-2.5 py-1"
                  >
                    <option value={5}>Last 5 Days</option>
                    <option value={7}>Last 7 Days</option>
                    <option value={10}>Last 10 Days</option>
                    <option value={15}>Last 15 Days</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t.hifz.selectSurah}
                  </label>
                  <select
                    value={sabqiSurahNum}
                    onChange={(e) => setSabqiSurahNum(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800"
                  >
                    {SURAHS.map((s) => (
                      <option key={s.number} value={s.number}>
                        {s.number}. {s.name} ({s.arabic})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {t.hifz.startAyah}
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={sabqiStartAyah}
                      onChange={(e) => setSabqiStartAyah(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      {t.hifz.endAyah}
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={sabqiEndAyah}
                      onChange={(e) => setSabqiEndAyah(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold"
                    />
                  </div>
                </div>

                {/* Sabqi Mistakes & Grade */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-600">Slips:</span>
                    <button
                      type="button"
                      onClick={() => adjustMistake(setSabqiMistakes, 'memorizationSlips', -1)}
                      className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-bold w-4 text-center">
                      {sabqiMistakes.memorizationSlips}
                    </span>
                    <button
                      type="button"
                      onClick={() => adjustMistake(setSabqiMistakes, 'memorizationSlips', 1)}
                      className="w-6 h-6 rounded bg-amber-100 text-amber-900 flex items-center justify-center"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <select
                    value={sabqiGrade}
                    onChange={(e) => setSabqiGrade(e.target.value)}
                    className="text-xs font-bold rounded-lg border border-slate-200 px-2.5 py-1.5 bg-slate-50"
                  >
                    {GRADES.map((g) => (
                      <option key={g.value} value={g.value}>
                        Grade: {g.value}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* MANZIL Card */}
              <div className="bg-white rounded-2xl p-5 shadow-soft islamic-card-border border-t-4 border-t-emerald-900 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-emerald-900 text-amber-300 flex items-center justify-center">
                      <Layers className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900">
                        3. {t.hifz.manzil}
                      </h3>
                      <p className="text-[11px] text-slate-500">{t.hifz.manzilDesc}</p>
                    </div>
                  </div>
                  <span className="text-xs font-arabic bg-emerald-50 text-emerald-900 px-2.5 py-1 rounded-lg border border-emerald-200">
                    {JUZ_NAMES.find((j) => j.number === Number(manzilJuz))?.arabic}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t.hifz.selectJuz} (1–30)
                  </label>
                  <select
                    value={manzilJuz}
                    onChange={(e) => setManzilJuz(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800"
                  >
                    {JUZ_NAMES.map((j) => (
                      <option key={j.number} value={j.number}>
                        Juz {j.number} — {j.name} ({j.arabic})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    {t.hifz.portion}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {['Full Juz', 'Half Juz (Nisf)', 'Quarter Juz (Rub)', 'Three Quarters'].map(
                      (p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setManzilPortion(p)}
                          className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition ${
                            manzilPortion === p
                              ? 'bg-emerald-800 text-white border-emerald-800'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {p}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {/* Manzil Mistakes & Grade */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-600">Slips:</span>
                    <button
                      type="button"
                      onClick={() => adjustMistake(setManzilMistakes, 'memorizationSlips', -1)}
                      className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-bold w-4 text-center">
                      {manzilMistakes.memorizationSlips}
                    </span>
                    <button
                      type="button"
                      onClick={() => adjustMistake(setManzilMistakes, 'memorizationSlips', 1)}
                      className="w-6 h-6 rounded bg-emerald-100 text-emerald-900 flex items-center justify-center"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <select
                    value={manzilGrade}
                    onChange={(e) => setManzilGrade(e.target.value)}
                    className="text-xs font-bold rounded-lg border border-slate-200 px-2.5 py-1.5 bg-slate-50"
                  >
                    {GRADES.map((g) => (
                      <option key={g.value} value={g.value}>
                        Grade: {g.value}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* 4. Ustad Remarks & WhatsApp Auto-Report Footer */}
            <div className="bg-white rounded-2xl p-5 shadow-soft islamic-card-border space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-emerald-700" />
                  {t.hifz.teacherRemarks}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {REMARK_PRESETS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setTeacherRemarks(preset.en);
                        setTeacherRemarksUrdu(preset.ur);
                      }}
                      className="text-[11px] bg-emerald-50 hover:bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full border border-emerald-200 transition"
                    >
                      + Preset {idx + 1}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <textarea
                  rows={2}
                  value={teacherRemarks}
                  onChange={(e) => setTeacherRemarks(e.target.value)}
                  placeholder="English remarks for Parent..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
                <textarea
                  rows={2}
                  dir="rtl"
                  value={teacherRemarksUrdu}
                  onChange={(e) => setTeacherRemarksUrdu(e.target.value)}
                  placeholder="والدین کے لیے اردو میں رائے..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-urdu text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-t border-slate-100">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={sendWhatsapp}
                    onChange={(e) => setSendWhatsapp(e.target.checked)}
                    className="w-4 h-4 rounded text-emerald-700 focus:ring-emerald-600"
                  />
                  <span className="text-xs sm:text-sm font-semibold text-slate-700">
                    {t.hifz.sendWhatsappToggle} ({activeStudent?.whatsappNumber})
                  </span>
                </label>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-md hover:shadow-lg transition"
                >
                  <Send className="w-4 h-4 text-amber-300" />
                  {t.hifz.saveSabqBtn}
                </button>
              </div>
            </div>
          </form>
        </div>
      ) : (
        /* Class Attendance Management View */
        <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-soft islamic-card-border space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {isRtl ? 'روزانہ حاضری رجسٹر (نومبر 12، 2026)' : 'Daily Attendance Register — 12 Nov 2026'}
              </h3>
              <p className="text-xs text-slate-500">
                Real-time attendance percentage: <strong className="text-emerald-700">{attendancePct}%</strong> • Absent/Late marks automatically trigger parent WhatsApp alerts.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onSaveAttendance(
                  students.map((s) => ({
                    studentId: s._id,
                    dateKey: '2026-11-12',
                    status: 'Present',
                    checkInTime: '05:50 AM',
                  }))
                )
              }
              className="px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs border border-emerald-200 transition"
            >
              ✓ Mark All Present
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-3 text-start">Student</th>
                  <th className="py-3 px-3 text-start">Admission No</th>
                  <th className="py-3 px-3 text-start">Check-in Time</th>
                  <th className="py-3 px-3 text-start">Mark Attendance Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {todayClassAttendance.map(({ student, status, checkInTime }) => (
                  <tr key={student._id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 px-3">
                      <div className="font-bold text-slate-900">
                        {isRtl ? student.fullNameUrdu : student.fullName}
                      </div>
                      <div className="text-xs text-slate-500">
                        S/O {isRtl ? student.fatherNameUrdu : student.fatherName}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-mono text-xs text-slate-600">
                      {student.admissionNo}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-slate-600">{checkInTime}</td>
                    <td className="py-3.5 px-3">
                      <div className="flex flex-wrap gap-2">
                        {[
                          { s: 'Present', color: 'bg-emerald-700 text-white' },
                          { s: 'Late', color: 'bg-amber-500 text-white' },
                          { s: 'Leave', color: 'bg-sky-600 text-white' },
                          { s: 'Absent', color: 'bg-rose-600 text-white' },
                        ].map((opt) => (
                          <button
                            key={opt.s}
                            type="button"
                            onClick={() =>
                              onSaveAttendance([
                                {
                                  studentId: student._id,
                                  dateKey: '2026-11-12',
                                  status: opt.s,
                                  checkInTime: opt.s === 'Absent' ? '-' : '06:00 AM',
                                },
                              ])
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                              status === opt.s
                                ? opt.color
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            {opt.s}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
