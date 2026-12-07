import React, { useState } from 'react';
import {
  Users,
  Award,
  Wallet,
  UserPlus,
  CheckCircle2,
  Receipt,
  Building2,
  TrendingUp,
  PlusCircle,
  Printer,
  GraduationCap,
} from 'lucide-react';

export default function AdminDashboardView({
  lang,
  t,
  analytics,
  students,
  teachers,
  classes,
  invoices,
  onRegisterStudent,
  onAddTeacher,
  onPayInvoice,
  onGenerateVouchers,
}) {
  const isRtl = lang !== 'en';
  const [adminTab, setAdminTab] = useState('overview'); // 'overview' | 'students' | 'teachers' | 'fees'
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [showTeacherModal, setShowTeacherModal] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState(null);

  // Student Registration Form State
  const [stuForm, setStuForm] = useState({
    fullName: '',
    fullNameUrdu: '',
    fatherName: '',
    contactPhone: '+92-300-',
    dateOfBirth: '2015-05-10',
    admissionDate: '2026-11-12',
    classId: classes[0]?._id || 'cls_hifz_a',
    currentJuz: 1,
    monthlyFee: 4000,
  });

  // Teacher Form State
  const [teacherForm, setTeacherForm] = useState({
    fullName: '',
    fullNameUrdu: '',
    phone: '+92-321-',
    qualification: 'Hafiz-ul-Quran & Qari (Ijazah)',
    specialization: 'Hifz-ul-Quran',
    monthlySalary: 45000,
  });

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    if (!stuForm.fullName || !stuForm.fatherName) return;
    await onRegisterStudent(stuForm);
    setShowStudentModal(false);
    setStuForm({
      fullName: '',
      fullNameUrdu: '',
      fatherName: '',
      contactPhone: '+92-300-',
      dateOfBirth: '2015-05-10',
      admissionDate: '2026-11-12',
      classId: classes[0]?._id || 'cls_hifz_a',
      currentJuz: 1,
      monthlyFee: 4000,
    });
  };

  const handleCreateTeacher = async (e) => {
    e.preventDefault();
    if (!teacherForm.fullName) return;
    await onAddTeacher(teacherForm);
    setShowTeacherModal(false);
    setTeacherForm({
      fullName: '',
      fullNameUrdu: '',
      phone: '+92-321-',
      qualification: 'Hafiz-ul-Quran & Qari (Ijazah)',
      specialization: 'Hifz-ul-Quran',
      monthlySalary: 45000,
    });
  };

  const collectionPct =
    analytics?.totalRevenueBilled > 0
      ? Math.round((analytics.totalRevenueCollected / analytics.totalRevenueBilled) * 100)
      : 78;

  const weeklyAttendanceBars = [
    { day: 'Sat', pct: 94 },
    { day: 'Sun', pct: 96 },
    { day: 'Mon', pct: 91 },
    { day: 'Tue', pct: 95 },
    { day: 'Wed', pct: 89 },
    { day: 'Thu', pct: 97 },
  ];

  return (
    <div className="space-y-6">
      {/* Top Executive Header & Sub-Navigation */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-soft islamic-card-border flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
            Super Admin & Mohtamim Portal
          </span>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-1">
            {isRtl
              ? 'دارالہدیٰ انتظامیہ، طلباء رجسٹریشن اور فیس مینجمنٹ'
              : 'Madrassa Operations, Student Registration & Fee Billing'}
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'overview', label: isRtl ? 'مجموعی جائزہ' : 'Analytics Overview' },
            { id: 'students', label: isRtl ? 'طلباء رجسٹریشن' : `Students (${students.length})` },
            { id: 'teachers', label: isRtl ? 'اساتذہ و تنخواہیں' : `Teachers (${teachers.length})` },
            { id: 'fees', label: isRtl ? 'فیس واؤچرز' : `Fee Vouchers (${invoices.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setAdminTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                adminTab === tab.id
                  ? 'bg-emerald-800 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 shadow-soft islamic-card-border flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Enrolled Students
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              {students.length}
            </div>
            <span className="text-xs text-emerald-700 font-semibold">
              Across {classes.length} Active Halqat
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-soft islamic-card-border flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Completed Huffaz (حفاظ کرام)
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-1">
              {analytics?.totalHuffaz || 1}
            </div>
            <span className="text-xs text-amber-700 font-semibold">
              30/30 Juz Certified + 2 in Final Para
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
            <GraduationCap className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-soft islamic-card-border flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Daily Attendance Rate
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-1">
              {analytics?.attendanceRate || 92}%
            </div>
            <span className="text-xs text-slate-500">Fajr Halqa Check-in Verified</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-soft islamic-card-border flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Monthly Fee Collection
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              PKR {(analytics?.totalRevenueCollected || 12000).toLocaleString()}
            </div>
            <span className="text-xs text-emerald-700 font-semibold">
              {collectionPct}% Collected • PKR {(analytics?.pendingRevenue || 7500).toLocaleString()}{' '}
              Pending
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
            <Wallet className="w-6 h-6" />
          </div>
        </div>
      </div>

      {adminTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Weekly Attendance Graph */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-6 shadow-soft islamic-card-border">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Weekly Halqa Attendance Analytics
                </h3>
                <p className="text-xs text-slate-500">
                  Percentage of students present across Morning & Evening shifts
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full">
                Avg: 93.7%
              </span>
            </div>

            <div className="grid grid-cols-6 gap-4 items-end h-44 pt-4 px-2">
              {weeklyAttendanceBars.map((b) => (
                <div key={b.day} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-xs font-extrabold text-emerald-800">{b.pct}%</span>
                  <div
                    style={{ height: `${b.pct}%` }}
                    className="w-full max-w-[44px] rounded-t-xl bg-gradient-to-t from-emerald-900 to-emerald-600 shadow-sm"
                  />
                  <span className="text-xs font-bold text-slate-500">{b.day}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Revenue Collection & Halqa Summary */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-6 shadow-soft islamic-card-border space-y-5">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Revenue & Fee Collection Status
              </h3>
              <p className="text-xs text-slate-500">November 2026 Monthly Billing Cycle</p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-600">Collected Revenue</span>
                <span className="text-emerald-800">{collectionPct}%</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div
                  style={{ width: `${collectionPct}%` }}
                  className="h-full bg-emerald-700 rounded-full"
                />
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Active Classes / Batches
              </h4>
              {classes.map((cls) => (
                <div
                  key={cls._id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-900">
                      {cls.code} — {isRtl ? cls.nameUrdu : cls.name}
                    </div>
                    <div className="text-slate-500 mt-0.5">Ustad: {cls.teacherName}</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 font-bold">
                    {cls.schedule?.shift?.split(' ')[0]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {adminTab === 'students' && (
        <div className="bg-white rounded-2xl p-6 shadow-soft islamic-card-border space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Student Registration & Profile Directory
              </h3>
              <p className="text-xs text-slate-500">
                Manage student admissions, guardian contacts, DOB, and current Juz placement
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowStudentModal(true)}
              className="inline-flex items-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm"
            >
              <UserPlus className="w-4 h-4 text-amber-300" /> + Register New Student
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-3 text-start">Admission No</th>
                  <th className="py-3 px-3 text-start">Student Name</th>
                  <th className="py-3 px-3 text-start">Father's Name</th>
                  <th className="py-3 px-3 text-start">Contact / WhatsApp</th>
                  <th className="py-3 px-3 text-start">DOB & Admission</th>
                  <th className="py-3 px-3 text-start">Hifz Progress</th>
                  <th className="py-3 px-3 text-start">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((stu) => (
                  <tr key={stu._id} className="hover:bg-slate-50">
                    <td className="py-3 px-3 font-mono font-bold text-emerald-800">
                      {stu.admissionNo}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{stu.fullName}</div>
                      <div className="font-urdu text-xs text-slate-500">{stu.fullNameUrdu}</div>
                    </td>
                    <td className="py-3 px-3 text-slate-700">{stu.fatherName}</td>
                    <td className="py-3 px-3 font-mono text-xs text-slate-600">
                      {stu.contactPhone}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-500">
                      <div>DOB: {String(stu.dateOfBirth).slice(0, 10)}</div>
                      <div>Adm: {String(stu.admissionDate).slice(0, 10)}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-bold text-emerald-800">
                        {stu.hifzProgress?.completedJuzCount}/30 Juz
                      </span>
                      <div className="text-xs text-slate-500">
                        Surah {stu.hifzProgress?.currentSurahName}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          stu.status.includes('Completed')
                            ? 'bg-amber-100 text-amber-900 border border-amber-300'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {stu.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {adminTab === 'teachers' && (
        <div className="bg-white rounded-2xl p-6 shadow-soft islamic-card-border space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Asatiza (Teacher) Management & Payroll
              </h3>
              <p className="text-xs text-slate-500">
                Assign Halqat/Classes, verify Ijazah qualifications, and manage monthly salaries
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowTeacherModal(true)}
              className="inline-flex items-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl"
            >
              <PlusCircle className="w-4 h-4 text-amber-300" /> + Add Teacher (Ustad)
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {teachers.map((ustad) => {
              const assignedClass = classes.find((c) => c.teacherId === ustad._id);
              return (
                <div
                  key={ustad._id}
                  className="p-5 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-extrabold text-slate-900">{ustad.fullName}</h4>
                      <p className="font-urdu text-sm text-emerald-900">{ustad.fullNameUrdu}</p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                      {ustad.teacherProfile?.employmentStatus || 'Active'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">{ustad.teacherProfile?.qualification}</p>
                  <div className="pt-2 border-t border-slate-200 text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Assigned Halqa:</span>
                      <span className="font-bold text-slate-800">
                        {assignedClass?.code || 'HIFZ-General'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Monthly Salary:</span>
                      <span className="font-extrabold text-emerald-800">
                        PKR {(ustad.teacherProfile?.monthlySalary || 42000).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {adminTab === 'fees' && (
        <div className="bg-white rounded-2xl p-6 shadow-soft islamic-card-border space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Fee Management & Monthly Voucher System
              </h3>
              <p className="text-xs text-slate-500">
                Generate monthly fee vouchers and track Paid / Unpaid / Overdue status
              </p>
            </div>
            <button
              type="button"
              onClick={() => onGenerateVouchers({ billingMonth: 'December 2026' })}
              className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold px-4 py-2.5 rounded-xl shadow-sm transition"
            >
              <Receipt className="w-4 h-4" /> Generate Next Month Fee Vouchers
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-3 text-start">Voucher #</th>
                  <th className="py-3 px-3 text-start">Student</th>
                  <th className="py-3 px-3 text-start">Billing Month</th>
                  <th className="py-3 px-3 text-start">Amount (PKR)</th>
                  <th className="py-3 px-3 text-start">Due Date</th>
                  <th className="py-3 px-3 text-start">Status</th>
                  <th className="py-3 px-3 text-start">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => (
                  <tr key={inv._id} className="hover:bg-slate-50">
                    <td className="py-3 px-3 font-mono font-bold text-slate-800">
                      {inv.voucherNumber}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{inv.studentName}</div>
                      <div className="text-xs text-slate-500">{inv.admissionNo}</div>
                    </td>
                    <td className="py-3 px-3 text-slate-700">{inv.billingMonth}</td>
                    <td className="py-3 px-3 font-extrabold text-slate-900">
                      PKR {inv.totalAmount.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-500">{inv.dueDate}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          inv.status === 'Paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : inv.status === 'Overdue'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        {inv.status !== 'Paid' && (
                          <button
                            type="button"
                            onClick={() => onPayInvoice(inv._id)}
                            className="px-3 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
                          >
                            Mark Paid
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setSelectedVoucher(inv)}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1"
                        >
                          <Printer className="w-3 h-3" /> Voucher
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

      {/* Student Registration Modal */}
      {showStudentModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateStudent}
            className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-emerald-200 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-extrabold text-slate-900">
                New Student Admission & Hifz Registration
              </h3>
              <button
                type="button"
                onClick={() => setShowStudentModal(false)}
                className="text-xs font-bold text-slate-500 px-2.5 py-1 rounded-lg bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Student Name (English)</label>
                <input
                  required
                  value={stuForm.fullName}
                  onChange={(e) => setStuForm({ ...stuForm, fullName: e.target.value })}
                  placeholder="e.g., Muhammad Bilal"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">طالب علم کا نام (اردو)</label>
                <input
                  dir="rtl"
                  value={stuForm.fullNameUrdu}
                  onChange={(e) => setStuForm({ ...stuForm, fullNameUrdu: e.target.value })}
                  placeholder="محمد بلال"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 font-urdu"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Father's Name</label>
                <input
                  required
                  value={stuForm.fatherName}
                  onChange={(e) => setStuForm({ ...stuForm, fatherName: e.target.value })}
                  placeholder="Guardian Name"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Parent WhatsApp Contact</label>
                <input
                  required
                  value={stuForm.contactPhone}
                  onChange={(e) => setStuForm({ ...stuForm, contactPhone: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={stuForm.dateOfBirth}
                  onChange={(e) => setStuForm({ ...stuForm, dateOfBirth: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Starting Juz / Para</label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={stuForm.currentJuz}
                  onChange={(e) => setStuForm({ ...stuForm, currentJuz: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 font-bold"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowStudentModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-emerald-800 text-white text-xs font-bold"
              >
                Complete Registration
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Teacher Registration Modal */}
      {showTeacherModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateTeacher}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-emerald-200 space-y-4 text-xs"
          >
            <h3 className="text-base font-extrabold text-slate-900">
              Appoint New Teacher (Ustad)
            </h3>
            <div className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Ustad Full Name</label>
                <input
                  required
                  value={teacherForm.fullName}
                  onChange={(e) => setTeacherForm({ ...teacherForm, fullName: e.target.value })}
                  placeholder="Qari Ahmad Raza"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Qualification / Ijazah</label>
                <input
                  value={teacherForm.qualification}
                  onChange={(e) =>
                    setTeacherForm({ ...teacherForm, qualification: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Monthly Salary (PKR)</label>
                <input
                  type="number"
                  value={teacherForm.monthlySalary}
                  onChange={(e) =>
                    setTeacherForm({ ...teacherForm, monthlySalary: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 font-bold"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowTeacherModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-emerald-800 text-white font-bold"
              >
                Save Teacher
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Printable Fee Voucher Preview Modal */}
      {selectedVoucher && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border-2 border-emerald-800 space-y-4 text-xs">
            <div className="text-center border-b border-slate-200 pb-3">
              <p className="font-arabic text-xl text-emerald-900">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>
              <h3 className="text-base font-extrabold text-slate-900 mt-1">
                DAR-UL-HUDA MADRASSA — FEE VOUCHER
              </h3>
              <p className="text-slate-500">Voucher #{selectedVoucher.voucherNumber}</p>
            </div>
            <div className="space-y-2 bg-slate-50 p-4 rounded-2xl">
              <div className="flex justify-between">
                <span>Student:</span>
                <strong>{selectedVoucher.studentName}</strong>
              </div>
              <div className="flex justify-between">
                <span>Billing Month:</span>
                <strong>{selectedVoucher.billingMonth}</strong>
              </div>
              <div className="flex justify-between">
                <span>Due Date:</span>
                <strong>{selectedVoucher.dueDate}</strong>
              </div>
              <div className="flex justify-between text-sm pt-2 border-t border-slate-200">
                <span>Total Payable:</span>
                <strong className="text-emerald-800">
                  PKR {selectedVoucher.totalAmount.toLocaleString()}
                </strong>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedVoucher(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 font-bold"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-emerald-800 text-white font-bold"
              >
                Print Voucher
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
