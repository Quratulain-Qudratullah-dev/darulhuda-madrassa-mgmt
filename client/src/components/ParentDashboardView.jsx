import React, { useState } from 'react';
import {
  BookOpen,
  RotateCcw,
  Layers,
  Volume2,
  Calendar as CalendarIcon,
  Award,
  Flame,
  CheckCircle2,
  AlertCircle,
  FileText,
  Sparkles,
  Check,
  Clock,
} from 'lucide-react';
import { JUZ_NAMES } from '../data/quranMetadata';

export default function ParentDashboardView({
  lang,
  t,
  students,
  hifzLogs,
  attendanceRecords,
  selectedStudentId,
  onSelectStudent,
  onPracticeInQuranPortal,
}) {
  const isRtl = lang !== 'en';
  const [showWeeklyModal, setShowWeeklyModal] = useState(false);

  const student =
    students.find((s) => s._id === selectedStudentId) || students[0];

  const studentLogs = hifzLogs.filter((l) => l.studentId === student?._id);
  const latestLog = studentLogs[0] || hifzLogs[0];

  const studentAttendance = attendanceRecords.filter(
    (r) => r.studentId === student?._id
  );
  const presentDays = studentAttendance.filter(
    (r) => r.status === 'Present' || r.status === 'Late'
  ).length;
  const attendancePct =
    studentAttendance.length > 0
      ? Math.round((presentDays / studentAttendance.length) * 100)
      : 94;

  const completedJuzCount = student?.hifzProgress?.completedJuzCount || 0;
  const completionPct = Math.round((completedJuzCount / 30) * 100);

  // Build 30-day calendar for November 2026 (Nov 1, 2026 is Sunday)
  const calendarDays = Array.from({ length: 30 }, (_, idx) => {
    const dayNum = idx + 1;
    const dateKey = `2026-11-${String(dayNum).padStart(2, '0')}`;
    const dayOfWeek = new Date(2026, 10, dayNum).getDay(); // 5 = Friday (Jumu'ah holiday)
    const rec = studentAttendance.find((r) => r.dateKey === dateKey);

    let status = rec?.status || null;
    if (!status && dayNum <= 12) {
      status = dayOfWeek === 5 ? 'Jumuah' : 'Present';
    } else if (dayOfWeek === 5) {
      status = 'Jumuah';
    }
    return { dayNum, dateKey, status, remarks: rec?.remarks };
  });

  return (
    <div className="space-y-6">
      {/* Top Student Switcher & Action Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-soft islamic-card-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-800 text-amber-300 flex items-center justify-center font-bold text-lg shadow-sm">
            {student?.fullName?.slice(0, 1)}
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              {isRtl ? 'والدین و طالب علم پورٹل' : 'Parent & Student Hifz Portal'}
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              <select
                value={student?._id}
                onChange={(e) => onSelectStudent(e.target.value)}
                className="text-base sm:text-lg font-extrabold text-slate-900 bg-transparent border-b border-dashed border-emerald-600 focus:outline-none cursor-pointer"
              >
                {students.map((s) => (
                  <option key={s._id} value={s._id}>
                    {isRtl ? s.fullNameUrdu : s.fullName} ({s.admissionNo})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              onPracticeInQuranPortal({
                surahNumber: latestLog?.sabq?.surahNumber || 23,
                startAyah: latestLog?.sabq?.startAyah || 1,
                endAyah: latestLog?.sabq?.endAyah || 15,
              })
            }
            className="inline-flex items-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-sm transition"
          >
            <Volume2 className="w-4 h-4 text-amber-300" />
            {t.parent.practiceSabqBtn}
          </button>

          <button
            type="button"
            onClick={() => setShowWeeklyModal(true)}
            className="inline-flex items-center gap-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs sm:text-sm font-bold px-3.5 py-2.5 rounded-xl transition"
          >
            <FileText className="w-4 h-4 text-amber-700" />
            {t.parent.downloadReportBtn}
          </button>
        </div>
      </div>

      {/* Hero HifzTracker Banner with Circular Progress Ring & Key Metrics */}
      <div className="islamic-pattern rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Circular Progress + Student Identity */}
          <div className="lg:col-span-5 flex items-center gap-5">
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0 flex items-center justify-center rounded-full bg-emerald-950/60 border-4 border-amber-400 shadow-gold">
              <div className="text-center">
                <span className="block text-2xl sm:text-3xl font-extrabold text-amber-300">
                  {completionPct}%
                </span>
                <span className="text-[10px] uppercase tracking-wider text-emerald-100">
                  {completedJuzCount}/30 Juz
                </span>
              </div>
            </div>

            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-amber-400/20 text-amber-200 px-3 py-1 rounded-full border border-amber-300/30">
                <Sparkles className="w-3.5 h-3.5" /> {student?.status}
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold mt-2">
                {isRtl ? student?.fullNameUrdu : student?.fullName}
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100 mt-0.5">
                Current Lesson: <strong>Surah {student?.hifzProgress?.currentSurahName}</strong> •
                Ayah {student?.hifzProgress?.currentAyah} (Para {student?.hifzProgress?.currentJuz})
              </p>
            </div>
          </div>

          {/* 4 Metric Tiles */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15">
              <div className="text-xs text-emerald-100">{t.parent.juzCompleted}</div>
              <div className="text-2xl font-extrabold text-amber-300 mt-1">
                {completedJuzCount} <span className="text-sm font-normal text-white">/ 30</span>
              </div>
              <div className="text-[11px] text-emerald-200 mt-1">
                Para {student?.hifzProgress?.currentJuz} in progress
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15">
              <div className="text-xs text-emerald-100 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-amber-300" /> {t.parent.currentStreak}
              </div>
              <div className="text-2xl font-extrabold text-white mt-1">
                {student?.hifzProgress?.streakDays} Days
              </div>
              <div className="text-[11px] text-emerald-200 mt-1">Consistent Sabq</div>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15">
              <div className="text-xs text-emerald-100">{t.parent.attendanceRate}</div>
              <div className="text-2xl font-extrabold text-emerald-300 mt-1">{attendancePct}%</div>
              <div className="text-[11px] text-emerald-200 mt-1">November 2026</div>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15">
              <div className="text-xs text-emerald-100">{t.parent.overallGrade}</div>
              <div className="text-2xl font-extrabold text-amber-300 mt-1">
                {latestLog?.overallGrade || student?.hifzProgress?.averageGrade}
              </div>
              <div className="text-[11px] text-emerald-200 mt-1">Mumtaz Tier</div>
            </div>
          </div>
        </div>
      </div>

      {/* Today's Hifz Progress Trio: SABQ • SABQI • MANZIL */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base sm:text-lg font-bold text-slate-900">
            {t.parent.todayProgress} — <span className="text-emerald-700">{latestLog?.dateKey}</span>
          </h3>
          <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
            Total Mistakes Today: {latestLog?.totalMistakes || 0}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* 1. Sabq Card */}
          <div className="bg-white rounded-2xl p-5 shadow-soft islamic-card-border border-t-4 border-t-emerald-700 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg">
                  <BookOpen className="w-3.5 h-3.5" /> {t.hifz.sabq}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-800 text-amber-300 font-extrabold text-xs">
                  Grade: {latestLog?.sabq?.grade}
                </span>
              </div>

              <div className="mt-4 flex items-baseline justify-between">
                <div>
                  <h4 className="text-lg font-extrabold text-slate-900">
                    Surah {latestLog?.sabq?.surahName}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Ayah <strong>{latestLog?.sabq?.startAyah}</strong> to{' '}
                    <strong>{latestLog?.sabq?.endAyah}</strong> ({latestLog?.sabq?.linesMemorized || 15}{' '}
                    Lines)
                  </p>
                </div>
                <span className="font-arabic text-2xl text-emerald-800">
                  {latestLog?.sabq?.surahNameArabic || 'المؤمنون'}
                </span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-semibold border border-amber-200">
                  Tajweed: {latestLog?.sabq?.mistakes?.tajweedErrors || 0}
                </span>
                <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-800 font-semibold border border-rose-200">
                  Slips: {latestLog?.sabq?.mistakes?.memorizationSlips || 0}
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                  Harakat: {latestLog?.sabq?.mistakes?.harakatErrors || 0}
                </span>
              </div>
              {latestLog?.sabq?.mistakes?.specificNotes && (
                <p className="text-xs text-slate-600 italic">
                  “{latestLog.sabq.mistakes.specificNotes}”
                </p>
              )}
            </div>
          </div>

          {/* 2. Sabqi Card */}
          <div className="bg-white rounded-2xl p-5 shadow-soft islamic-card-border border-t-4 border-t-amber-500 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-900 bg-amber-50 px-2.5 py-1 rounded-lg">
                  <RotateCcw className="w-3.5 h-3.5" /> {t.hifz.sabqi}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-amber-500 text-white font-extrabold text-xs">
                  Grade: {latestLog?.sabqi?.grade}
                </span>
              </div>

              <div className="mt-4">
                <h4 className="text-lg font-extrabold text-slate-900">
                  Surah {latestLog?.sabqi?.surahName}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Ayah <strong>{latestLog?.sabqi?.startAyah}</strong> to{' '}
                  <strong>{latestLog?.sabqi?.endAyah}</strong> (Last{' '}
                  {latestLog?.sabqi?.daysWindow || 7} Days Window)
                </p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500">Revision Accuracy:</span>
              <span className="font-bold text-emerald-700">
                {(latestLog?.sabqi?.mistakes?.memorizationSlips || 0) === 0
                  ? '100% Flawless'
                  : `${latestLog?.sabqi?.mistakes?.memorizationSlips} Minor Slip(s)`}
              </span>
            </div>
          </div>

          {/* 3. Manzil Card */}
          <div className="bg-white rounded-2xl p-5 shadow-soft islamic-card-border border-t-4 border-t-emerald-900 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-950 bg-emerald-100 px-2.5 py-1 rounded-lg">
                  <Layers className="w-3.5 h-3.5" /> {t.hifz.manzil}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-900 text-amber-300 font-extrabold text-xs">
                  Grade: {latestLog?.manzil?.grade}
                </span>
              </div>

              <div className="mt-4 flex items-baseline justify-between">
                <div>
                  <h4 className="text-lg font-extrabold text-slate-900">
                    Juz / Para {latestLog?.manzil?.juzNumber}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Portion: <strong>{latestLog?.manzil?.portion}</strong>
                  </p>
                </div>
                <span className="font-arabic text-2xl text-emerald-900">
                  {
                    JUZ_NAMES.find((j) => j.number === Number(latestLog?.manzil?.juzNumber))
                      ?.arabic
                  }
                </span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500">Retention Status:</span>
              <span className="font-bold text-emerald-800">
                {latestLog?.manzil?.mistakes?.memorizationSlips || 0} Slips • Verified by Ustad
              </span>
            </div>
          </div>
        </div>

        {/* Ustad Remarks Box */}
        <div className="mt-4 bg-emerald-50/80 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Ustad’s Daily Remarks & Homework:
            </span>
            <p className="text-sm font-semibold text-slate-800 mt-0.5">
              “{latestLog?.teacherRemarks}”
            </p>
          </div>
          {latestLog?.teacherRemarksUrdu && (
            <p
              dir="rtl"
              className="text-sm font-urdu text-emerald-950 bg-white px-4 py-2 rounded-xl border border-emerald-200/70"
            >
              {latestLog.teacherRemarksUrdu}
            </p>
          )}
        </div>
      </div>

      {/* 30-Juz Visual Hifz Roadmap & Monthly Attendance Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 30-Juz Memorization Map */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-5 sm:p-6 shadow-soft islamic-card-border">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">{t.parent.juzMapTitle}</h3>
              <p className="text-xs text-slate-500">
                Visual tracker of all 30 Paras of the Holy Quran
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1 text-emerald-800 font-semibold">
                <span className="w-3 h-3 rounded bg-emerald-700 inline-block" /> Memorized
              </span>
              <span className="flex items-center gap-1 text-amber-700 font-semibold">
                <span className="w-3 h-3 rounded bg-amber-400 inline-block" /> Current
              </span>
              <span className="flex items-center gap-1 text-slate-500">
                <span className="w-3 h-3 rounded bg-slate-200 inline-block" /> Remaining
              </span>
            </div>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-6 gap-2.5">
            {JUZ_NAMES.map((juz) => {
              const isDone = student?.hifzProgress?.completedJuzList?.includes(juz.number);
              const isCurrent = student?.hifzProgress?.currentJuz === juz.number && !isDone;
              return (
                <div
                  key={juz.number}
                  className={`p-2.5 rounded-xl border text-center transition ${
                    isDone
                      ? 'bg-emerald-800 text-white border-emerald-900 shadow-sm'
                      : isCurrent
                      ? 'bg-amber-50 text-amber-950 border-2 border-amber-500 shadow-gold'
                      : 'bg-slate-50 text-slate-500 border-slate-200/80'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] opacity-80">
                    <span>Juz {juz.number}</span>
                    {isDone && <Check className="w-3 h-3 text-amber-300" />}
                  </div>
                  <div className="font-arabic text-base font-bold mt-0.5 truncate">
                    {juz.arabic}
                  </div>
                  <div className="text-[10px] truncate opacity-85">{juz.name}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Monthly Attendance Calendar View */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 sm:p-6 shadow-soft islamic-card-border">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-emerald-700" />
                {t.parent.monthlyCalendar}
              </h3>
              <p className="text-xs text-slate-500">
                Highlights Present, Absent, and Late days for parents
              </p>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-slate-400 mb-2">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span className="text-emerald-700">Fri</span>
            <span>Sat</span>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {calendarDays.map((d) => {
              let badgeStyle = 'bg-slate-50 text-slate-400 border-slate-100';
              if (d.status === 'Present') {
                badgeStyle = 'bg-emerald-100 text-emerald-900 border-emerald-300 font-bold';
              } else if (d.status === 'Absent') {
                badgeStyle = 'bg-rose-600 text-white border-rose-700 font-extrabold shadow-sm';
              } else if (d.status === 'Late') {
                badgeStyle = 'bg-amber-100 text-amber-900 border-amber-300 font-bold';
              } else if (d.status === 'Jumuah') {
                badgeStyle = 'bg-emerald-50/50 text-emerald-700 border-emerald-100';
              }

              return (
                <div
                  key={d.dayNum}
                  title={d.remarks ? `${d.status}: ${d.remarks}` : d.status || 'Upcoming'}
                  className={`h-10 rounded-xl border flex flex-col items-center justify-center text-xs ${badgeStyle}`}
                >
                  <span>{d.dayNum}</span>
                  {d.status && d.status !== 'Jumuah' && (
                    <span className="text-[9px] uppercase leading-none mt-0.5">
                      {d.status.slice(0, 1)}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-4 gap-2 text-center text-xs">
            <div className="bg-emerald-50 rounded-xl p-2">
              <div className="font-extrabold text-emerald-800">9</div>
              <div className="text-[10px] text-slate-500">Present</div>
            </div>
            <div className="bg-rose-50 rounded-xl p-2">
              <div className="font-extrabold text-rose-700">1</div>
              <div className="text-[10px] text-slate-500">Absent (Nov 5)</div>
            </div>
            <div className="bg-amber-50 rounded-xl p-2">
              <div className="font-extrabold text-amber-800">1</div>
              <div className="text-[10px] text-slate-500">Late (Nov 9)</div>
            </div>
            <div className="bg-slate-100 rounded-xl p-2">
              <div className="font-extrabold text-slate-800">0</div>
              <div className="text-[10px] text-slate-500">Leave</div>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Progress Report Modal */}
      {showWeeklyModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-emerald-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Dar-ul-Huda Official Transcript
                </span>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Weekly Hifz & Attendance Report Card
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowWeeklyModal(false)}
                className="text-xs font-bold text-slate-500 hover:text-slate-900 px-3 py-1 rounded-lg bg-slate-100"
              >
                Close ✕
              </button>
            </div>

            <div className="space-y-2 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <div className="flex justify-between">
                <span className="text-slate-500">Student Name:</span>
                <span className="font-bold text-slate-900">
                  {student?.fullName} ({student?.fullNameUrdu})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Admission No:</span>
                <span className="font-mono font-bold">{student?.admissionNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Juz Completed:</span>
                <span className="font-bold text-emerald-800">{completedJuzCount} / 30 Paras</span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Recent Recorded Lessons
              </h4>
              {studentLogs.map((log) => (
                <div
                  key={log._id}
                  className="p-3 rounded-xl border border-slate-200 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-900">
                      {log.dateKey} — Surah {log.sabq.surahName} ({log.sabq.startAyah}–
                      {log.sabq.endAyah})
                    </div>
                    <div className="text-slate-500">
                      Sabqi: {log.sabqi.surahName} ({log.sabqi.startAyah}–{log.sabqi.endAyah}) •
                      Manzil: Juz {log.manzil.juzNumber}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-800 text-amber-300 font-bold">
                    {log.overallGrade}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-emerald-800 text-white text-xs font-bold hover:bg-emerald-900"
              >
                Print / Save as PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
