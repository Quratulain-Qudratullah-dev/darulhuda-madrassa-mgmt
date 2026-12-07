import React, { useState } from 'react';
import {
  Building2,
  BookOpen,
  Users,
  Compass,
  LogIn,
  UserPlus,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Download,
  Lock,
  Phone,
  HelpCircle,
  ArrowRight,
  KeyRound,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { tr } from '../../utils/i18n';

export default function AuthPortal({
  lang = 'ur',
  onInstallPwa,
  isInstalled,
  onOpenGuide,
  onOpenGuestQuran,
}) {
  const { login, registerMadrassa, registerLearner } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'madrassa' | 'learner'
  const [selectedJourney, setSelectedJourney] = useState('parent');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showResetForm, setShowResetForm] = useState(false);
  const [resetData, setResetData] = useState({
    identifier: '',
    verification: '',
    newPassword: '',
  });
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const [madForm, setMadForm] = useState({
    madrassaName: '',
    madrassaNameUrdu: '',
    address: '',
    city: '',
    phone: '',
    email: '',
    adminName: '',
    password: '',
    subscriptionPlan: 'FREE_TRIAL',
  });

  const [learnerForm, setLearnerForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(identifier.trim(), password);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          tr(
            lang,
            'Invalid Email/Phone or Password.',
            'ای میل یا موبائل نمبر یا پاس ورڈ غلط ہے۔',
            'البريد أو رقم الهاتف أو كلمة المرور غير صحيحة.'
          )
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRegisterMadrassa = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setBusy(true);
    try {
      const fullAddress = madForm.city
        ? `${madForm.address}, ${madForm.city}`
        : madForm.address;
      const res = await registerMadrassa({
        ...madForm,
        address: fullAddress,
      });
      setSuccessMsg(
        tr(
          lang,
          res.message,
          'ماشاءاللہ! آپ کے مدرسہ کی درخواست جمع ہو گئی ہے۔ منظوری کے بعد آپ لاگ ان کر سکیں گے۔',
          'تم إرسال طلب تسجيل المدرسة بنجاح! بانتظار الاعتماد لتسجيل الدخول.'
        )
      );
      setIdentifier(madForm.email);
      setPassword(madForm.password);
      setMode('login');
    } catch (err) {
      setError(
        err.response?.data?.error ||
          tr(lang, 'Registration failed.', 'رجسٹریشن مکمل نہیں ہو سکی۔', 'فشل التسجيل.')
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRegisterLearner = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await registerLearner(learnerForm);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          tr(lang, 'Learner signup failed.', 'اکاؤنٹ نہیں بن سکا۔', 'فشل إنشاء الحساب.')
      );
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setBusy(true);
    try {
      await api.post('/auth/reset-password', resetData);
      setSuccessMsg(
        tr(
          lang,
          'Your new password has been saved! Please sign in now.',
          'آپ کا نیا خفیہ پاس ورڈ محفوظ ہو گیا ہے! اب لاگ ان کریں۔',
          'تم حفظ كلمة المرور الجديدة بنجاح! يمكنك تسجيل الدخول الآن.'
        )
      );
      setIdentifier(resetData.identifier);
      setPassword('');
      setShowResetForm(false);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          tr(
            lang,
            'Could not reset password. Please check your verification details.',
            'پاس ورڈ ری سیٹ نہیں ہو سکا، اپنی رجسٹرڈ معلومات درست درج کریں۔',
            'تعذر إعادة تعيين كلمة المرور، يرجى التأكد من البيانات.'
          )
      );
    } finally {
      setBusy(false);
    }
  };

  const JOURNEY_CARDS = [
    {
      id: 'parent',
      step: '1',
      img: '/assets/3d/teacher-student-3d.png',
      icon: Users,
      badge: tr(lang, 'For Parents (Walidain)', 'والدین کے لیے', 'لأولياء الأمور'),
      title: tr(lang, 'Parent & Student Portal', 'والدین اور طلباء پورٹل', 'بوابة ولي الأمر والطالب'),
      desc: tr(
        lang,
        'Check your child’s daily Sabq, Attendance, Ustad voice note, and monthly Fee status.',
        'اپنے بچے کا آج کا سبق، حاضری، استاد کا آڈیو پیغام اور فیس رسید دیکھیں۔',
        'تابع حفظ ابنك اليومي والحضور والملاحظات الصوتية والرسوم.'
      ),
      primaryBtn: tr(
        lang,
        'Parent Sign In',
        'والدین لاگ ان کریں',
        'دخول ولي الأمر'
      ),
      onSelect: () => {
        setSelectedJourney('parent');
        setMode('login');
        document.getElementById('auth-action-box')?.scrollIntoView({ behavior: 'smooth' });
      },
    },
    {
      id: 'teacher',
      step: '2',
      img: '/assets/3d/quran-hero-3d.png',
      icon: BookOpen,
      badge: tr(lang, 'For Quran Teachers', 'اساتذہ کرام کے لیے', 'لمعلمي القرآن'),
      title: tr(lang, 'Teacher (Ustad) Portal', 'استادِ محترم پورٹل', 'بوابة المعلم (الأستاذ)'),
      desc: tr(
        lang,
        'Mark daily class attendance and enter student Sabq, Sabqi & Manzil with instant parent alert.',
        'کلاس کی حاضری لگائیں اور بچے کا سبق، سبقی اور منزل درج کریں۔',
        'تسجيل حضور الحلقة وتسميع السبق والسبقي والمنزل مع تنبيه فوري.'
      ),
      primaryBtn: tr(
        lang,
        'Teacher Sign In',
        'استاد لاگ ان کریں',
        'دخول المعلم'
      ),
      onSelect: () => {
        setSelectedJourney('teacher');
        setMode('login');
        document.getElementById('auth-action-box')?.scrollIntoView({ behavior: 'smooth' });
      },
    },
    {
      id: 'madrassa',
      step: '3',
      img: '/assets/3d/madrassa-mosque-3d.png',
      icon: Building2,
      badge: tr(lang, 'For Principals / Mohtamim', 'مہتمم / پرنسپل کے لیے', 'لمديري المدارس'),
      title: tr(
        lang,
        'Madrassa Principal & Registration',
        'مہتمم پورٹل اور مدرسہ رجسٹریشن',
        'إدارة وتسجيل المدرسة'
      ),
      desc: tr(
        lang,
        'Register your Madrassa or sign in to manage Teachers, Students, Hifz Progress & Fees.',
        'نیا مدرسہ رجسٹر کریں یا اساتذہ، طلباء، سبق اپڈیٹ اور فیس کا نظام چلائیں۔',
        'سجّل مدرسة جديدة أو أدر المعلمين والطلاب والحلقات والرسوم.'
      ),
      primaryBtn: tr(
        lang,
        'Register New Madrassa',
        'نیا مدرسہ رجسٹر کریں',
        'تسجيل مدرسة جديدة'
      ),
      secondaryBtn: tr(
        lang,
        'Already Registered? Principal Sign In',
        'پہلے سے رجسٹرڈ ہیں؟ مہتمم لاگ ان',
        'مسجل مسبقاً؟ دخول مدير المدرسة'
      ),
      onSelect: () => {
        setSelectedJourney('madrassa');
        setMode('madrassa');
        document.getElementById('auth-action-box')?.scrollIntoView({ behavior: 'smooth' });
      },
      onSecondarySelect: () => {
        setSelectedJourney('madrassa');
        setMode('login');
        document.getElementById('auth-action-box')?.scrollIntoView({ behavior: 'smooth' });
      },
    },
    {
      id: 'learner',
      step: '4',
      img: '/assets/3d/hifz-trophy-3d.png',
      icon: Compass,
      badge: tr(lang, 'Free for Everyone', 'سب کے لیے بالکل مفت', 'مجاني للجميع ١٠٠٪'),
      title: tr(
        lang,
        'Read & Listen Holy Quran',
        'قرآن پاک پڑھیں اور ترجمہ سنیں',
        'قراءة وسماع القرآن والترجمة'
      ),
      desc: tr(
        lang,
        'Complete 114 Surahs & 30 Paras with Arabic Qari recitation + Urdu Audio Translation.',
        'مکمل 114 سورتیں، قاری تلاوت اور آڈیو اردو ترجمہ سننے کی سہولت۔',
        'المصحف الكامل ١١٤ سورة و ٣٠ جزءاً مع التلاوة والترجمة الصوتية.'
      ),
      primaryBtn: tr(
        lang,
        'Open Quran & Audio Translation Now',
        'ابھی قرآن پاک اور آڈیو ترجمہ کھولیں',
        'فتح المصحف والترجمة الصوتية الآن'
      ),
      secondaryBtn: tr(
        lang,
        'Create Free Personal Account',
        'اپنا مفت ذاتی اکاؤنٹ بنائیں',
        'إنشاء حساب شخصي مجاني'
      ),
      onSelect: () => {
        if (onOpenGuestQuran) {
          onOpenGuestQuran();
        } else {
          setSelectedJourney('learner');
          setMode('learner');
          document.getElementById('auth-action-box')?.scrollIntoView({ behavior: 'smooth' });
        }
      },
      onSecondarySelect: () => {
        setSelectedJourney('learner');
        setMode('learner');
        document.getElementById('auth-action-box')?.scrollIntoView({ behavior: 'smooth' });
      },
    },
  ];

  return (
    <div className="space-y-8 pb-8">
      {/* 1. APPLE VISION-OS GLOSSY HERO BANNER WITH SEAMLESS 3D VISUAL */}
      <div className="apple-emerald-gloss rounded-[36px] p-5 sm:p-10 text-white overflow-hidden relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md border border-amber-300/40 text-amber-300 px-4 py-1.5 rounded-full text-xs sm:text-sm font-extrabold">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>
                {tr(
                  lang,
                  'Complete Quran, Audio Translation & Madrassa Hifz Portal',
                  'مکمل قرآن پاک (مع آڈیو ترجمہ) اور مدرسہ حفظ سسٹم',
                  'منصة القرآن الكريم والترجمة الصوتية وإدارة المدارس'
                )}
              </span>
            </div>

            <h2 className="text-lg sm:text-2xl font-extrabold">
              {tr(
                lang,
                'Select Your Portal Card Below to Begin',
                'آپ جس مقصد کے لیے آئے ہیں، نیچے صرف اس کارڈ پر کلک کریں',
                'اختر البطاقة الخاصة بك بالأسفل للبدء فوراً'
              )}
            </h2>

            <p className="text-xs sm:text-sm text-emerald-100 max-w-2xl">
              {tr(
                lang,
                'Whether you are a Parent checking your child’s Sabq, an Ustad marking attendance, a Principal managing a Madrassa, or someone wanting to read and listen to the Holy Quran with Urdu translation — choose your card below.',
                'چاہے آپ اپنے بچے کا سبق دیکھنے آئے ہیں، یا استاد ہیں، یا اپنا مدرسہ رجسٹر کرنا چاہتے ہیں، یا قرآن پاک بمعہ اردو آڈیو ترجمہ سننا چاہتے ہیں — نیچے اپنے کارڈ پر کلک کریں۔',
                'سواء كنت ولي أمر تتابع حفظ ابنك، أو معلماً، أو مدير مدرسة، أو راغباً في قراءة وسماع القرآن الكريم — اختر بطاقتك بالأسفل.'
              )}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onOpenGuide}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs sm:text-sm font-extrabold transition"
              >
                <HelpCircle className="w-4 h-4 text-amber-300 shrink-0" />
                <span>
                  {tr(
                    lang,
                    'How to Use This Portal',
                    'ایپ استعمال کرنے کا طریقہ',
                    'طريقة استخدام المنصة'
                  )}
                </span>
              </button>

              {!isInstalled && onInstallPwa && (
                <button
                  type="button"
                  onClick={onInstallPwa}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl apple-btn-gold text-xs sm:text-sm font-extrabold"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>
                    {tr(
                      lang,
                      'Download Android App (APK)',
                      'اینڈرائیڈ موبائل ایپ ڈاؤن لوڈ کریں',
                      'تحميل تطبيق الأندرويد (APK)'
                    )}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Seamless 3D Visual Showcase without any white square padding box */}
          <div className="lg:col-span-4 flex justify-center">
            <div className="relative w-48 h-48 sm:w-56 sm:h-56 rounded-[36px] overflow-hidden border-2 border-amber-300/60 shadow-2xl bg-[#f5f5f5]">
              <img
                src="/assets/3d/quran-hero-3d.png"
                alt="3D Holy Quran"
                className="w-full h-full object-cover scale-110 animate-float-3d"
              />
              <div className="absolute inset-0 rounded-[36px] ring-1 ring-inset ring-white/40 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* 2. FOUR ULTRA-CLEAR APPLE GLOSSY CARDS */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-lg sm:text-2xl font-extrabold text-emerald-950">
            {tr(
              lang,
              'Step 1: Choose Your Portal Card',
              'پہلا قدم: نیچے اپنا مطلوبہ کارڈ منتخب کریں',
              'الخطوة الأولى: اختر البطاقة الخاصة بك'
            )}
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {JOURNEY_CARDS.map((card) => {
            const isSelected = selectedJourney === card.id;
            return (
              <div
                key={card.id}
                className={`rounded-[32px] p-5 flex flex-col justify-between transition-all ${
                  isSelected
                    ? 'apple-glass ring-4 ring-emerald-500/40 border-emerald-500 shadow-2xl'
                    : 'apple-glass-Interactive'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-extrabold">
                      {card.badge}
                    </span>
                    <span className="w-7 h-7 rounded-full bg-amber-100 text-amber-900 font-extrabold text-xs flex items-center justify-center">
                      {card.step}
                    </span>
                  </div>

                  {/* Seamless Edge-to-Edge Studio Frame */}
                  <div className="h-32 rounded-2xl bg-[#f5f5f5] border border-emerald-100/80 overflow-hidden flex items-center justify-center mb-4 shadow-inner">
                    <img
                      src={card.img}
                      alt={card.title}
                      className="w-full h-full object-cover scale-105"
                    />
                  </div>

                  <h4 className="text-base sm:text-lg font-extrabold text-slate-900">
                    {card.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                    {card.desc}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-200/70 space-y-2">
                  <button
                    type="button"
                    onClick={card.onSelect}
                    className="w-full py-2.5 px-3 rounded-2xl apple-btn-emerald text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2"
                  >
                    <span>{card.primaryBtn}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>

                  {card.secondaryBtn && (
                    <button
                      type="button"
                      onClick={card.onSecondarySelect}
                      className="w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 text-xs font-bold transition"
                    >
                      {card.secondaryBtn}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. CLEAN APPLE GLASS SIGN-IN / REGISTRATION BOX */}
      <div
        id="auth-action-box"
        className="apple-glass rounded-[36px] p-5 sm:p-10 max-w-3xl mx-auto shadow-2xl"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-slate-200/70 p-1.5 rounded-2xl mb-6">
          {[
            {
              id: 'login',
              label: tr(lang, 'Account Sign In', 'اکاؤنٹ لاگ ان', 'تسجيل الدخول'),
            },
            {
              id: 'madrassa',
              label: tr(
                lang,
                'Register New Madrassa',
                'نیا مدرسہ رجسٹر کریں',
                'تسجيل مدرسة جديدة'
              ),
            },
            {
              id: 'learner',
              label: tr(
                lang,
                'Free Quran Account',
                'فری قرآن اکاؤنٹ بنائیں',
                'حساب قرآني مجاني'
              ),
            },
          ].map((tabItem) => (
            <button
              key={tabItem.id}
              type="button"
              onClick={() => {
                setMode(tabItem.id);
                setError('');
              }}
              className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                mode === tabItem.id
                  ? 'apple-btn-emerald text-white shadow-sm'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {tabItem.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-5 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-bold flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-5 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs sm:text-sm font-bold flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-700 mt-0.5" />
            <div>{successMsg}</div>
          </div>
        )}

        {/* FORM 1: SIGN IN & SELF-SERVICE PASSWORD RESET */}
        {mode === 'login' && !showResetForm && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                {selectedJourney === 'teacher'
                  ? tr(
                      lang,
                      'Teacher (Ustad) Portal Sign In',
                      'استادِ محترم ڈیش بورڈ لاگ ان',
                      'تسجيل دخول بوابة المعلم'
                    )
                  : selectedJourney === 'madrassa'
                  ? tr(
                      lang,
                      'Principal / Madrassa Admin Sign In',
                      'مہتمم / مدرسہ ایڈمن لاگ ان',
                      'تسجيل دخول مدير المدرسة'
                    )
                  : tr(
                      lang,
                      'Parent / Student & Account Sign In',
                      'والدین، اساتذہ اور مہتمم لاگ ان',
                      'تسجيل الدخول برقم الجوال أو البريد الإلكتروني'
                    )}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                {tr(
                  lang,
                  'Sign in using your registered mobile number, email address, or student roll number and your secret password.',
                  'اپنا مدرسہ میں درج شدہ موبائل نمبر، ای میل یا رول نمبر اور اپنا خفیہ پاس ورڈ درج کریں۔',
                  'أدخل رقم الجوال أو البريد الإلكتروني المسجل وكلمة المرور الخاصة بك.'
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs sm:text-sm font-extrabold text-slate-700 mb-1.5">
                  {tr(
                    lang,
                    'Mobile Number, Email or Roll #',
                    'موبائل نمبر، ای میل یا رول نمبر',
                    'رقم الجوال أو البريد أو رقم الطالب'
                  )}
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute start-3.5 top-3.5" />
                  <input
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={tr(
                      lang,
                      'e.g. 03001234567 or Email',
                      'موبائل نمبر یا ای میل لکھیں',
                      'أدخل رقم الجوال أو البريد'
                    )}
                    className="w-full rounded-2xl border border-slate-200 bg-white ps-10 pe-4 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs sm:text-sm font-extrabold text-slate-700">
                    {tr(lang, 'Password', 'پاس ورڈ', 'كلمة المرور')}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setSuccessMsg('');
                      setResetData((p) => ({ ...p, identifier }));
                      setShowResetForm(true);
                    }}
                    className="text-xs font-extrabold text-emerald-700 hover:text-emerald-950 underline"
                  >
                    {tr(
                      lang,
                      'Set / Reset Password?',
                      'پاس ورڈ سیٹ یا ری سیٹ کریں؟',
                      'تعيين أو استعادة كلمة المرور؟'
                    )}
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute start-3.5 top-3.5" />
                  <input
                    required
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={tr(lang, 'Enter Password', 'اپنا پاس ورڈ درج کریں', 'أدخل كلمة المرور')}
                    className="w-full rounded-2xl border border-slate-200 bg-white ps-10 pe-4 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-2xl apple-btn-emerald font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg"
            >
              <LogIn className="w-5 h-5 text-amber-300" />
              <span>
                {busy
                  ? tr(lang, 'Signing In...', 'لاگ ان ہو رہا ہے...', 'جاري الدخول...')
                  : tr(lang, 'Sign In Now', 'پورٹل میں داخل ہوں (لاگ ان)', 'تسجيل الدخول الآن')}
              </span>
            </button>
          </form>
        )}

        {/* FORM 1B: TEACHER & PARENT SELF-SERVICE PASSWORD SETUP / RESET */}
        {mode === 'login' && showResetForm && (
          <form onSubmit={handleResetPassword} className="space-y-4 text-xs sm:text-sm">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-emerald-700" />
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                  {tr(
                    lang,
                    'Set or Reset Your Account Password',
                    'اپنا نیا خفیہ پاس ورڈ بنائیں یا ری سیٹ کریں',
                    'تعيين أو إعادة تعيين كلمة المرور'
                  )}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowResetForm(false)}
                className="px-3 py-1 rounded-xl bg-slate-100 text-slate-700 font-bold"
              >
                {tr(lang, 'Back to Sign In', 'واپس لاگ ان پر', 'العودة للدخول')}
              </button>
            </div>

            <p className="text-xs text-slate-600">
              {tr(
                lang,
                'Teachers & Parents can set or reset their own private password by verifying their registered Mobile/Email and a second detail (such as Child Roll #, Father Name, Phone, or CNIC).',
                'والدین اور اساتذہ اپنا رجسٹرڈ موبائل نمبر یا ای میل اور تصدیق کے لیے دوسری معلومات (جیسے بچے کا رول نمبر، والد کا نام، فون نمبر یا شناختی کارڈ) درج کر کے اپنا نیا خفیہ پاس ورڈ بنا سکتے ہیں۔',
                'أدخل رقم الجوال أو البريد المسجل وبيان التحقق لإنشاء كلمة مرور سرية جديدة.'
              )}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, '1. Registered Mobile or Email *', '1۔ رجسٹرڈ موبائل یا ای میل *', '١. الجوال أو البريد المسجل *')}
                </label>
                <input
                  required
                  value={resetData.identifier}
                  onChange={(e) => setResetData({ ...resetData, identifier: e.target.value })}
                  placeholder={tr(lang, 'Mobile or Email', 'موبائل نمبر یا ای میل', 'رقم الجوال أو البريد')}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(
                    lang,
                    '2. Verification (Phone / Roll # / Name) *',
                    '2۔ تصدیق (فون / رول نمبر / نام) *',
                    '٢. التحقق (الهاتف / رقم الطالب / الاسم) *'
                  )}
                </label>
                <input
                  required
                  value={resetData.verification}
                  onChange={(e) => setResetData({ ...resetData, verification: e.target.value })}
                  placeholder={tr(
                    lang,
                    'Roll #, Father Name or Phone',
                    'بچے کا رول نمبر، والد کا نام یا فون',
                    'رقم الطالب أو اسم الأب أو الجوال'
                  )}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, '3. Create New Password *', '3۔ نیا خفیہ پاس ورڈ بنائیں *', '٣. كلمة المرور الجديدة *')}
                </label>
                <input
                  required
                  type="password"
                  minLength={4}
                  value={resetData.newPassword}
                  onChange={(e) => setResetData({ ...resetData, newPassword: e.target.value })}
                  placeholder={tr(lang, 'New secret password', 'اپنا نیا پاس ورڈ لکھیں', 'كلمة المرور الجديدة')}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-2xl apple-btn-emerald font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg"
            >
              <KeyRound className="w-4 h-4 text-amber-300" />
              <span>
                {busy
                  ? tr(lang, 'Saving...', 'محفوظ ہو رہا ہے...', 'جاري الحفظ...')
                  : tr(lang, 'Save My New Password', 'نیا پاس ورڈ محفوظ کریں', 'حفظ كلمة المرور الجديدة')}
              </span>
            </button>
          </form>
        )}

        {/* FORM 2: REGISTER MADRASSA */}
        {mode === 'madrassa' && (
          <form onSubmit={handleRegisterMadrassa} className="space-y-4 text-xs sm:text-sm">
            <div>
              <h3 className="text-xl font-extrabold text-slate-900">
                {tr(
                  lang,
                  'Register Your Madrassa / Islamic School',
                  'اپنا مدرسہ یا اسلامک اسکول رجسٹر کریں',
                  'تسجيل مدرسة قرآنية جديدة'
                )}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                {tr(
                  lang,
                  'Fill out your Madrassa details below. Once approved, you can add Teachers, Classes, and Students.',
                  'نیچے اپنے مدرسہ کی تفصیلات درج کریں۔ منظوری کے بعد آپ اساتذہ، کلاسز اور طلباء شامل کر سکتے ہیں۔',
                  'أدخل بيانات مدرستك بالأسفل لتفعيل حساب الإدارة الخاص بك.'
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(
                    lang,
                    'Madrassa Name (English) *',
                    'مدرسہ کا نام (انگلش میں) *',
                    'اسم المدرسة (إنجليزي) *'
                  )}
                </label>
                <input
                  required
                  placeholder="Jamia Dar-ul-Quran"
                  value={madForm.madrassaName}
                  onChange={(e) => setMadForm({ ...madForm, madrassaName: e.target.value })}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(
                    lang,
                    'Madrassa Name (Urdu)',
                    'مدرسہ کا نام (اردو میں)',
                    'اسم المدرسة (بالعربية)'
                  )}
                </label>
                <input
                  dir="rtl"
                  placeholder="جامعہ دارالقرآن"
                  value={madForm.madrassaNameUrdu}
                  onChange={(e) => setMadForm({ ...madForm, madrassaNameUrdu: e.target.value })}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 font-urdu"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(
                    lang,
                    'Principal / Mohtamim Name *',
                    'مہتمم / پرنسپل کا نام *',
                    'اسم مدير المدرسة *'
                  )}
                </label>
                <input
                  required
                  placeholder="Mufti Abdul Rahman"
                  value={madForm.adminName}
                  onChange={(e) => setMadForm({ ...madForm, adminName: e.target.value })}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(
                    lang,
                    'Official Mobile / WhatsApp *',
                    'موبائل / واٹس ایپ نمبر *',
                    'رقم الجوال / واتساب *'
                  )}
                </label>
                <input
                  required
                  placeholder="+92-300-1234567"
                  value={madForm.phone}
                  onChange={(e) => setMadForm({ ...madForm, phone: e.target.value })}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(
                    lang,
                    'Login Email Address *',
                    'لاگ ان ای میل ایڈریس *',
                    'البريد الإلكتروني للدخول *'
                  )}
                </label>
                <input
                  required
                  type="email"
                  placeholder="admin@madrassa.edu"
                  value={madForm.email}
                  onChange={(e) => setMadForm({ ...madForm, email: e.target.value })}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'Create Password *', 'پاس ورڈ بنائیں *', 'كلمة المرور *')}
                </label>
                <input
                  required
                  type="password"
                  placeholder="******"
                  value={madForm.password}
                  onChange={(e) => setMadForm({ ...madForm, password: e.target.value })}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'City *', 'شہر کا نام *', 'المدينة *')}
                </label>
                <input
                  required
                  placeholder="Lahore / Karachi / Islamabad"
                  value={madForm.city}
                  onChange={(e) => setMadForm({ ...madForm, city: e.target.value })}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {tr(lang, 'Full Address *', 'مکمل پتہ *', 'العنوان الكامل *')}
                </label>
                <input
                  required
                  placeholder="Street, Area"
                  value={madForm.address}
                  onChange={(e) => setMadForm({ ...madForm, address: e.target.value })}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full py-3.5 rounded-2xl apple-btn-emerald font-extrabold text-sm sm:text-base shadow-lg"
            >
              {busy
                ? tr(lang, 'Submitting...', 'جمع ہو رہا ہے...', 'جاري الإرسال...')
                : tr(
                    lang,
                    'Submit Madrassa Registration',
                    'مدرسہ رجسٹریشن جمع کروائیں',
                    'إرسال طلب تسجيل المدرسة'
                  )}
            </button>
          </form>
        )}

        {/* FORM 3: FREE LEARNER */}
        {mode === 'learner' && (
          <div className="space-y-4">
            <form onSubmit={handleRegisterLearner} className="space-y-3.5 text-xs sm:text-sm">
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {tr(
                    lang,
                    'Create Free Quran Learner Account',
                    'مفت قرآن لرنر اکاؤنٹ بنائیں',
                    'إنشاء حساب قارئ وحافظ مجاني'
                  )}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  {tr(
                    lang,
                    'Bookmark Ayahs, listen to Arabic Qaris + Urdu Audio Translation, and save your memorized Paras.',
                    'آیات بُک مارک کریں، عربی تلاوت اور اردو آڈیو ترجمہ سنیں اور اپنے حفظ شدہ سپارے محفوظ رکھیں۔',
                    'احفظ العلامات المرجعية واستمع إلى التلاوة والترجمة الصوتية وتابع حفظك.'
                  )}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <input
                  required
                  placeholder={tr(lang, 'Your Full Name *', 'آپ کا پورا نام *', 'الاسم الكامل *')}
                  value={learnerForm.name}
                  onChange={(e) => setLearnerForm({ ...learnerForm, name: e.target.value })}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5"
                />
                <input
                  required
                  type="email"
                  placeholder={tr(lang, 'Email Address *', 'ای میل ایڈریس *', 'البريد الإلكتروني *')}
                  value={learnerForm.email}
                  onChange={(e) => setLearnerForm({ ...learnerForm, email: e.target.value })}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5"
                />
                <input
                  required
                  placeholder={tr(lang, 'Mobile Number *', 'موبائل نمبر *', 'رقم الجوال *')}
                  value={learnerForm.phone}
                  onChange={(e) => setLearnerForm({ ...learnerForm, phone: e.target.value })}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5"
                />
                <input
                  required
                  type="password"
                  placeholder={tr(lang, 'Create Password *', 'پاس ورڈ بنائیں *', 'كلمة المرور *')}
                  value={learnerForm.password}
                  onChange={(e) => setLearnerForm({ ...learnerForm, password: e.target.value })}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full py-3.5 rounded-2xl apple-btn-emerald font-extrabold text-sm sm:text-base flex items-center justify-center gap-2"
              >
                <UserPlus className="w-5 h-5 text-amber-300" />
                <span>
                  {tr(
                    lang,
                    'Start Free Quran Learning',
                    'مفت قرآن اکاؤنٹ شروع کریں',
                    'ابدأ التعلم المجاني الآن'
                  )}
                </span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
