import React, { useState, useEffect } from 'react';
import {
  Building2,
  CheckCircle2,
  PauseCircle,
  Trash2,
  Megaphone,
  Activity,
  ShieldCheck,
  Send,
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
import { tr } from '../../utils/i18n';

export default function SuperAdminDashboard({ lang = 'ur' }) {
  const [madrassas, setMadrassas] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loadData = async () => {
    const [madRes, anaRes] = await Promise.all([
      api.get('/super-admin/madrassas'),
      api.get('/super-admin/analytics'),
    ]);
    setMadrassas(madRes.data.madrassas);
    setAnalytics(anaRes.data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (id, status) => {
    setBusyId(id);
    await api.patch(`/super-admin/madrassas/${id}/status`, { status });
    await loadData();
    setBusyId(null);
  };

  const handlePlanChange = async (id, subscriptionPlan) => {
    await api.patch(`/super-admin/madrassas/${id}/plan`, { subscriptionPlan });
    await loadData();
  };

  const handleDeleteTenant = async (id) => {
    await api.delete(`/super-admin/madrassas/${id}`);
    await loadData();
  };

  const handleBroadcast = async (e) => {
    e.preventDefault();
    if (!title || !message) return;
    await api.post('/super-admin/announcements', { title, message, targetRole: 'ALL' });
    setTitle('');
    setMessage('');
    await loadData();
  };

  const chartData = madrassas.map((m) => ({
    name: m.name.split(' ').slice(0, 2).join(' '),
    Students: m.studentCount || 0,
    Teachers: m.teacherCount || 0,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="apple-emerald-gloss rounded-[32px] p-6 sm:p-8 text-white shadow-2xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[#f5f5f5] border-2 border-amber-300/60 shrink-0 shadow-lg">
            <img
              src="/assets/3d/madrassa-mosque-3d.png"
              alt="Super Admin 3D"
              className="w-full h-full object-cover scale-110"
            />
          </div>
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-amber-400/20 text-amber-300 px-3 py-1 rounded-full border border-amber-300/30">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>
                {tr(lang, 'Platform Super Admin', 'سپر ایڈمن کنٹرول سینٹر', 'الإدارة العامة للمنصة')}
              </span>
            </span>
            <h2 className="text-xl sm:text-3xl font-extrabold mt-1.5">
              {tr(
                lang,
                'Approve Registered Madaris & Manage Platform',
                'نئے رجسٹر شدہ مدارس کی منظوری اور پلیٹ فارم کنٹرول',
                'اعتماد المدارس المسجلة وإدارة المنصة'
              )}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-white/15 px-4 py-2.5 rounded-2xl border border-white/20 text-xs sm:text-sm font-extrabold">
          <Activity className="w-4 h-4 text-emerald-300" />
          <span>
            {tr(lang, 'System Status:', 'سسٹم اسٹیٹس:', 'حالة النظام:')}{' '}
            <strong className="text-amber-300">99.98%</strong>
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: tr(lang, 'Total Madaris', 'کل رجسٹرڈ مدارس', 'إجمالي المدارس'),
            value: analytics?.totalMadaris || 0,
            sub: `${analytics?.activeMadaris || 0} ${tr(lang, 'Active', 'فعال', 'نشط')} • ${
              analytics?.pendingMadaris || 0
            } ${tr(lang, 'Pending', 'زیرِ التواء', 'بانتظار الاعتماد')}`,
          },
          {
            label: tr(lang, 'Total Students', 'کل طلباء کی تعداد', 'إجمالي الطلاب'),
            value: analytics?.totalStudents || 0,
            sub: tr(lang, 'Across all Madaris', 'تمام مدارس میں زیرِ تعلیم', 'في جميع المدارس'),
          },
          {
            label: tr(lang, 'Total Teachers', 'کل اساتذہ کرام', 'إجمالي المعلمين'),
            value: analytics?.totalTeachers || 0,
            sub: tr(lang, 'Verified Asatiza', 'مستند قراء و اساتذہ', 'معلمون معتمدون'),
          },
          {
            label: tr(lang, 'Quran Self-Learners', 'فری قرآن لرنرز', 'المتعلمون الذاتيون'),
            value: analytics?.totalPublicLearners || 0,
            sub: `${analytics?.totalHifzLogs || 0} ${tr(
              lang,
              'Lessons Recorded',
              'اسباق کا ریکارڈ',
              'سجل تسميع'
            )}`,
          },
        ].map((kpi) => (
          <div key={kpi.label} className="apple-glass rounded-[28px] p-5">
            <div className="text-xs sm:text-sm font-extrabold text-slate-500">{kpi.label}</div>
            <div className="text-3xl font-extrabold text-emerald-950 mt-1">{kpi.value}</div>
            <div className="text-xs text-emerald-800 font-bold mt-1">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Tenant Approvals Table */}
      <div className="apple-glass rounded-[32px] p-5 sm:p-7 space-y-4">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-emerald-700" />
            <span>
              {tr(
                lang,
                'Registered Madaris & One-Click Approval',
                'رجسٹرڈ مدارس کی فہرست اور منظوری (Approve)',
                'قائمة المدارس المسجلة والاعتماد'
              )}
            </span>
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-start border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-extrabold text-slate-500">
                <th className="py-3 px-3 text-start whitespace-nowrap">
                  {tr(lang, 'Madrassa Name', 'مدرسہ کا نام', 'اسم المدرسة')}
                </th>
                <th className="py-3 px-3 text-start whitespace-nowrap">
                  {tr(lang, 'Contact & Address', 'رابطہ اور پتہ', 'التواصل والعنوان')}
                </th>
                <th className="py-3 px-3 text-start whitespace-nowrap">
                  {tr(lang, 'Students & Teachers', 'طلباء و اساتذہ', 'الطلاب والمعلمون')}
                </th>
                <th className="py-3 px-3 text-start whitespace-nowrap">
                  {tr(lang, 'Plan', 'پیکیج', 'الباقة')}
                </th>
                <th className="py-3 px-3 text-start whitespace-nowrap">
                  {tr(lang, 'Status', 'حالت', 'الحالة')}
                </th>
                <th className="py-3 px-3 text-start whitespace-nowrap">
                  {tr(lang, 'Actions', 'کارروائی', 'الإجراءات')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70">
              {madrassas.map((m) => (
                <tr key={m._id} className="hover:bg-white/60">
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <div className="font-extrabold text-slate-900">{m.name}</div>
                    <div className="font-urdu text-xs text-emerald-800">{m.nameUrdu}</div>
                  </td>
                  <td className="py-3.5 px-3 text-xs text-slate-600 whitespace-nowrap">
                    <div>
                      {m.email} • {m.phone}
                    </div>
                    <div className="text-slate-400">{m.address}</div>
                  </td>
                  <td className="py-3.5 px-3 text-xs font-bold whitespace-nowrap">
                    <div>
                      {m.studentCount} {tr(lang, 'Students', 'طلباء', 'طالب')}
                    </div>
                    <div className="text-slate-500">
                      {m.teacherCount} {tr(lang, 'Teachers', 'اساتذہ', 'معلم')}
                    </div>
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <select
                      value={m.subscriptionPlan}
                      onChange={(e) => handlePlanChange(m._id, e.target.value)}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-extrabold"
                    >
                      <option value="FREE_TRIAL">FREE_TRIAL</option>
                      <option value="PRO">PRO</option>
                      <option value="ENTERPRISE">ENTERPRISE</option>
                    </select>
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-extrabold whitespace-nowrap ${
                        m.status === 'ACTIVE'
                          ? 'bg-emerald-100 text-emerald-800'
                          : m.status === 'PENDING'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {m.status === 'ACTIVE'
                        ? tr(lang, 'ACTIVE', 'منظور شدہ', 'نشط')
                        : m.status === 'PENDING'
                        ? tr(lang, 'PENDING', 'منظوری باقی', 'قيد الانتظار')
                        : m.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <div className="flex items-center gap-2 flex-nowrap">
                      {m.status !== 'ACTIVE' && (
                        <button
                          type="button"
                          disabled={busyId === m._id}
                          onClick={() => handleStatusChange(m._id, 'ACTIVE')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl apple-btn-emerald text-xs font-extrabold whitespace-nowrap"
                        >
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>{tr(lang, 'Approve', 'منظور کریں', 'اعتماد')}</span>
                        </button>
                      )}
                      {m.status === 'ACTIVE' && (
                        <button
                          type="button"
                          disabled={busyId === m._id}
                          onClick={() => handleStatusChange(m._id, 'SUSPENDED')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold whitespace-nowrap"
                        >
                          <PauseCircle className="w-4 h-4 shrink-0" />
                          <span>{tr(lang, 'Suspend', 'معطل کریں', 'إيقاف مؤقت')}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteTenant(m._id)}
                        className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 shrink-0"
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

      {/* Bottom Grid: Recharts Distribution & Global Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 apple-glass rounded-[32px] p-6">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mb-4">
            {tr(
              lang,
              'Madaris Enrollment Overview',
              'مدارس میں طلباء اور اساتذہ کا گراف',
              'إحصائيات الطلاب والمعلمين في المدارس'
            )}
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="Students" fill="#065f46" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Teachers" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 apple-glass rounded-[32px] p-6 space-y-4">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-amber-600" />
            <span>
              {tr(
                lang,
                'Send Announcement to All Madaris',
                'تمام مدارس کے لیے اہم اعلان جاری کریں',
                'إرسال تعميم لجميع المدارس'
              )}
            </span>
          </h3>
          <form onSubmit={handleBroadcast} className="space-y-3 text-xs sm:text-sm">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={tr(
                lang,
                'Announcement Title',
                'اعلان کا عنوان لکھیں',
                'عنوان التعميم'
              )}
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 font-bold"
            />
            <textarea
              required
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={tr(
                lang,
                'Write message for all Principals & Teachers...',
                'تمام مہتمم حضرات اور اساتذہ کے لیے پیغام لکھیں...',
                'اكتب نص الرسالة لجميع المدارس...'
              )}
              className="w-full rounded-2xl border border-slate-200 bg-white p-3.5"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl apple-btn-emerald font-extrabold"
            >
              <Send className="w-4 h-4 text-amber-300" />
              <span>
                {tr(lang, 'Send Announcement', 'اعلان شائع کریں', 'نشر التعميم')}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
