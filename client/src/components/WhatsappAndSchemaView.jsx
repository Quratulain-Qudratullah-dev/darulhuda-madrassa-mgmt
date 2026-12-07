import React, { useState } from 'react';
import {
  MessageSquare,
  Send,
  Database,
  CheckCheck,
  Code2,
  Sparkles,
  Smartphone,
  ShieldCheck,
} from 'lucide-react';

const SCHEMA_ENTITIES = [
  {
    name: 'HifzLogs (server/models/HifzLog.js)',
    badge: 'Core High-Throughput Collection',
    indexes: [
      '{ studentId: 1, dateKey: -1 } (UNIQUE)',
      '{ classId: 1, dateKey: -1 }',
      '{ teacherId: 1, dateKey: -1 }',
      '{ date: -1, overallGrade: 1 }',
    ],
    fields: [
      'dateKey (String YYYY-MM-DD)',
      'studentId (ObjectId -> Student)',
      'classId (ObjectId -> ClassBatch)',
      'teacherId (ObjectId -> User)',
      'sabq: { surahNumber, surahName, startAyah, endAyah, linesMemorized, mistakes: { tajweedErrors, memorizationSlips, harakatErrors, specificNotes }, grade }',
      'sabqi: { daysWindow (5-15), surahNumber, startAyah, endAyah, mistakes, grade }',
      'manzil: { juzNumber (1-30), portion (Full/Half/Quarter), mistakes, grade }',
      'overallGrade ("A+" | "A" | "B" | "C" | "Need Improvement")',
      'totalMistakes (Number, auto-computed via pre-save hook)',
      'teacherRemarks / teacherRemarksUrdu',
    ],
  },
  {
    name: 'Students (server/models/Student.js)',
    badge: 'Core Entity',
    indexes: ['{ admissionNo: 1 } (UNIQUE)', '{ classId: 1, status: 1 }', '{ parentId: 1 }'],
    fields: [
      'admissionNo, fullName, fullNameUrdu, fatherName, contactPhone, whatsappNumber',
      'dateOfBirth, admissionDate, parentId (ObjectId -> User), classId (ObjectId -> ClassBatch)',
      'hifzProgress: { currentJuz, completedJuzCount, completedJuzList[], currentSurahNumber, currentAyah, isHafizCompleted, streakDays }',
      'monthlyFee, status ("Active" | "Completed (Hafiz)" | "On Leave")',
    ],
  },
  {
    name: 'AttendanceRecords (server/models/AttendanceRecord.js)',
    badge: 'Daily Register',
    indexes: ['{ studentId: 1, dateKey: 1 } (UNIQUE)', '{ classId: 1, dateKey: 1, status: 1 }'],
    fields: [
      'dateKey (YYYY-MM-DD), date, studentId, classId',
      'status ("Present" | "Absent" | "Leave" | "Late")',
      'checkInTime, remarks, markedBy, whatsappAlertSent',
    ],
  },
  {
    name: 'Users, ClassBatches & Invoices (server/models/)',
    badge: 'RBAC & Billing',
    indexes: ['{ role: 1, isActive: 1 }', '{ voucherNumber: 1 } (UNIQUE)', '{ billingMonth: 1, status: 1 }'],
    fields: [
      'Users: role ("admin" | "teacher" | "parent"), teacherProfile (salary, qualification), parentProfile',
      'ClassBatches: code, name, programType, teacherId, schedule, capacity',
      'Invoices: voucherNumber, studentId, billingMonth, totalAmount, paidAmount, status ("Paid" | "Unpaid" | "Overdue")',
    ],
  },
];

