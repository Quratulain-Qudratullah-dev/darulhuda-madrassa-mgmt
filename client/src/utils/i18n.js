import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

export function tr(lang, en, ur, ar) {
  if (lang === 'ur') return ur || en;
  if (lang === 'ar') return ar || ur || en;
  return en;
}

const resources = {
  en: {
    translation: {
      dir: 'ltr',
      appTitle: 'Dar-ul-Huda Cloud',
      appSubtitle: 'Smart Quran & Madrassa Portal',
      bismillah: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
      installApp: 'Download Android App',
      signOut: 'Log Out',
      signedInAs: 'Welcome,',
      roles: {
        SUPER_ADMIN: 'Platform Owner (Super Admin)',
        MADRASSA_ADMIN: 'Madrassa Principal (Mohtamim)',
        TEACHER: 'Quran Teacher (Ustad)',
        PARENT: 'Parent & Student Portal',
        PUBLIC_LEARNER: 'Quran Learner',
      },
      nav: {
        dashboard: 'Home Dashboard',
        tenants: 'Madaris Approvals',
        announcements: 'Announcements',
        classes: 'Classes',
        teachers: 'Teachers (Asatiza)',
        students: 'Students (Talaba)',
        fees: 'Monthly Fees',
        settings: 'Settings',
        whatsapp: 'WhatsApp & SMS',
        attendance: 'Attendance',
        sabqEntry: 'Daily Sabq & Attendance',
        parentHome: 'My Child’s Progress',
        quranPortal: 'Read & Listen Quran',
        selfTracker: 'My Memorized Paras',
      },
      hifz: {
        sabq: 'Sabq (Today’s New Lesson)',
        sabqi: 'Sabqi (Recent Revision)',
        manzil: 'Manzil (Old Para Revision)',
        atkan: 'Memory Slip (Atkan)',
        tajweed: 'Tajweed Mistake',
        harakat: 'Harakat Mistake',
        saveLog: 'Save Lesson & Send Parent Alert',
      },
    },
  },
  ur: {
    translation: {
      dir: 'rtl',
      appTitle: 'دارالہدیٰ قرآن پورٹل',
      appSubtitle: 'جدید، آسان قرآن و مدرسہ سسٹم',
      bismillah: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
      installApp: 'اینڈرائیڈ ایپ ڈاؤن لوڈ کریں',
      signOut: 'باہر نکلیں (لاگ آؤٹ)',
      signedInAs: 'خوش آمدید،',
      roles: {
        SUPER_ADMIN: 'سپر ایڈمن (پلیٹ فارم کنٹرول)',
        MADRASSA_ADMIN: 'مہتمم / پرنسپل پورٹل',
        TEACHER: 'استادِ محترم (معلم پورٹل)',
        PARENT: 'والدین اور طالب علم پورٹل',
        PUBLIC_LEARNER: 'قرآن لرنر پورٹل',
      },
      nav: {
        dashboard: 'مرکزی ڈیش بورڈ',
        tenants: 'مدارس کی منظوری',
        announcements: 'اعلانات',
        classes: 'کلاسز اور حلقات',
        teachers: 'اساتذہ کرام',
        students: 'طلباء اور داخلہ',
        fees: 'فیس اور رسیدیں',
        settings: 'مدرسہ سیٹنگز',
        whatsapp: 'واٹس ایپ اور ایس ایم ایس',
        attendance: 'روزانہ حاضری',
        sabqEntry: 'روزانہ سبق اور حاضری',
        parentHome: 'بچے کی روزانہ کارکردگی',
        quranPortal: 'قرآن پاک پڑھیں اور سنیں',
        selfTracker: 'میرے حفظ شدہ سپارے',
      },
      hifz: {
        sabq: 'آج کا نیا سبق (سبق)',
        sabqi: 'پچھلے اسباق کی دہرائی (سبقی)',
        manzil: 'پرانوں سپاروں کی دہرائی (منزل)',
        atkan: 'اٹکنا / بھولنا',
        tajweed: 'تجوید و مخارج کی غلطی',
        harakat: 'زبر زیر پیش کی غلطی',
        saveLog: 'سبق محفوظ کریں اور والدین کو میسج بھیجیں',
      },
    },
  },
  ar: {
    translation: {
      dir: 'rtl',
      appTitle: 'دار الهدى للقرآن',
      appSubtitle: 'نظام إدارة الحلقات القرآنية والمدارس',
      bismillah: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
      installApp: 'تحميل تطبيق أندرويد',
      signOut: 'تسجيل الخروج',
      signedInAs: 'مرحباً بك،',
      roles: {
        SUPER_ADMIN: 'الإدارة العامة للمنصة',
        MADRASSA_ADMIN: 'مدير المدرسة القرآنية',
        TEACHER: 'معلم الحلقات (الأستاذ)',
        PARENT: 'بوابة ولي الأمر والطالب',
        PUBLIC_LEARNER: 'قارئ وحافظ القرآن',
      },
      nav: {
        dashboard: 'الرئيسية',
        tenants: 'اعتماد المدارس',
        announcements: 'التعميمات',
        classes: 'الحلقات والفصول',
        teachers: 'المعلمون والرواتب',
        students: 'الطلاب والتسجيل',
        fees: 'الرسوم والإيصالات',
        settings: 'الإعدادات',
        whatsapp: 'رسائل واتساب و SMS',
        attendance: 'الحضور اليومي',
        sabqEntry: 'تسميع الحفظ والحضور',
        parentHome: 'تقرير ابني اليومي',
        quranPortal: 'المصحف المرتل والتفسير',
        selfTracker: 'أجزائي المحفوظة',
      },
      hifz: {
        sabq: 'السبق (الحفظ الجديد اليوم)',
        sabqi: 'السبقي (المراجعة القريبة)',
        manzil: 'المنزل (مراجعة الأجزاء السابقة)',
        atkan: 'تردد في الحفظ',
        tajweed: 'خطأ تجويد ومخارج',
        harakat: 'خطأ حركات وإعراب',
        saveLog: 'حفظ التسميع وإرسال التقرير لولي الأمر',
      },
    },
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: 'ur',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;
