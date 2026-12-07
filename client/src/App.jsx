import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ShieldCheck,
  Building2,
  BookOpen,
  LayoutDashboard,
  Compass,
  Globe,
  LogOut,
  Megaphone,
  Loader2,
  Smartphone,
  Download,
  X,
  HelpCircle,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Award,
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import api from './services/api';
import { tr } from './utils/i18n';
import AuthPortal from './pages/auth/AuthPortal';
import SuperAdminDashboard from './pages/superAdmin/SuperAdminDashboard';
import MadrassaAdminDashboard from './pages/madrassaAdmin/MadrassaAdminDashboard';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import ParentDashboard from './pages/parent/ParentDashboard';
import InteractiveQuranPortal from './pages/quranPortal/InteractiveQuranPortal';
import NamazAzkarHub from './pages/islamicHub/NamazAzkarHub';
import AhadithPortal from './pages/ahadith/AhadithPortal';

function MainShell() {
  const { user, tenant, announcements, loading, logout } = useAuth();
  const { t, i18n } = useTranslation();
  const [lang, setLang] = useState('ur');
  const [activeTab, setActiveTab] = useState('home');
  const [adminViewMode, setAdminViewMode] = useState('admin'); // 'admin' | 'teacher' | 'parent'
  const [quranTarget, setQuranTarget] = useState(null);
  const [guestQuranOpen, setGuestQuranOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [showPassModal, setShowPassModal] = useState(false);
  const [passForm, setPassForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passMsg, setPassMsg] = useState('');
  const [passErr, setPassErr] = useState('');
  const [passBusy, setPassBusy] = useState(false);
  const [isInstalled, setIsInstalled] = useState(() => {
    try {
      return (
        localStorage.getItem('hifz_app_installed') === 'true' ||
        window.matchMedia('(display-mode: standalone)').matches
      );
    } catch {
      return false;
    }
  });

  useEffect(() => {
    i18n.changeLanguage(lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
  }, [lang, i18n]);

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
      try {
        localStorage.setItem('hifz_app_installed', 'true');
      } catch {}
    }
    const handler = (e) => {
      setDeferredPrompt(e);
    };
    const installedHandler = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      try {
        localStorage.setItem('hifz_app_installed', 'true');
      } catch {}
    };
    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', installedHandler);
    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('appinstalled', installedHandler);
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    if (user.role === 'PUBLIC_LEARNER') setActiveTab('quran');
    else setActiveTab('home');
  }, [user?._id, user?.role]);

  /**
   * Automatically downloads the Android APK file AND prompts native install if available,
   * then hides the Install button on this device so it doesn't show again once downloaded.
   */
  const handleInstallPwa = async () => {
    // 1. Trigger automatic Android APK file download
    const link = document.createElement('a');
    link.href = '/HifzTracker-Android.apk';
    link.download = 'HifzTracker-Android.apk';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // 2. Also trigger native PWA install prompt if browser supports it
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        await deferredPrompt.userChoice;
      } catch {}
      setDeferredPrompt(null);
    }

    // 3. Mark installed on this device so the install button hides automatically
    setIsInstalled(true);
    try {
      localStorage.setItem('hifz_app_installed', 'true');
    } catch {}
  };

  const handleChangeMyPassword = async (e) => {
    e.preventDefault();
    setPassErr('');
    setPassMsg('');
    if (passForm.newPassword !== passForm.confirmPassword) {
      setPassErr(
        tr(
          lang,
          'New password and confirm password do not match.',
          'نیا پاس ورڈ اور تصدیقی پاس ورڈ ایک جیسے نہیں ہیں۔',
          'كلمة المرور الجديدة وتأكيدها غير متطابقين.'
        )
      );
      return;
    }
    setPassBusy(true);
    try {
      await api.post('/auth/change-password', {
        currentPassword: passForm.currentPassword,
        newPassword: passForm.newPassword,
      });
      setPassMsg(
        tr(
          lang,
          'Your password has been updated securely!',
          'آپ کا نیا پاس ورڈ کامیابی سے محفوظ ہو گیا ہے!',
          'تم تحديث كلمة المرور الخاصة بك بنجاح!'
        )
      );
      setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => {
        setShowPassModal(false);
        setPassMsg('');
      }, 1500);
    } catch (err) {
      setPassErr(
        err.response?.data?.error ||
          tr(
            lang,
            'Could not change password.',
            'پاس ورڈ تبدیل نہیں ہو سکا، موجودہ پاس ورڈ چیک کریں۔',
            'تعذر تغيير كلمة المرور.'
          )
      );
    } finally {
      setPassBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="apple-glass rounded-3xl p-8 flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-emerald-700 animate-spin" />
          <p className="text-sm font-bold text-slate-700">
            {tr(lang, 'Loading Portal...', 'پورٹل لوڈ ہو رہا ہے...', 'جاري تحميل المنصة...')}
          </p>
        </div>
      </div>
    );
  }

  const getNavItems = () => {
    const homeLabel = !user
      ? tr(lang, 'Home', 'پورٹل', 'الرئيسية')
      : user.role === 'SUPER_ADMIN'
      ? tr(lang, 'Admin', 'مدارس کنٹرول', 'الإدارة')
      : user.role === 'MADRASSA_ADMIN'
      ? tr(lang, 'Madrassa', 'مدرسہ پورٹل', 'المدرسة')
      : user.role === 'TEACHER'
      ? tr(lang, 'Sabq', 'سبق و حاضری', 'التسميع')
      : user.role === 'PARENT'
      ? tr(lang, 'Child', 'بچے کا ریکارڈ', 'ابني')
      : tr(lang, 'Home', 'پورٹل', 'الرئيسية');

    return [
      {
        id: 'home',
        label: homeLabel,
        icon: user?.role === 'SUPER_ADMIN' ? ShieldCheck : LayoutDashboard,
      },
      {
        id: 'namaz',
        label: tr(lang, 'Prayer', 'نماز و قبلہ', 'الصلاة'),
        icon: Compass,
      },
      {
        id: 'quran',
        label: tr(lang, 'Quran', 'قرآن پاک', 'القرآن'),
        icon: BookOpen,
      },
      {
        id: 'ahadith',
        label: tr(lang, 'Ahadith', 'احادیث', 'الأحاديث'),
        icon: Award,
      },
      {
        id: 'tasbeeh',
        label: tr(lang, 'Tasbih & Azkar', 'تسبیح و دعا', 'الأذكار'),
        icon: Sparkles,
      },
    ];
  };

  const navItems = getNavItems();

  return (
    <div className="min-h-screen flex flex-col text-slate-900 pb-24 md:pb-10">
      {/* Top Glossy Islamic Bismillah Bar */}
      <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-emerald-950 text-emerald-100 text-xs py-2 px-4 border-b border-amber-400/25 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
            <span>
              {tenant
                ? lang === 'ur' && tenant.nameUrdu
                  ? tenant.nameUrdu
                  : tenant.name
                : tr(
                    lang,
                    'Dar-ul-Huda Smart Quran & Madrassa System',
                    'دارالہدیٰ سمارٹ قرآن و مدرسہ سسٹم',
                    'نظام دار الهدى الذكي للقرآن والمدارس'
                  )}
            </span>
          </div>
          <p className="font-arabic text-lg sm:text-xl text-amber-300 tracking-wide drop-shadow">
            بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
          </p>
          <div className="hidden sm:flex items-center gap-2 text-xs text-emerald-200">
            {user ? (
              <span>
                {tr(lang, 'Welcome,', 'خوش آمدید،', 'مرحباً بك،')}{' '}
                <strong className="text-amber-300">
                  {lang === 'ur' && user.nameUrdu ? user.nameUrdu : user.name}
                </strong>
              </span>
            ) : (
              <span>
                {tr(
                  lang,
                  '100% Verified 114 Surahs & 30 Paras',
                  '100% مستند 114 سورتیں اور 30 سپارے',
                  '١١٤ سورة و ٣٠ جزءاً معتمداً ١٠٠٪'
                )}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Apple Glossy Sticky Header — Single Row Compact Layout with Icon Controls */}
      <header className="sticky top-0 z-40 apple-glass border-b border-white/80">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2 flex-nowrap">
          {/* Brand Logo (True Transparent 3D Squircle SVG - Zero White Box!) */}
          <div className="flex items-center gap-2.5 min-w-0">
            {tenant?.logoUrl ? (
              <img
                src={tenant.logoUrl}
                alt="Logo"
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl object-cover border-2 border-amber-300 shadow-md shrink-0"
              />
            ) : (
              <img
                src="/assets/3d/app-logo-3d.svg"
                alt="Dar-ul-Huda Logo"
                className="w-10 h-10 sm:w-11 sm:h-11 object-contain drop-shadow-md shrink-0"
              />
            )}
            <div className="min-w-0">
              <h1 className="text-sm sm:text-lg font-extrabold tracking-tight text-emerald-950 truncate">
                {tenant
                  ? lang === 'ur' && tenant.nameUrdu
                    ? tenant.nameUrdu
                    : tenant.name
                  : t('appTitle')}
              </h1>
              <p className="text-[11px] sm:text-xs font-semibold text-emerald-700 truncate">
                {user ? t(`roles.${user.role}`) : t('appSubtitle')}
              </p>
            </div>
          </div>

          {/* Desktop Universal 5-Tab Apple Pill Navigation (Shown for ALL Users) */}
          <nav className="hidden lg:flex items-center gap-1.5 bg-slate-200/70 backdrop-blur-md p-1 rounded-2xl border border-white shrink-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setGuestQuranOpen(false);
                    setActiveTab(item.id);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                    isActive
                      ? 'apple-btn-emerald shadow-md'
                      : 'text-slate-700 hover:text-emerald-950 hover:bg-white/80'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-300' : 'text-emerald-700'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Sleek Icon-Only Buttons Sitting on the Same Row Next to App Name */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowGuideModal(true)}
              title={tr(lang, 'How to Use', 'طریقہ کار', 'طريقة الاستخدام')}
              aria-label={tr(lang, 'How to Use', 'طریقہ کار', 'طريقة الاستخدام')}
              className="w-9 h-9 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 flex items-center justify-center transition shadow-sm shrink-0"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            {!isInstalled && (
              <button
                type="button"
                onClick={handleInstallPwa}
                title={tr(lang, 'Download Android APK', 'اینڈرائیڈ ایپ ڈاؤن لوڈ', 'تحميل تطبيق أندرويد')}
                aria-label={tr(lang, 'Download Android APK', 'اینڈرائیڈ ایپ ڈاؤن لوڈ', 'تحميل تطبيق أندرويد')}
                className="w-9 h-9 rounded-xl apple-btn-gold flex items-center justify-center shrink-0"
              >
                <Download className="w-4 h-4" />
              </button>
            )}

            {/* Icon-Only Language Switcher with Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowLangMenu((v) => !v)}
                title={tr(lang, 'Change Language', 'زبان تبدیل کریں', 'تغيير اللغة')}
                aria-label={tr(lang, 'Change Language', 'زبان تبدیل کریں', 'تغيير اللغة')}
                className="w-9 h-9 rounded-xl bg-white hover:bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center justify-center shadow-sm transition shrink-0"
              >
                <Globe className="w-4 h-4 text-emerald-800" />
              </button>

              {showLangMenu && (
                <div className="absolute end-0 mt-2 w-32 rounded-2xl apple-glass border border-emerald-200 shadow-2xl p-1.5 z-50 space-y-1">
                  {[
                    { code: 'ur', label: 'اردو' },
                    { code: 'ar', label: 'عربي' },
                    { code: 'en', label: 'English' },
                  ].map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => {
                        setLang(l.code);
                        setShowLangMenu(false);
                      }}
                      className={`w-full px-3 py-1.5 rounded-xl text-xs font-extrabold text-start transition ${
                        lang === l.code
                          ? 'apple-btn-emerald text-white shadow-sm'
                          : 'text-slate-700 hover:bg-emerald-50'
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {user && (
              <button
                type="button"
                onClick={() => {
                  setPassErr('');
                  setPassMsg('');
                  setShowPassModal(true);
                }}
                title={tr(lang, 'Change My Password', 'اپنا پاس ورڈ تبدیل کریں', 'تغيير كلمة المرور')}
                aria-label={tr(lang, 'Change My Password', 'اپنا پاس ورڈ تبدیل کریں', 'تغيير كلمة المرور')}
                className="w-9 h-9 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 flex items-center justify-center transition shadow-sm shrink-0"
              >
                <KeyRound className="w-4 h-4" />
              </button>
            )}

            {user ? (
              <button
                type="button"
                onClick={logout}
                title={tr(lang, 'Log Out', 'باہر نکلیں', 'خروج')}
                aria-label={tr(lang, 'Log Out', 'باہر نکلیں', 'خروج')}
                className="w-9 h-9 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 flex items-center justify-center transition shadow-sm shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            ) : guestQuranOpen ? (
              <button
                type="button"
                onClick={() => setGuestQuranOpen(false)}
                title={tr(lang, 'Portal Sign In', 'واپس لاگ ان پورٹل', 'العودة لتسجيل الدخول')}
                className="w-9 h-9 rounded-xl apple-btn-emerald flex items-center justify-center transition shrink-0"
              >
                <LayoutDashboard className="w-4 h-4 text-amber-300" />
              </button>
            ) : null}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        className={`flex-1 w-full mx-auto pt-3 sm:pt-5 space-y-5 ${
          activeTab === 'quran' || activeTab === 'ahadith' || (!user && guestQuranOpen)
            ? 'max-w-[100vw] px-1 sm:px-3'
            : 'max-w-7xl px-2.5 sm:px-6'
        }`}
      >
        {user && announcements.length > 0 && user.role !== 'PUBLIC_LEARNER' && (
          <div className="apple-glass rounded-2xl px-5 py-3 flex items-center gap-3 text-xs sm:text-sm text-amber-950 border-amber-300/60">
            <Megaphone className="w-5 h-5 text-amber-600 shrink-0" />
            <div className="truncate">
              <strong>
                {tr(lang, 'Important Announcement:', 'اہم اعلان:', 'إعلان هام:')}
              </strong>{' '}
              {announcements[0].title} — {announcements[0].message}
            </div>
          </div>
        )}

        {activeTab === 'namaz' ? (
          <NamazAzkarHub
            lang={lang}
            initialSection="namaz"
            onOpenQuran={() => setActiveTab('quran')}
            onOpenAhadith={() => setActiveTab('ahadith')}
            onOpenPortalHome={() => setActiveTab('home')}
          />
        ) : activeTab === 'tasbeeh' ? (
          <NamazAzkarHub
            lang={lang}
            initialSection="tasbeeh"
            onOpenQuran={() => setActiveTab('quran')}
            onOpenAhadith={() => setActiveTab('ahadith')}
            onOpenPortalHome={() => setActiveTab('home')}
          />
        ) : activeTab === 'ahadith' ? (
          <AhadithPortal lang={lang} />
        ) : activeTab === 'quran' || (!user && guestQuranOpen) ? (
          <InteractiveQuranPortal lang={lang} initialTarget={quranTarget} />
        ) : !user ? (
          <AuthPortal
            lang={lang}
            onInstallPwa={handleInstallPwa}
            isInstalled={isInstalled}
            onOpenGuide={() => setShowGuideModal(true)}
            onOpenGuestQuran={() => setActiveTab('quran')}
          />
        ) : user.role === 'SUPER_ADMIN' ? (
          <SuperAdminDashboard lang={lang} />
        ) : user.role === 'MADRASSA_ADMIN' ? (
          <div className="space-y-4">
            {/* Compact Principal Role Switcher Bar */}
            <div className="apple-glass rounded-2xl p-1.5 inline-flex flex-wrap gap-1.5">
              {[
                {
                  id: 'admin',
                  label: tr(lang, 'Principal Dashboard', 'مہتمم کنٹرول ڈیش بورڈ', 'لوحة مدير المدرسة'),
                },
                {
                  id: 'teacher',
                  label: tr(lang, 'Teacher Sabq View', 'استاد ڈیش بورڈ (سبق و حاضری)', 'لوحة المعلم'),
                },
                {
                  id: 'parent',
                  label: tr(lang, 'Parent Portal View', 'والدین پورٹل پریویو', 'بوابة ولي الأمر'),
                },
              ].map((mBtn) => (
                <button
                  key={mBtn.id}
                  type="button"
                  onClick={() => setAdminViewMode(mBtn.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition whitespace-nowrap ${
                    adminViewMode === mBtn.id
                      ? 'apple-btn-emerald text-white shadow-sm'
                      : 'text-slate-700 hover:bg-emerald-50'
                  }`}
                >
                  {mBtn.label}
                </button>
              ))}
            </div>

            {adminViewMode === 'teacher' ? (
              <TeacherDashboard lang={lang} onOpenChangePassword={() => setShowPassModal(true)} />
            ) : adminViewMode === 'parent' ? (
              <ParentDashboard
                lang={lang}
                onOpenChangePassword={() => setShowPassModal(true)}
                onOpenQuranAt={(target) => {
                  setQuranTarget(target);
                  setActiveTab('quran');
                }}
              />
            ) : (
              <MadrassaAdminDashboard lang={lang} />
            )}
          </div>
        ) : user.role === 'TEACHER' ? (
          <TeacherDashboard lang={lang} onOpenChangePassword={() => setShowPassModal(true)} />
        ) : user.role === 'PARENT' ? (
          <ParentDashboard
            lang={lang}
            onOpenChangePassword={() => setShowPassModal(true)}
            onOpenQuranAt={(target) => {
              setQuranTarget(target);
              setActiveTab('quran');
            }}
          />
        ) : (
          <InteractiveQuranPortal lang={lang} initialTarget={quranTarget} />
        )}
      </main>

      {/* Clean White 5-Tab Bottom Navigation Bar (Matching User Screenshot!) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-1.5 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        <div className="max-w-lg mx-auto grid grid-cols-5 gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setGuestQuranOpen(false);
                  setActiveTab(item.id);
                }}
                className={`flex flex-col items-center justify-center py-1 px-1 rounded-2xl transition ${
                  isActive
                    ? 'text-emerald-800 font-extrabold'
                    : 'text-slate-500 hover:text-slate-900 font-bold'
                }`}
              >
                <div
                  className={`w-9 h-7 rounded-xl flex items-center justify-center mb-0.5 transition ${
                    isActive ? 'bg-emerald-800 text-amber-300 shadow-sm' : ''
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] sm:text-[11px] truncate max-w-full whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* IN-DASHBOARD CHANGE PASSWORD MODAL FOR TEACHERS, PARENTS & ADMINS */}
      {showPassModal && user && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4">
          <form
            onSubmit={handleChangeMyPassword}
            className="apple-glass rounded-[32px] max-w-md w-full p-6 space-y-4 text-xs sm:text-sm shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-emerald-700" />
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                  {tr(
                    lang,
                    'Change My Account Password',
                    'اپنے اکاؤنٹ کا پاس ورڈ تبدیل کریں',
                    'تغيير كلمة مرور حسابي'
                  )}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPassModal(false)}
                className="p-1.5 rounded-xl bg-slate-100 text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {passErr && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{passErr}</span>
              </div>
            )}

            {passMsg && (
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{passMsg}</span>
              </div>
            )}

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {tr(lang, 'Current Password', 'موجودہ پاس ورڈ', 'كلمة المرور الحالية')}
              </label>
              <input
                required
                type="password"
                value={passForm.currentPassword}
                onChange={(e) => setPassForm({ ...passForm, currentPassword: e.target.value })}
                placeholder={tr(lang, 'Enter current password', 'اپنا موجودہ پاس ورڈ لکھیں', 'أدخل كلمة المرور الحالية')}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {tr(lang, 'New Secret Password', 'نیا خفیہ پاس ورڈ بنائیں', 'كلمة المرور الجديدة')}
              </label>
              <input
                required
                type="password"
                minLength={4}
                value={passForm.newPassword}
                onChange={(e) => setPassForm({ ...passForm, newPassword: e.target.value })}
                placeholder={tr(lang, 'Enter new password', 'نیا پاس ورڈ لکھیں', 'أدخل كلمة المرور الجديدة')}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {tr(lang, 'Confirm New Password', 'نیا پاس ورڈ دوبارہ لکھیں', 'تأكيد كلمة المرور الجديدة')}
              </label>
              <input
                required
                type="password"
                minLength={4}
                value={passForm.confirmPassword}
                onChange={(e) => setPassForm({ ...passForm, confirmPassword: e.target.value })}
                placeholder={tr(lang, 'Re-enter new password', 'نیا پاس ورڈ دوبارہ درج کریں', 'أعد إدخال كلمة المرور الجديدة')}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowPassModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 font-bold"
              >
                {tr(lang, 'Cancel', 'واپس', 'إلغاء')}
              </button>
              <button
                type="submit"
                disabled={passBusy}
                className="px-5 py-2 rounded-xl apple-btn-emerald font-extrabold"
              >
                {passBusy
                  ? tr(lang, 'Saving...', 'محفوظ ہو رہا ہے...', 'جاري الحفظ...')
                  : tr(lang, 'Update Password', 'نیا پاس ورڈ محفوظ کریں', 'حفظ كلمة المرور')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* EASY STEP-BY-STEP VISUAL GUIDE MODAL (Zero Emojis) */}
      {showGuideModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="apple-glass rounded-[32px] max-w-2xl w-full overflow-hidden shadow-2xl my-auto">
            <div className="apple-emerald-gloss p-6 text-white flex items-center justify-between">
              <div className="flex items-center gap-4">
                <img
                  src="/assets/3d/app-logo-3d.svg"
                  alt="Guide"
                  className="w-14 h-14 object-contain"
                />
                <div>
                  <h3 className="text-lg sm:text-xl font-extrabold">
                    {tr(
                      lang,
                      'How to Use This Portal (4 Simple Steps)',
                      'اس ایپ کو استعمال کرنے کا انتہائی آسان طریقہ',
                      'دليل استخدام المنصة في ٤ خطوات بسيطة'
                    )}
                  </h3>
                  <p className="text-xs sm:text-sm text-emerald-100">
                    {tr(
                      lang,
                      'Select your card on the home screen according to your purpose:',
                      'ہوم اسکرین پر اپنی ضرورت کے مطابق صرف ایک کارڈ منتخب کریں:',
                      'اختر البطاقة المناسبة لك من الشاشة الرئيسية:'
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="p-2 rounded-2xl bg-white/15 hover:bg-white/25 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-emerald-50/90 border border-emerald-200 space-y-1">
                  <div className="text-base font-extrabold text-emerald-950 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-emerald-800 text-white text-xs flex items-center justify-center">
                      1
                    </span>
                    <span>
                      {tr(lang, 'For Parents (Walidain)', 'والدین کے لیے (بچے کا ریکارڈ)', 'لأولياء الأمور')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {tr(
                      lang,
                      'Select the Parent card and sign in with your registered mobile number to view your child’s daily Sabq, Attendance, Ustad voice note, and Fee receipt.',
                      'والدین والے کارڈ پر کلک کریں، اپنا موبائل نمبر لکھیں اور اپنے بچے کا آج کا سبق، حاضری، استاد کی آواز اور فیس رسید دیکھیں۔',
                      'اختر بطاقة ولي الأمر وأدخل رقم هاتفك لمتابعة حفظ ابنك وحضوره اليومي.'
                    )}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200 space-y-1">
                  <div className="text-base font-extrabold text-amber-950 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-amber-600 text-white text-xs flex items-center justify-center">
                      2
                    </span>
                    <span>
                      {tr(lang, 'For Quran Teachers (Ustad)', 'استادِ محترم کے لیے', 'لمعلم القرآن (الأستاذ)')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {tr(
                      lang,
                      'Sign in as Teacher to mark class attendance and enter student Sabq, Sabqi, Manzil & send WhatsApp/SMS reports to parents.',
                      'استاد اکاؤنٹ سے لاگ ان کریں، کلاس کی حاضری لگائیں اور بچے کے نام پر کلک کر کے آج کا سبق، سبقی، منزل درج کریں۔',
                      'سجّل دخولك كمعلم لتسجيل الحضور وتسميع السبق والمراجعة وإرسال رسالة فورية لولي الأمر.'
                    )}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-sky-50/90 border border-sky-200 space-y-1">
                  <div className="text-base font-extrabold text-sky-950 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-sky-700 text-white text-xs flex items-center justify-center">
                      3
                    </span>
                    <span>
                      {tr(lang, 'For Madrassa Principal (Mohtamim)', 'مہتمم / مدرسہ رجسٹریشن کے لیے', 'لمدير المدرسة')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {tr(
                      lang,
                      'Register your Madrassa, add Teachers, Classes, and Students, update student Hifz progress, and manage monthly fees.',
                      'اپنا مدرسہ رجسٹر کریں، اساتذہ، کلاسز اور طلباء شامل کریں، طلباء کا سبق اپڈیٹ کریں اور ماہانہ فیس کا حساب رکھیں۔',
                      'سجّل مدرستك وأضف المعلمين والحلقات والطلاب وأدر الرسوم الشهرية بسهولة.'
                    )}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-purple-50/90 border border-purple-200 space-y-1">
                  <div className="text-base font-extrabold text-purple-950 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-purple-700 text-white text-xs flex items-center justify-center">
                      4
                    </span>
                    <span>
                      {tr(lang, 'For Quran Readers & Learners', 'قرآن پاک پڑھنے اور سننے کے لیے', 'لقراءة وسماع القرآن الكريم')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {tr(
                      lang,
                      'Create a free account to read all 114 Surahs, listen to Qari recitation AND Urdu translation audio with repeat loops.',
                      'فری قرآن اکاؤنٹ بنائیں جہاں آپ 114 سورتیں پڑھ سکتے ہیں اور عربی تلاوت کے ساتھ اردو ترجمہ بھی آڈیو میں سن سکتے ہیں۔',
                      'أنشئ حساباً مجانياً لقراءة ١١٤ سورة وسماع التلاوة والترجمة الصوتية مع التكرار.'
                    )}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="w-full py-3 rounded-2xl apple-btn-emerald font-extrabold text-sm"
              >
                {tr(lang, 'Got It, Close Guide', 'سمجھ آ گیا، بند کریں', 'فهمت، إغلاق الدليل')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainShell />
    </AuthProvider>
  );
}