export default function WhatsappAndSchemaView({
  lang,
  students,
  notifications,
  onSendManualWhatsapp,
  initialMode = 'whatsapp',
}) {
  const isRtl = lang !== 'en';
  const [mode, setMode] = useState(initialMode); // 'whatsapp' | 'schema'
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?._id);
  const [reportType, setReportType] = useState('Weekly Progress Report');
  const [customNote, setCustomNote] = useState(
    'Alhamdulillah, Ibrahim completed 92 lines of new Sabq this week with 98% Tajweed accuracy.'
  );
  const [sending, setSending] = useState(false);

  const handleDispatch = async (e) => {
    e.preventDefault();
    setSending(true);
    await onSendManualWhatsapp({
      studentId: selectedStudentId,
      notificationType: reportType,
      customNote,
    });
    setSending(false);
  };

  return (
    <div className="space-y-6">
      {/* Sub-mode Toggle */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-soft islamic-card-border flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Integrations & Database Architecture
          </span>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5">
            {mode === 'whatsapp'
              ? 'WhatsApp Business Cloud API & Automated Parent Reports'
              : 'Scalable MongoDB / Mongoose Database Schema & Indexes'}
          </h2>
        </div>

        <div className="inline-flex rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setMode('whatsapp')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${
              mode === 'whatsapp' ? 'bg-emerald-800 text-white shadow-sm' : 'text-slate-600'
            }`}
          >
            <Smartphone className="w-4 h-4" /> WhatsApp Business API Hub
          </button>
          <button
            type="button"
            onClick={() => setMode('schema')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${
              mode === 'schema' ? 'bg-emerald-800 text-white shadow-sm' : 'text-slate-600'
            }`}
          >
            <Database className="w-4 h-4" /> Database Schema & Entities
          </button>
        </div>
      </div>

      {mode === 'whatsapp' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Trigger Report Dispatcher */}
          <form
            onSubmit={handleDispatch}
            className="lg:col-span-5 bg-white rounded-2xl p-5 sm:p-6 shadow-soft islamic-card-border space-y-4"
          >
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Dispatch WhatsApp Report to Parent
                </h3>
                <p className="text-xs text-slate-500">
                  Endpoint: <code className="text-emerald-800">POST /api/notifications/whatsapp</code>
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Select Student / Guardian
              </label>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-800"
              >
                {students.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.fullName} — Guardian: {s.fatherName} ({s.whatsappNumber})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Notification Template Type
              </label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-bold text-slate-800"
              >
                <option value="Daily Sabq Report">Daily Sabq, Sabqi & Manzil Report</option>
                <option value="Weekly Progress Report">Weekly Parent Progress Summary</option>
                <option value="Attendance Alert">Daily Attendance Alert</option>
                <option value="Monthly Fee Voucher">Monthly Fee Voucher Reminder</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Additional Principal / Ustad Note
              </label>
              <textarea
                rows={3}
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800"
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="w-full py-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition"
            >
              <Send className="w-4 h-4 text-amber-300" />
              {sending ? 'Dispatching via WhatsApp Cloud API...' : 'Send Bilingual WhatsApp Report Now'}
            </button>
          </form>

          {/* Right: Live WhatsApp Delivery Feed */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-soft islamic-card-border space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">
                  Live WhatsApp Business Outbox ({notifications.length} Dispatched)
                </h3>
                <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full">
                  Meta Graph API v20.0 Ready
                </span>
              </div>

              <div className="space-y-4 max-h-[540px] overflow-y-auto pr-1">
                {notifications.map((n) => (
                  <div
                    key={n._id}
                    className="rounded-2xl border border-emerald-200/80 bg-[#efeae2]/60 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="font-bold text-emerald-950">{n.notificationType}</span>
                        <span className="text-slate-500">
                          {' '}
                          • To: {n.recipientName} ({n.recipientPhone})
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-white px-2.5 py-0.5 rounded-full shadow-sm">
                        <CheckCheck className="w-3.5 h-3.5 text-sky-500" /> {n.deliveryStatus}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {/* English Bubble */}
                      <div
                        dir="ltr"
                        className="bg-white rounded-xl p-3 shadow-sm text-xs text-slate-800 whitespace-pre-line leading-relaxed border border-slate-100"
                      >
                        {n.messageBodyEn}
                      </div>

                      {/* Urdu RTL Bubble */}
                      <div
                        dir="rtl"
                        className="bg-[#d9fdd3] rounded-xl p-3 shadow-sm text-xs font-urdu text-slate-900 whitespace-pre-line leading-[2.2] border border-emerald-200"
                      >
                        {n.messageBodyUr}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Scalable Database Schema Architecture View */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {SCHEMA_ENTITIES.map((ent) => (
            <div
              key={ent.name}
              className="bg-white rounded-2xl p-5 sm:p-6 shadow-soft islamic-card-border space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <Code2 className="w-5 h-5 text-emerald-700" />
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-900">{ent.name}</h3>
                </div>
                <span className="text-[11px] font-bold bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-full border border-emerald-200">
                  {ent.badge}
                </span>
              </div>

              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800 mb-1.5">
                  Compound Indexes (High-Throughput Scaling)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ent.indexes.map((idx) => (
                    <code
                      key={idx}
                      className="text-[11px] bg-amber-50 text-amber-950 border border-amber-200 px-2 py-0.5 rounded font-mono"
                    >
                      {idx}
                    </code>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Schema Attributes & Relationships
                </div>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {ent.fields.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <span className="text-emerald-600 font-bold">•</span>
                      <span className="font-mono text-[11px] leading-relaxed">{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
