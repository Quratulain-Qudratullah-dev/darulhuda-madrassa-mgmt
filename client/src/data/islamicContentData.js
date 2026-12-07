// Astronomical Qibla Bearing & Distance to Holy Kaaba (21.422487 N, 39.826206 E)
export function calculateQiblaAndDistance(lat, lng) {
  const kaabaLat = 21.422487;
  const kaabaLng = 39.826206;
  const toRad = (d) => (d * Math.PI) / 180;
  const toDeg = (r) => (r * 180) / Math.PI;

  const phi1 = toRad(lat);
  const phiK = toRad(kaabaLat);
  const dLambda = toRad(kaabaLng - lng);

  const y = Math.sin(dLambda);
  const x = Math.cos(phi1) * Math.tan(phiK) - Math.sin(phi1) * Math.cos(dLambda);
  const bearing = (Math.round(toDeg(Math.atan2(y, x))) + 360) % 360;

  // Haversine distance in km
  const R = 6371;
  const dPhi = toRad(kaabaLat - lat);
  const a =
    Math.sin(dPhi / 2) * Math.sin(dPhi / 2) +
    Math.cos(phi1) * Math.cos(phiK) * Math.sin(dLambda / 2) * Math.sin(dLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = Math.round(R * c);

  return { qiblaAngle: bearing, distanceKm };
}

export const ISLAMIC_CITIES = [
  {
    id: 'gujranwala',
    nameEn: 'Gujranwala',
    nameUr: 'گوجرانوالہ',
    nameAr: 'غوجرانوالا',
    country: 'Pakistan',
    lat: 32.1877,
    lng: 74.1945,
    qiblaAngle: 259,
    defaultTimes: {
      Fajr: '05:08',
      Sunrise: '06:40',
      Dhuhr: '11:51',
      Asr: '14:40',
      Maghrib: '17:01',
      Isha: '18:25',
    },
  },
  {
    id: 'lahore',
    nameEn: 'Lahore',
    nameUr: 'لاہور',
    nameAr: 'لاهور',
    country: 'Pakistan',
    lat: 31.5204,
    lng: 74.3587,
    qiblaAngle: 260,
    defaultTimes: {
      Fajr: '05:07',
      Sunrise: '06:39',
      Dhuhr: '11:50',
      Asr: '14:41',
      Maghrib: '17:02',
      Isha: '18:24',
    },
  },
  {
    id: 'karachi',
    nameEn: 'Karachi',
    nameUr: 'کراچی',
    nameAr: 'كراتشي',
    country: 'Pakistan',
    lat: 24.8607,
    lng: 67.0011,
    qiblaAngle: 268,
    defaultTimes: {
      Fajr: '05:32',
      Sunrise: '06:54',
      Dhuhr: '12:20',
      Asr: '15:28',
      Maghrib: '17:46',
      Isha: '19:05',
    },
  },
  {
    id: 'islamabad',
    nameEn: 'Islamabad',
    nameUr: 'اسلام آباد',
    nameAr: 'إسلام آباد',
    country: 'Pakistan',
    lat: 33.6844,
    lng: 73.0479,
    qiblaAngle: 256,
    defaultTimes: {
      Fajr: '05:14',
      Sunrise: '06:48',
      Dhuhr: '11:55',
      Asr: '14:41',
      Maghrib: '17:02',
      Isha: '18:28',
    },
  },
  {
    id: 'faisalabad',
    nameEn: 'Faisalabad',
    nameUr: 'فیصل آباد',
    nameAr: 'فيصل آباد',
    country: 'Pakistan',
    lat: 31.4504,
    lng: 73.135,
    qiblaAngle: 259,
    defaultTimes: {
      Fajr: '05:12',
      Sunrise: '06:43',
      Dhuhr: '11:55',
      Asr: '14:46',
      Maghrib: '17:07',
      Isha: '18:29',
    },
  },
  {
    id: 'multan',
    nameEn: 'Multan',
    nameUr: 'ملتان',
    nameAr: 'ملتان',
    country: 'Pakistan',
    lat: 30.1575,
    lng: 71.5249,
    qiblaAngle: 261,
    defaultTimes: {
      Fajr: '05:18',
      Sunrise: '06:47',
      Dhuhr: '12:02',
      Asr: '14:56',
      Maghrib: '17:16',
      Isha: '18:37',
    },
  },
  {
    id: 'peshawar',
    nameEn: 'Peshawar',
    nameUr: 'پشاور',
    nameAr: 'بيشاور',
    country: 'Pakistan',
    lat: 34.0151,
    lng: 71.5249,
    qiblaAngle: 254,
    defaultTimes: {
      Fajr: '05:20',
      Sunrise: '06:55',
      Dhuhr: '12:01',
      Asr: '14:46',
      Maghrib: '17:07',
      Isha: '18:34',
    },
  },
  {
    id: 'makkah',
    nameEn: 'Makkah al-Mukarramah',
    nameUr: 'مکہ مکرمہ',
    nameAr: 'مكة المكرمة',
    country: 'Saudi Arabia',
    lat: 21.4225,
    lng: 39.8262,
    qiblaAngle: 0,
    defaultTimes: {
      Fajr: '05:10',
      Sunrise: '06:29',
      Dhuhr: '12:08',
      Asr: '15:20',
      Maghrib: '17:42',
      Isha: '19:12',
    },
  },
  {
    id: 'madinah',
    nameEn: 'Al-Madinah al-Munawwarah',
    nameUr: 'مدینہ منورہ',
    nameAr: 'المدينة المنورة',
    country: 'Saudi Arabia',
    lat: 24.4672,
    lng: 39.6112,
    qiblaAngle: 177,
    defaultTimes: {
      Fajr: '05:15',
      Sunrise: '06:36',
      Dhuhr: '12:09',
      Asr: '15:16',
      Maghrib: '17:38',
      Isha: '19:08',
    },
  },
];

export const NAMAZ_RAKATS_CHART = [
  {
    key: 'Fajr',
    nameUr: 'نمازِ فجر',
    nameEn: 'Fajr Prayer',
    sunnahBefore: '2 سنت مؤکدہ',
    fard: '2 فرض',
    sunnahAfter: '-',
    nafl: '-',
    witr: '-',
    totalRakats: 4,
    noteUr: 'فجر کی دو سنتیں دنیا اور جو کچھ اس میں ہے سب سے بہتر ہیں (صحیح مسلم)۔',
  },
  {
    key: 'Dhuhr',
    nameUr: 'نمازِ ظہر',
    nameEn: 'Dhuhr Prayer',
    sunnahBefore: '4 سنت مؤکدہ',
    fard: '4 فرض',
    sunnahAfter: '2 سنت مؤکدہ',
    nafl: '2 نفل',
    witr: '-',
    totalRakats: 12,
    noteUr: 'جو ظہر سے پہلے 4 اور بعد میں 2 سنتیں پابندی سے پڑھے اللہ اس پر جہنم حرام فرما دیتا ہے۔',
  },
  {
    key: 'Asr',
    nameUr: 'نمازِ عصر',
    nameEn: 'Asr Prayer',
    sunnahBefore: '4 سنت غیر مؤکدہ',
    fard: '4 فرض',
    sunnahAfter: '-',
    nafl: '-',
    witr: '-',
    totalRakats: 8,
    noteUr: 'اللہ اس شخص پر رحم فرمائے جو عصر سے پہلے چار رکعتیں پڑھے (سنن ابی داؤد 1271)۔',
  },
  {
    key: 'Maghrib',
    nameUr: 'نمازِ مغرب',
    nameEn: 'Maghrib Prayer',
    sunnahBefore: '-',
    fard: '3 فرض',
    sunnahAfter: '2 سنت مؤکدہ',
    nafl: '2 نفل',
    witr: '-',
    totalRakats: 7,
    noteUr: 'غروبِ آفتاب کے فوراً بعد فرض ادا کیے جاتے ہیں، پھر 2 سنت مؤکدہ اور 2 نفل۔',
  },
  {
    key: 'Isha',
    nameUr: 'نمازِ عشاء (مع وتر)',
    nameEn: 'Isha & Witr Prayer',
    sunnahBefore: '4 سنت غیر مؤکدہ',
    fard: '4 فرض',
    sunnahAfter: '2 سنت مؤکدہ + 2 نفل',
    nafl: '2 نفل (بعد از وتر)',
    witr: '3 وتر واجب',
    totalRakats: 17,
    noteUr: 'عشاء کی تیسری رکعتِ وتر میں تکبیر کہہ کر دعائے قنوت پڑھی جاتی ہے۔',
  },
  {
    key: 'Jumuah',
    nameUr: 'نمازِ جمعہ',
    nameEn: "Jumu'ah (Friday) Prayer",
    sunnahBefore: '4 سنت مؤکدہ',
    fard: '2 فرض (باجماعت مع خطبہ)',
    sunnahAfter: '4 سنت مؤکدہ + 2 سنت',
    nafl: '2 نفل',
    witr: '-',
    totalRakats: 14,
    noteUr: 'جمعہ کے دن غسل، مسواک، سورۃ الکہف کی تلاوت اور کثرت سے درود شریف پڑھنا مسنون ہے۔',
  },
];

export const COMPLETE_NAMAZ_GUIDE = [
  {
    step: 1,
    titleUr: '1۔ وضو اور قبلہ رخ ہو کر نیت و تکبیرِ تحریمہ',
    titleEn: '1. Wudu, Facing Qibla, Intention (Niyyah) & Takbeer-e-Tahreema',
    actionUr:
      'باوضو ہو کر قبلہ رخ کھڑے ہوں، دل میں نماز کی نیت کریں اور دونوں ہاتھ کانوں کی لو (یا کندھوں) تک اٹھا کر تکبیر کہیں اور ناف کے نیچے (یا سینے پر) ہاتھ باندھ لیں۔',
    arabic: 'اللَّهُ أَكْبَرُ',
    urdu: 'اللہ سب سے بڑا ہے۔',
    english: 'Allah is the Greatest.',
  },
  {
    step: 2,
    titleUr: '2۔ ثناء (پہلی رکعت کے آغاز میں)',
    titleEn: '2. Thana (Opening Supplication of Salah)',
    actionUr: 'ہاتھ باندھنے کے بعد نگاہ سجدے کی جگہ پر رکھ کر آہستہ آواز سے ثناء پڑھیں:',
    arabic:
      'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، وَتَبَارَكَ اسْمُكَ، وَتَعَالَى جَدُّكَ، وَلَا إِلَهَ غَيْرُكَ',
    urdu:
      'اے اللہ! تو اپنی تعریف کے ساتھ ہر عیب سے پاک ہے، تیرا نام بڑی برکت والا ہے، تیری شان سب سے بلند ہے اور تیرے سوا کوئی معبود نہیں۔',
    english:
      'Glory be to You, O Allah, and all praise is Yours; blessed is Your Name, exalted is Your Majesty, and there is no deity worthy of worship besides You.',
  },
  {
    step: 3,
    titleUr: '3۔ تعوذ، تسمیہ، سورۃ الفاتحہ اور قراءت (سورت ملانا)',
    titleEn: '3. Ta’awwudh, Tasmiyah, Surah Al-Fatihah & Additional Surah',
    actionUr:
      'ثناء کے بعد أعوذ بالله اور بسم الله پڑھ کر سورۃ الفاتحہ پڑھیں، آخر میں "آمین" کہیں، اور پھر قرآن کی کوئی سورت (مثلاً سورۃ الاخلاص) یا کم از کم تین آیات ملائیں:',
    arabic:
      'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ ۝ بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ ۝ الرَّحْمَٰنِ الرَّحِيمِ ۝ مَالِكِ يَوْمِ الدِّينِ ۝ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ۝ اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ ۝ صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ (آمِينَ) ۝ قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ',
    urdu:
      'سب تعریفیں اللہ ہی کے لیے ہیں جو تمام جہانوں کا رب ہے، نہایت مہربان بے حد رحم والا، روزِ جزا کا مالک۔ ہم تیری ہی عبادت کرتے ہیں اور تجھ ہی سے مدد مانگتے ہیں، ہمیں سیدھا راستہ دکھا۔۔۔ کہہ دیجیے وہ اللہ ایک ہے، اللہ بے نیاز ہے، نہ اس کی کوئی اولاد ہے اور نہ وہ کسی سے پیدا ہوا، اور کوئی اس کا ہمسر نہیں۔',
    english:
      'All praise is due to Allah, Lord of the worlds... Guide us to the straight path. Say: He is Allah, the One; Allah, the Eternal Refuge...',
  },
  {
    step: 4,
    titleUr: '4۔ رکوع اور رکوع کی تسبیح (3، 5 یا 7 مرتبہ)',
    titleEn: '4. Ruku (Bowing) & Tasbeeh of Ruku',
    actionUr:
      'قراءت مکمل کر کے "اللَّهُ أَكْبَرُ" کہتے ہوئے رکوع میں جائیں، دونوں ہاتھوں سے گھٹنے مضبوطی سے پکڑیں، کمر بالکل سیدھی رکھیں اور کم از کم 3 مرتبہ پڑھیں:',
    arabic: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ',
    urdu: 'پاک ہے میرا رب جو بڑی عظمت والا ہے۔',
    english: 'Glory be to my Lord, the Most Great.',
  },
  {
    step: 5,
    titleUr: '5۔ قومہ (رکوع سے سیدھا کھڑا ہونا — تسمیع و تحمید)',
    titleEn: '5. Qawmah (Standing Straight from Ruku)',
    actionUr: 'رکوع سے سر اٹھاتے ہوئے تسمیع کہیں اور بالکل سیدھے کھڑے ہو کر تحمید پڑھیں:',
    arabic: 'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ ۝ رَبَّنَا وَلَكَ الْحَمْدُ، حَمْدًا كَثِيرًا طَيِّبًا مُبَارَكًا فِيهِ',
    urdu: 'اللہ نے اس کی بات سن لی جس نے اس کی تعریف کی۔ اے ہمارے رب! تیرے ہی لیے تمام تعریفیں ہیں، بہت زیادہ، پاکیزہ اور برکت والی۔',
    english: 'Allah hears whoever praises Him. Our Lord, to You belongs all praise, abundant, pure, and blessed.',
  },
  {
    step: 6,
    titleUr: '6۔ پہلا سجدہ، جلسہ (دو سجدوں کے درمیان بیٹھنا) اور دوسرا سجدہ',
    titleEn: '6. First Sajdah (Prostration), Jalsah (Sitting Between Prostrations) & Second Sajdah',
    actionUr:
      '"اللَّهُ أَكْبَرُ" کہتے ہوئے سجدے میں جائیں (پہلے گھٹنے، پھر ہاتھ، پھر ناک اور پیشانی زمین پر رکھیں) اور کم از کم 3 مرتبہ سجدے کی تسبیح پڑھیں۔ پھر اٹھ کر جلسہ میں بیٹھ کر مغفرت کی دعا پڑھیں اور دوسرا سجدہ کریں:',
    arabic:
      'سُبْحَانَ رَبِّيَ الْأَعْلَى (٣ مرات) ۝ رَبِّ اغْفِرْ لِي، وَارْحَمْنِي، وَاهْدِنِي، وَعَافِنِي، وَارْزُقْنِي',
    urdu:
      'پاک ہے میرا رب جو سب سے بلند ہے (3 مرتبہ)۔ (جلسہ کی دعا): اے میرے رب! مجھے بخش دے، مجھ پر رحم فرما، مجھے ہدایت دے، مجھے عافیت دے اور مجھے رزق عطا فرما۔',
    english:
      'Glory be to my Lord, the Most High (3x). (In Jalsah): My Lord, forgive me, have mercy on me, guide me, grant me well-being, and provide for me.',
  },
  {
    step: 7,
    titleUr: '7۔ قعدہ اور تشہد (التحیات — دوسری اور آخری رکعت میں)',
    titleEn: '7. Qa’dah & Tashahhud (At-Tahiyyat)',
    actionUr:
      'دوسری رکعت کے دو سجدوں کے بعد قعدہ میں بیٹھ کر التحیات پڑھیں، اور "أَشْهَدُ أَنْ لَا إِلَهَ" پر دائیں ہاتھ کی شہادت کی انگلی سے اشارہ کریں:',
    arabic:
      'التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    urdu:
      'تمام قولی، بدنی اور مالی عبادتیں اللہ ہی کے لیے ہیں۔ اے نبی ﷺ! آپ پر سلام ہو اور اللہ کی رحمت اور اس کی برکتیں ہوں، ہم پر اور اللہ کے تمام نیک بندوں پر سلام ہو۔ میں گواہی دیتا ہوں کہ اللہ کے سوا کوئی معبود نہیں اور میں گواہی دیتا ہوں کہ محمد ﷺ اس کے بندے اور رسول ہیں۔',
    english:
      'All compliments, prayers, and pure words are due to Allah. Peace be upon you, O Prophet, and the mercy of Allah and His blessings. Peace be upon us and upon the righteous servants of Allah. I bear witness that there is no deity except Allah, and I bear witness that Muhammad is His servant and Messenger.',
  },
  {
    step: 8,
    titleUr: '8۔ درودِ ابراہیمی (آخری قعدہ میں التحیات کے بعد)',
    titleEn: '8. Durood-e-Ibrahimi (In the Final Sitting)',
    actionUr: 'نماز کے آخری قعدہ میں التحیات کے فوراً بعد درودِ ابراہیمی پڑھیں:',
    arabic:
      'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ ۝ اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ',
    urdu:
      'اے اللہ! محمد ﷺ پر اور آلِ محمد ﷺ پر رحمت نازل فرما جس طرح تو نے ابراہیم علیہ السلام اور آلِ ابراہیم پر رحمت نازل فرمائی، بے شک تو تعریف کے لائق بڑی بزرگی والا ہے۔ اے اللہ! محمد ﷺ پر اور آلِ محمد ﷺ پر برکت نازل فرما جس طرح تو نے ابراہیم علیہ السلام اور آلِ ابراہیم پر برکت نازل فرمائی، بے شک تو تعریف کے لائق بڑی بزرگی والا ہے۔',
    english:
      'O Allah, send grace and honor upon Muhammad and upon the family of Muhammad, as You sent grace and honor upon Ibrahim and the family of Ibrahim. Indeed, You are Praiseworthy, Majestic...',
  },
  {
    step: 9,
    titleUr: '9۔ دعائے ماثورہ اور سلام پھیرنا (نماز کا اختتام)',
    titleEn: '9. Dua-e-Masoorah & Tasleem (Concluding Salam)',
    actionUr:
      'درود شریف کے بعد دعائے ماثورہ پڑھیں، پھر پہلے دائیں طرف چہرہ پھیر کر سلام کہیں اور پھر بائیں طرف چہرہ پھیر کر سلام کہیں:',
    arabic:
      'اللَّهُمَّ إِنِّي ظَلَمْتُ نَفْسِي ظُلْمًا كَثِيرًا، وَلَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ، فَاغْفِرْ لِي مَغْفِرَةً مِنْ عِنْدِكَ وَارْحَمْنِي، إِنَّكَ أَنْتَ الْغَفُورُ الرَّحِيمُ ۝ السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ',
    urdu:
      'اے اللہ! بے شک میں نے اپنی جان پر بہت ظلم کیا اور تیرے سوا گناہوں کو کوئی نہیں بخش سکتا، پس اپنی جناب سے مجھے بخش دے اور مجھ پر رحم فرما، بے شک تو ہی بخشنے والا مہربان ہے۔ (پھر دائیں اور بائیں سلام پھیریں): تم پر سلامتی ہو اور اللہ کی رحمت۔',
    english:
      'O Allah, I have wronged myself greatly, and none forgives sins except You, so grant me forgiveness from Yourself and have mercy on me. Indeed, You are the Oft-Forgiving, the Most Merciful. Peace and mercy of Allah be upon you.',
  },
  {
    step: 10,
    titleUr: '10۔ دعائے قنوت (نمازِ عشاء کی تیسری رکعتِ وتر میں)',
    titleEn: '10. Dua-e-Qunoot (Recited in the 3rd Rakat of Witr Prayer)',
    actionUr:
      'عشاء کے 3 وتر کی تیسری رکعت میں سورۃ الفاتحہ اور سورت پڑھنے کے بعد رکوع میں جانے سے پہلے تکبیر ("اللَّهُ أَكْبَرُ") کہہ کر دعائے قنوت پڑھیں:',
    arabic:
      'اللَّهُمَّ إِنَّا نَسْتَعِينُكَ وَنَسْتَغْفِرُكَ، وَنُؤْمِنُ بِكَ وَنَتَوَكَّلُ عَلَيْكَ، وَنُثْنِي عَلَيْكَ الْخَيْرَ، وَنَشْكُرُكَ وَلَا نَكْفُرُكَ، وَنَخْلَعُ وَنَتْرُكُ مَنْ يَفْجُرُكَ ۝ اللَّهُمَّ إِيَّاكَ نَعْبُدُ وَلَكَ نُصَلِّي وَنَسْجُدُ، وَإِلَيْكَ نَسْعَى وَنَحْفِدُ، وَنَرْجُو رَحْمَتَكَ وَنَخْشَى عَذَابَكَ، إِنَّ عَذَابَكَ بِالْكُفَّارِ مُلْحِقٌ',
    urdu:
      'اے اللہ! ہم تجھ سے ہی مدد مانگتے ہیں اور تجھ سے ہی بخشش طلب کرتے ہیں، تجھ پر ایمان لاتے ہیں اور تجھ پر بھروسہ کرتے ہیں، تیری اچھی تعریف کرتے ہیں، تیرا شکر کرتے ہیں اور تیری ناشکری نہیں کرتے، اور جو تیری نافرمانی کرے اسے ہم چھوڑ دیتے ہیں۔ اے اللہ! ہم تیری ہی عبادت کرتے ہیں اور تیرے ہی لیے نماز پڑھتے اور سجدہ کرتے ہیں، اور تیری ہی طرف دوڑتے اور لپکتے ہیں، تیری رحمت کے امیدوار ہیں اور تیرے عذاب سے ڈرتے ہیں، بے شک تیرا عذاب کافروں کو پہنچنے والا ہے۔',
    english:
      'O Allah! We implore Your help and beg Your forgiveness, and we believe in You and rely on You, and we extol You and we thank You and are not ungrateful to You...',
  },
];

export const HADITH_BOOKS = [
  {
    id: 'bukhari',
    apiEditionAr: 'ara-bukhari',
    apiEditionUr: 'urd-bukhari',
    apiEditionEn: 'eng-bukhari',
    nameUr: 'صحیح البخاری',
    nameAr: 'صحيح البخاري',
    nameEn: 'Sahih al-Bukhari',
    authorUr: 'امام محمد بن اسماعیل البخاری رحمہ اللہ (194ھ - 256ھ)',
    authorEn: 'Imam Muhammad ibn Ismail al-Bukhari',
    totalHadiths: 7563,
    rankUr: 'قرآن کریم کے بعد روئے زمین پر سب سے صحیح ترین کتاب',
    rankEn: 'Most authentic book of Hadith in Islam',
  },
  {
    id: 'muslim',
    apiEditionAr: 'ara-muslim',
    apiEditionUr: 'urd-muslim',
    apiEditionEn: 'eng-muslim',
    nameUr: 'صحیح مسلم',
    nameAr: 'صحيح مسلم',
    nameEn: 'Sahih Muslim',
    authorUr: 'امام مسلم بن الحجاج القشیری رحمہ اللہ (206ھ - 261ھ)',
    authorEn: 'Imam Muslim ibn al-Hajjaj',
    totalHadiths: 7453,
    rankUr: 'صحاح ستہ کی دوسری سب سے مستند کتاب',
    rankEn: 'Second most authentic collection in Sahih Sittah',
  },
  {
    id: 'abudawud',
    apiEditionAr: 'ara-abudawud',
    apiEditionUr: 'urd-abudawud',
    apiEditionEn: 'eng-abudawud',
    nameUr: 'سنن ابی داؤد',
    nameAr: 'سنن أبي داود',
    nameEn: 'Sunan Abi Dawood',
    authorUr: 'امام ابو داؤد سلیمان بن اشعث السجستانی رحمہ اللہ (202ھ - 275ھ)',
    authorEn: 'Imam Abu Dawood al-Sijistani',
    totalHadiths: 5274,
    rankUr: 'فقہی احکام اور مسائل کی جامع ترین کتاب',
    rankEn: 'Premier collection of legal and rulings Ahadith',
  },
  {
    id: 'tirmidhi',
    apiEditionAr: 'ara-tirmidhi',
    apiEditionUr: 'urd-tirmidhi',
    apiEditionEn: 'eng-tirmidhi',
    nameUr: 'جامع الترمذی',
    nameAr: 'جامع الترمذي',
    nameEn: 'Jami at-Tirmidhi',
    authorUr: 'امام ابو عیسیٰ محمد بن عیسیٰ الترمذی رحمہ اللہ (209ھ - 279ھ)',
    authorEn: 'Imam Abu Isa at-Tirmidhi',
    totalHadiths: 3956,
    rankUr: 'احادیث کے درجات اور فقہاء کے مذاہب کی جامع کتاب',
    rankEn: 'Comprehensive collection with Hadith gradings & juristic commentary',
  },
  {
    id: 'nasai',
    apiEditionAr: 'ara-nasai',
    apiEditionUr: 'urd-nasai',
    apiEditionEn: 'eng-nasai',
    nameUr: 'سنن النسائی',
    nameAr: 'سنن النسائي',
    nameEn: "Sunan an-Nasa'i",
    authorUr: 'امام احمد بن شعیب النسائی رحمہ اللہ (215ھ - 303ھ)',
    authorEn: "Imam Ahmad ibn Shu'ayb an-Nasa'i",
    totalHadiths: 5758,
    rankUr: 'شرائطِ صحت میں سنن کی سب سے مضبوط کتاب',
    rankEn: 'Renowned for strict narrator authentication standards',
  },
  {
    id: 'ibnmajah',
    apiEditionAr: 'ara-ibnmajah',
    apiEditionUr: 'urd-ibnmajah',
    apiEditionEn: 'eng-ibnmajah',
    nameUr: 'سنن ابن ماجہ',
    nameAr: 'سنن ابن ماجه',
    nameEn: 'Sunan Ibn Majah',
    authorUr: 'امام محمد بن یزید ابن ماجہ القزوینی رحمہ اللہ (209ھ - 273ھ)',
    authorEn: 'Imam Muhammad ibn Yazid Ibn Majah',
    totalHadiths: 4341,
    rankUr: 'صحاح ستہ کی چھٹی مشہور اور جامع کتاب',
    rankEn: 'Sixth canonical collection of Sahih Sittah',
  },
];

export const VERIFIED_AHADITH = [
  {
    id: 'bukhari-1',
    bookId: 'bukhari',
    bookNameUr: 'صحیح البخاری',
    bookNameEn: 'Sahih al-Bukhari',
    hadithNumber: 1,
    chapterUr: 'کتاب الوحی — اعمال کا دارومدار نیتوں پر ہے',
    chapterEn: 'Book of Revelation — Actions are judged by intentions',
    narratorUr: 'امیر المؤمنین سیدنا عمر بن خطاب رضی اللہ عنہ',
    narratorEn: 'Umar ibn al-Khattab (RA)',
    gradeUr: 'صحیح (متفق علیہ)',
    gradeEn: 'Sahih (Agreed Upon)',
    category: 'FAITH',
    arabic:
      'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى، فَمَنْ كَانَتْ هِجْرَتُهُ إِلَى دُنْيَا يُصِيبُهَا أَوْ إِلَى امْرَأَةٍ يَنْكِحُهَا فَهِجْرَتُهُ إِلَى مَا هَاجَرَ إِلَيْهِ',
    urdu:
      'بے شک تمام اعمال کا دارومدار نیتوں پر ہے اور ہر شخص کے لیے وہی ہے جس کی اس نے نیت کی۔ پس جس کی ہجرت اللہ اور اس کے رسول ﷺ کی طرف ہو تو اس کی ہجرت اللہ اور اس کے رسول ﷺ کی طرف شمار ہوگی، اور جس کی ہجرت دنیا کمانے کے لیے ہو تو اس کی ہجرت اسی طرف ہوگی۔',
    english:
      'The reward of deeds depends upon the intentions, and every person will get the reward according to what he has intended.',
    explanationUr:
      'یہ حدیث اسلام کے بنیادی اصولوں میں سے ایک ہے۔ قرآن پاک پڑھنے، حفظ کرنے، نماز پڑھنے اور ہر نیک عمل میں اخلاص اور صرف اللہ تعالیٰ کی رضا کی نیت شرطِ اول ہے۔',
    explanationEn:
      'Sincerity of intention for the sake of Allah is the foundation of every act of worship including Hifz-ul-Quran and Salah.',
  },
  {
    id: 'bukhari-5027',
    bookId: 'bukhari',
    bookNameUr: 'صحیح البخاری',
    bookNameEn: 'Sahih al-Bukhari',
    hadithNumber: 5027,
    chapterUr: 'کتاب فضائل القرآن — تم میں سب سے بہترین شخص کون ہے؟',
    chapterEn: 'Book of Virtues of the Quran — The Best Amongst You',
    narratorUr: 'سیدنا عثمان بن عفان رضی اللہ عنہ',
    narratorEn: 'Uthman ibn Affan (RA)',
    gradeUr: 'صحیح البخاری',
    gradeEn: 'Sahih al-Bukhari',
    category: 'QURAN',
    arabic: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ',
    urdu: 'تم میں سے سب سے بہترین شخص وہ ہے جو قرآن مجید سیکھے اور دوسروں کو سکھائے۔',
    english: 'The best among you (Muslims) are those who learn the Quran and teach it.',
    explanationUr:
      'اس حدیثِ مبارکہ میں قرآن پاک کے طالب علم (حفظ و ناظرہ کرنے والے) اور قرآن کے استاد (معلم) دونوں کو پوری امت کا سب سے افضل اور بہترین انسان قرار دیا گیا ہے۔',
    explanationEn:
      'Establishes the supreme honor of both the student who memorizes/learns the Quran and the Ustad who teaches it.',
  },
  {
    id: 'bukhari-528',
    bookId: 'bukhari',
    bookNameUr: 'صحیح البخاری',
    bookNameEn: 'Sahih al-Bukhari',
    hadithNumber: 528,
    chapterUr: 'کتاب مواقیت الصلاۃ — پانچ نمازوں سے گناہوں کی معافی',
    chapterEn: 'Book of Prayer Times — Five Daily Prayers Erase Sins',
    narratorUr: 'سیدنا ابوہریرہ رضی اللہ عنہ',
    narratorEn: 'Abu Hurairah (RA)',
    gradeUr: 'صحیح (متفق علیہ)',
    gradeEn: 'Sahih (Agreed Upon)',
    category: 'NAMAZ',
    arabic:
      'أَرَأَيْتُمْ لَوْ أَنَّ نَهَرًا بِبَابِ أَحَدِكُمْ يَغْتَسِلُ فِيهِ كُلَّ يَوْمٍ خَمْسًا، مَا تَقُولُ ذَلِكَ يُبْقِي مِنْ دَرَنِهِ؟ قَالُوا: لاَ يُبْقِي مِنْ دَرَنِهِ شَيْئًا. قَالَ: فَذَلِكَ مِثْلُ الصَّلَوَاتِ الْخَمْسِ، يَمْحُو اللَّهُ بِهِ الْخَطَايَا',
    urdu:
      'بھلا بتاؤ اگر تم میں سے کسی کے دروازے پر نہر بہتی ہو اور وہ اس میں روزانہ پانچ مرتبہ نہائے، تو کیا اس کے جسم پر کچھ میل کچیل باقی رہے گا؟ صحابہ نے عرض کیا: کچھ بھی باقی نہیں رہے گا۔ آپ ﷺ نے فرمایا: یہی مثال پانچوں فرض نمازوں کی ہے کہ اللہ تعالیٰ ان کے ذریعے گناہوں کو مٹا دیتا ہے۔',
    english:
      'If there was a river at the door of anyone of you and he took a bath in it five times a day, would any dirt remain on him? That is the example of the five daily prayers with which Allah blots out sins.',
    explanationUr:
      'روزانہ پانچ وقت کی نماز پابندی کے ساتھ ادا کرنے سے انسان کا دل اور روح گناہوں سے بالکل پاک و صاف ہو جاتے ہیں۔',
    explanationEn:
      'Consistent performance of the 5 daily prayers purifies the believer spiritually five times every day.',
  },
  {
    id: 'bukhari-527',
    bookId: 'bukhari',
    bookNameUr: 'صحیح البخاری',
    bookNameEn: 'Sahih al-Bukhari',
    hadithNumber: 527,
    chapterUr: 'کتاب مواقیت الصلاۃ — اللہ کے نزدیک سب سے محبوب عمل: وقت پر نماز اور والدین سے حسنِ سلوک',
    chapterEn: 'Deeds Most Beloved to Allah: Prayer on Time & Kindness to Parents',
    narratorUr: 'سیدنا عبداللہ بن مسعود رضی اللہ عنہ',
    narratorEn: 'Abdullah ibn Masud (RA)',
    gradeUr: 'صحیح (متفق علیہ)',
    gradeEn: 'Sahih (Agreed Upon)',
    category: 'NAMAZ',
    arabic:
      'سَأَلْتُ النَّبِيَّ ﷺ: أَيُّ الْعَمَلِ أَحَبُّ إِلَى اللَّهِ؟ قَالَ: الصَّلاَةُ عَلَى وَقْتِهَا. قَالَ: ثُمَّ أَيٌّ؟ قَالَ: ثُمَّ بِرُّ الْوَالِدَيْنِ',
    urdu:
      'میں نے نبی کریم ﷺ سے پوچھا: اللہ تعالیٰ کو کون سا عمل سب سے زیادہ محبوب ہے؟ آپ ﷺ نے فرمایا: وقت پر نماز ادا کرنا۔ میں نے پوچھا: اس کے بعد کون سا؟ فرمایا: والدین کے ساتھ نیک سلوک کرنا۔',
    english:
      'I asked the Prophet: Which deed is most beloved to Allah? He replied: To offer the prayers at their early stated fixed times. I asked: What is next? He replied: To be good and dutiful to one’s parents.',
    explanationUr:
      'اس حدیث میں نماز کو وقت پر ادا کرنے اور والدین کی فرمانبرداری کو اللہ کے نزدیک سب سے افضل اعمال قرار دیا گیا ہے۔',
    explanationEn:
      'Combines punctual Salah and honoring parents as the two highest priorities of a Muslim.',
  },
  {
    id: 'muslim-798',
    bookId: 'muslim',
    bookNameUr: 'صحیح مسلم',
    bookNameEn: 'Sahih Muslim',
    hadithNumber: 798,
    chapterUr: 'کتاب صلاۃ المسافرین — ماہر حافظِ قرآن اور اٹک کر پڑھنے والے کا مقام',
    chapterEn: 'Virtue of the Skilled Reciter of the Quran',
    narratorUr: 'ام المؤمنین سیدہ عائشہ صدیقہ رضی اللہ عنہا',
    narratorEn: 'Aisha Siddiqah (RA)',
    gradeUr: 'صحیح (متفق علیہ)',
    gradeEn: 'Sahih (Agreed Upon)',
    category: 'QURAN',
    arabic:
      'الْمَاهِرُ بِالْقُرْآنِ مَعَ السَّفَرَةِ الْكِرَامِ الْبَرَرَةِ، وَالَّذِي يَقْرَأُ الْقُرْآنَ وَيَتَتَعْتَعُ فِيهِ وَهُوَ عَلَيْهِ شَاقٌّ لَهُ أَجْرَانِ',
    urdu:
      'قرآن مجید کا ماہر (جو روانی اور تجوید سے پڑھتا ہو) معزز اور نیک فرشتوں کے ساتھ ہوگا، اور جو شخص قرآن پڑھتا ہے اور اس میں اٹکتا ہے اور مشقت اٹھاتا ہے تو اس کے لیے دوہرا اجر ہے۔',
    english:
      'The one who is proficient in the recitation of the Quran will be with the honorable and obedient scribes (angels), and he who recites the Quran and finds it difficult to recite, doing his best, will have a double reward.',
    explanationUr:
      'یہ حدیث حفظ کرنے والے طلباء کے لیے عظیم خوشخبری ہے: اگر سبق روانی سے یاد ہو جائے تو فرشتوں کا ساتھ ملتا ہے، اور اگر یاد کرنے میں محنت اور اٹکن پیش آئے تو اللہ تعالیٰ دوگنا ثواب عطا فرماتا ہے۔',
    explanationEn:
      'Huge encouragement for Hifz students: mastering recitation places one with noble angels, while struggling to memorize earns double reward.',
  },
  {
    id: 'muslim-804',
    bookId: 'muslim',
    bookNameUr: 'صحیح مسلم',
    bookNameEn: 'Sahih Muslim',
    hadithNumber: 804,
    chapterUr: 'کتاب صلاۃ المسافرین — قیامت کے دن قرآن کی سفارش',
    chapterEn: 'The Quran Will Intercede on the Day of Judgment',
    narratorUr: 'سیدنا ابوامامہ باہلی رضی اللہ عنہ',
    narratorEn: 'Abu Umamah al-Bahili (RA)',
    gradeUr: 'صحیح مسلم',
    gradeEn: 'Sahih Muslim',
    category: 'QURAN',
    arabic: 'اقْرَءُوا الْقُرْآنَ فَإِنَّهُ يَأْتِي يَوْمَ الْقِيَامَةِ شَفِيعًا لأَصْحَابِهِ',
    urdu: 'قرآن مجید کی تلاوت کیا کرو، کیونکہ یہ قیامت کے دن اپنے پڑھنے والوں کے لیے شفاعت (سفارش) کرنے والا بن کر آئے گا۔',
    english:
      'Recite the Quran, for on the Day of Resurrection it will come as an intercessor for its companions.',
    explanationUr:
      'روزانہ قرآن پاک کا سبق، سبقی اور منزل پڑھنے والا شخص قیامت کے دن قرآن کریم کی خصوصی شفاعت کا حقدار بنے گا۔',
    explanationEn:
      'Regular companions of the Quran will be defended and interceded for by the Quran on the Day of Judgment.',
  },
  {
    id: 'muslim-1631',
    bookId: 'muslim',
    bookNameUr: 'صحیح مسلم',
    bookNameEn: 'Sahih Muslim',
    hadithNumber: 1631,
    chapterUr: 'کتاب الوصیۃ — مرنے کے بعد جاری رہنے والے تین اعمال (صدقہ جاریہ و نیک اولاد)',
    chapterEn: 'Book of Wills — Ongoing Charity, Beneficial Knowledge & Pious Child',
    narratorUr: 'سیدنا ابوہریرہ رضی اللہ عنہ',
    narratorEn: 'Abu Hurairah (RA)',
    gradeUr: 'صحیح مسلم',
    gradeEn: 'Sahih Muslim',
    category: 'PARENTS',
    arabic:
      'إِذَا مَاتَ الإِنْسَانُ انْقَطَعَ عَنْهُ عَمَلُهُ إِلاَّ مِنْ ثَلاَثَةٍ: إِلاَّ مِنْ صَدَقَةٍ جَارِيَةٍ، أَوْ عِلْمٍ يُنْتَفَعُ بِهِ، أَوْ وَلَدٍ صَالِحٍ يَدْعُو لَهُ',
    urdu:
      'جب انسان فوت ہو جاتا ہے تو اس کے اعمال کا سلسلہ منقطع ہو جاتا ہے سوائے تین چیزوں کے: صدقہ جاریہ، یا ایسا علم جس سے فائدہ اٹھایا جائے، یا نیک اولاد جو اس کے لیے دعا کرے۔',
    english:
      'When a man dies, his deeds come to an end except for three things: Sadaqah Jariyah (ceaseless charity), a knowledge which is beneficial, or a virtuous descendant who prays for him.',
    explanationUr:
      'والدین جب اپنے بچے کو قرآن پاک حفظ کرواتے ہیں اور دینی تعلیم دیتے ہیں، تو وہ بچہ والدین کے لیے زندگی بھر اور مرنے کے بعد بھی صدقہ جاریہ بن جاتا ہے۔',
    explanationEn:
      'Parents who educate their child in Quran and Islam gain everlasting Sadaqah Jariyah.',
  },
  {
    id: 'muslim-223',
    bookId: 'muslim',
    bookNameUr: 'صحیح مسلم',
    bookNameEn: 'Sahih Muslim',
    hadithNumber: 223,
    chapterUr: 'کتاب الطہارۃ — پاکیزگی نصف ایمان ہے اور نماز نور ہے',
    chapterEn: 'Book of Purification — Purity is Half of Faith & Prayer is Light',
    narratorUr: 'سیدنا ابومالک اشعری رضی اللہ عنہ',
    narratorEn: 'Abu Malik al-Ash’ari (RA)',
    gradeUr: 'صحیح مسلم',
    gradeEn: 'Sahih Muslim',
    category: 'NAMAZ',
    arabic:
      'الطُّهُورُ شَطْرُ الإِيمَانِ، وَالْحَمْدُ لِلَّهِ تَمْلأُ الْمِيزَانَ، وَسُبْحَانَ اللَّهِ وَالْحَمْدُ لِلَّهِ تَمْلآَنِ مَا بَيْنَ السَّمَاوَاتِ وَالأَرْضِ، وَالصَّلاَةُ نُورٌ',
    urdu:
      'پاکیزگی (وضو اور طہارت) آدھا ایمان ہے، اور "الحمد للہ" اعمال کے ترازو کو بھر دیتا ہے، اور "سبحان اللہ والحمد للہ" آسمانوں اور زمین کے درمیان خلا کو بھر دیتے ہیں، اور نماز نور ہے۔',
    english:
      'Cleanliness is half of faith, Alhamdulillah fills the scale, SubhanAllah and Alhamdulillah fill what is between the heavens and the earth, and Prayer (Salah) is a light.',
    explanationUr:
      'وضو، تسبیحات اور نماز مومن کے دل، چہرے اور قبر و آخرت کو نور سے منور کر دیتے ہیں۔',
    explanationEn:
      'Highlights the immense spiritual light of Wudu, Tasbeeh, and daily Salah.',
  },
  {
    id: 'abudawud-1453',
    bookId: 'abudawud',
    bookNameUr: 'سنن ابی داؤد',
    bookNameEn: 'Sunan Abi Dawood',
    hadithNumber: 1453,
    chapterUr: 'کتاب الوتر — حافظِ قرآن کے والدین کو قیامت کے دن سورج سے زیادہ روشن تاج پہنایا جائے گا',
    chapterEn: 'Crown of Light for the Parents of a Hafiz-e-Quran',
    narratorUr: 'سیدنا سہل بن معاذ الجہنی رضی اللہ عنہ',
    narratorEn: 'Sahl ibn Muadh al-Juhani (RA)',
    gradeUr: 'حسن (سنن ابی داؤد)',
    gradeEn: 'Hasan (Sunan Abi Dawood)',
    category: 'PARENTS',
    arabic:
      'مَنْ قَرَأَ الْقُرْآنَ وَعَمِلَ بِمَا فِيهِ أُلْبِسَ وَالِدَاهُ تَاجًا يَوْمَ الْقِيَامَةِ ضَوْءُهُ أَحْسَنُ مِنْ ضَوْءِ الشَّمْسِ فِي بُيُوتِ الدُّنْيَا',
    urdu:
      'جس نے قرآن مجید پڑھا اور اس پر عمل کیا، تو قیامت کے دن اس کے والدین کو ایسا تاج پہنایا جائے گا جس کی روشنی دنیا کے گھروں میں چمکنے والے سورج کی روشنی سے بھی زیادہ حسین اور روشن ہوگی۔',
    english:
      'Whoever recites the Quran and acts according to what is in it, his parents will be crowned on the Day of Resurrection with a crown whose light is brighter than the light of the sun.',
    explanationUr:
      'حافظِ قرآن بچے کے والدین کے لیے اس سے بڑی سعادت کیا ہو سکتی ہے کہ قیامت کے میدان میں اللہ تعالیٰ ان کے سر پر نور کا تاج سجائے گا۔',
    explanationEn:
      'A tremendous glad tiding for parents supporting their children in Hifz-ul-Quran.',
  },
  {
    id: 'abudawud-495',
    bookId: 'abudawud',
    bookNameUr: 'سنن ابی داؤد',
    bookNameEn: 'Sunan Abi Dawood',
    hadithNumber: 495,
    chapterUr: 'کتاب الصلاۃ — بچوں کو سات سال کی عمر میں نماز کا حکم دو',
    chapterEn: 'Book of Prayer — Teach Children to Pray at Age Seven',
    narratorUr: 'سیدنا عبداللہ بن عمرو بن العاص رضی اللہ عنہما',
    narratorEn: 'Abdullah ibn Amr (RA)',
    gradeUr: 'حسن صحیح (سنن ابی داؤد)',
    gradeEn: 'Hasan Sahih',
    category: 'NAMAZ',
    arabic: 'مُرُوا أَوْلاَدَكُمْ بِالصَّلاَةِ وَهُمْ أَبْنَاءُ سَبْعِ سِنِينَ',
    urdu: 'اپنی اولاد کو نماز کا حکم دو جب وہ سات برس کے ہو جائیں اور دس برس کی عمر میں انہیں نماز کا پابند بناؤ۔',
    english: 'Command your children to pray when they become seven years old.',
    explanationUr:
      'مدرسہ کے اساتذہ اور والدین دونوں کی مشترکہ ذمہ داری ہے کہ بچے کے روزانہ سبق کے ساتھ ساتھ اس کی پانچوں نمازوں کی عادت اور نگرانی بھی کریں۔',
    explanationEn:
      'Highlights why tracking a student’s daily 5 prayers alongside Hifz progress is essential for parents and teachers.',
  },
  {
    id: 'tirmidhi-2910',
    bookId: 'tirmidhi',
    bookNameUr: 'جامع الترمذی',
    bookNameEn: 'Jami at-Tirmidhi',
    hadithNumber: 2910,
    chapterUr: 'کتاب فضائل القرآن — قرآن کے ہر حرف پر دس نیکیاں',
    chapterEn: 'Book of Virtues of the Quran — Ten Rewards for Every Letter',
    narratorUr: 'سیدنا عبداللہ بن مسعود رضی اللہ عنہ',
    narratorEn: 'Abdullah ibn Masud (RA)',
    gradeUr: 'حسن صحیح (جامع الترمذی)',
    gradeEn: 'Hasan Sahih',
    category: 'QURAN',
    arabic:
      'مَنْ قَرَأَ حَرْفًا مِنْ كِتَابِ اللَّهِ فَلَهُ بِهِ حَسَنَةٌ، وَالْحَسَنَةُ بِعَشْرِ أَمْثَالِهَا، لاَ أَقُولُ الم حَرْفٌ، وَلَكِنْ أَلِفٌ حَرْفٌ وَلاَمٌ حَرْفٌ وَمِيمٌ حَرْفٌ',
    urdu:
      'جس شخص نے اللہ کی کتاب (قرآن مجید) کا ایک حرف پڑھا تو اس کے لیے اس کے بدلے ایک نیکی ہے، اور ہر نیکی دس گنا بڑھا دی جاتی ہے۔ میں یہ نہیں کہتا کہ "الم" ایک حرف ہے، بلکہ الف ایک حرف ہے، لام ایک حرف ہے اور میم ایک حرف ہے۔',
    english:
      'Whoever recites a letter from the Book of Allah, he will be credited with a good deed, and a good deed gets a ten-fold reward.',
    explanationUr:
      'جب طالب علم روزانہ ایک صفحہ یا ایک رکوع سبق اور منزل پڑھتا ہے تو اس کے نامہ اعمال میں لاکھوں نیکیاں درج ہو جاتی ہیں۔',
    explanationEn:
      'Every single letter of Sabq, Sabqi, and Manzil multiplies the student’s rewards tenfold.',
  },
  {
    id: 'tirmidhi-2914',
    bookId: 'tirmidhi',
    bookNameUr: 'جامع الترمذی',
    bookNameEn: 'Jami at-Tirmidhi',
    hadithNumber: 2914,
    chapterUr: 'کتاب فضائل القرآن — جنت میں حافظِ قرآن کے درجات',
    chapterEn: 'Rank of the Hafiz in Paradise',
    narratorUr: 'سیدنا عبداللہ بن عمرو رضی اللہ عنہما',
    narratorEn: 'Abdullah ibn Amr (RA)',
    gradeUr: 'حسن صحیح (جامع الترمذی)',
    gradeEn: 'Hasan Sahih',
    category: 'QURAN',
    arabic:
      'يُقَالُ لِصَاحِبِ الْقُرْآنِ: اقْرَأْ وَارْتَقِ وَرَتِّلْ كَمَا كُنْتَ تُرَتِّلُ فِي الدُّنْيَا، فَإِنَّ مَنْزِلَتَكَ عِنْدَ آخِرِ آيَةٍ تَقْرَؤُهَا',
    urdu:
      'قیامت کے دن صاحبِ قرآن (حافظ و قاری) سے کہا جائے گا: قرآن پڑھتا جا اور جنت کے درجات چڑھتا جا، اور اسی طرح ٹھہر ٹھہر کر تلاوت کر جیسے تو دنیا میں ترتیل سے پڑھتا تھا، کیونکہ جنت میں تیرا مقام اس آخری آیت کے پاس ہوگا جو تو پڑھے گا۔',
    english:
      'It will be said to the companion of the Quran: Recite and ascend in rank, and recite with Tartil as you used to recite in the world, for your rank will be at the last Ayah you recite.',
    explanationUr:
      'حفظِ قرآن کی منزل (دہرائی) جتنی پختہ ہوگی، جنت میں انسان کا درجہ اتنا ہی بلند تر ہوگا۔',
    explanationEn:
      'Every memorized Ayah elevates the believer’s station in Jannah.',
  },
  {
    id: 'nasai-3939',
    bookId: 'nasai',
    bookNameUr: 'سنن النسائی',
    bookNameEn: "Sunan an-Nasa'i",
    hadithNumber: 3939,
    chapterUr: 'کتاب عشرۃ النساء — میری آنکھوں کی ٹھنڈک نماز میں رکھی گئی ہے',
    chapterEn: 'Coolness of the Prophet’s Eyes in Prayer',
    narratorUr: 'سیدنا انس بن مالک رضی اللہ عنہ',
    narratorEn: 'Anas ibn Malik (RA)',
    gradeUr: 'صحیح (سنن النسائی)',
    gradeEn: 'Sahih',
    category: 'NAMAZ',
    arabic: 'وَجُعِلَتْ قُرَّةُ عَيْنِي فِي الصَّلاَةِ',
    urdu: 'اور میری آنکھوں کی ٹھنڈک نماز میں رکھی گئی ہے۔',
    english: 'And the coolness of my eyes has been placed in prayer (Salah).',
    explanationUr:
      'مومن کے دل کا حقیقی سکون اور اطمینان اللہ کے حضور خشوع و خضوع کے ساتھ نماز ادا کرنے میں ہے۔',
    explanationEn:
      'True inner peace and joy of the heart are found in standing before Allah in prayer.',
  },
  {
    id: 'nasai-462',
    bookId: 'nasai',
    bookNameUr: 'سنن النسائی',
    bookNameEn: "Sunan an-Nasa'i",
    hadithNumber: 462,
    chapterUr: 'کتاب الصلاۃ — قیامت کے دن سب سے پہلے نماز کا حساب ہوگا',
    chapterEn: 'The First Deed Accounted for on the Day of Judgment is Salah',
    narratorUr: 'سیدنا ابوہریرہ رضی اللہ عنہ',
    narratorEn: 'Abu Hurairah (RA)',
    gradeUr: 'صحیح (سنن النسائی)',
    gradeEn: 'Sahih',
    category: 'NAMAZ',
    arabic:
      'إِنَّ أَوَّلَ مَا يُحَاسَبُ بِهِ الْعَبْدُ يَوْمَ الْقِيَامَةِ مِنْ عَمَلِهِ صَلَاتُهُ، فَإِنْ صَلُحَتْ فَقَدْ أَفْلَحَ وَأَنْجَحَ',
    urdu:
      'بے شک قیامت کے دن بندے کے اعمال میں سے سب سے پہلے اس کی نماز کا حساب لیا جائے گا، پس اگر اس کی نماز درست نکلی تو وہ کامیاب اور بامراد ہو گیا۔',
    english:
      'The first thing for which a person will be brought to account on the Day of Resurrection will be his prayer (Salah). If it is sound, he will succeed and prosper.',
    explanationUr:
      'پانچوں نمازوں کی پابندی دنیا اور آخرت کی کامیابی کی سب سے پہلی کنجی ہے۔',
    explanationEn:
      'Establishing the 5 daily prayers is the primary key to salvation on the Day of Judgment.',
  },
  {
    id: 'ibnmajah-224',
    bookId: 'ibnmajah',
    bookNameUr: 'سنن ابن ماجہ',
    bookNameEn: 'Sunan Ibn Majah',
    hadithNumber: 224,
    chapterUr: 'مقدمہ — علم حاصل کرنا ہر مسلمان پر فرض ہے',
    chapterEn: 'Seeking Knowledge is Obligatory upon Every Muslim',
    narratorUr: 'سیدنا انس بن مالک رضی اللہ عنہ',
    narratorEn: 'Anas ibn Malik (RA)',
    gradeUr: 'صحیح (سنن ابن ماجہ)',
    gradeEn: 'Sahih',
    category: 'FAITH',
    arabic: 'طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ',
    urdu: 'علمِ دین حاصل کرنا ہر مسلمان (مرد اور عورت) پر فرض ہے۔',
    english: 'Seeking knowledge is a duty upon every Muslim.',
    explanationUr:
      'قرآن کریم، سنتِ نبوی ﷺ اور فرائضِ دین کا علم سیکھنا ہر مسلمان کی سب سے پہلی ذمہ داری ہے۔',
    explanationEn:
      'Learning the Quran, Sunnah, and essential Islamic obligations is compulsory for every believer.',
  },
  {
    id: 'ibnmajah-3663',
    bookId: 'ibnmajah',
    bookNameUr: 'سنن ابن ماجہ',
    bookNameEn: 'Sunan Ibn Majah',
    hadithNumber: 3663,
    chapterUr: 'کتاب الادب — والد کی رضا میں اللہ کی رضا ہے',
    chapterEn: 'Book of Etiquette — Allah’s Pleasure is in the Parent’s Pleasure',
    narratorUr: 'سیدنا عبداللہ بن عمرو رضی اللہ عنہما',
    narratorEn: 'Abdullah ibn Amr (RA)',
    gradeUr: 'صحیح',
    gradeEn: 'Sahih',
    category: 'PARENTS',
    arabic: 'رِضَا الرَّبِّ فِي رِضَا الْوَالِدِ، وَسَخَطُ الرَّبِّ فِي سَخَطِ الْوَالِدِ',
    urdu: 'رب تعالیٰ کی خوشنودی والد کی خوشنودی میں ہے اور رب کی ناراضگی والد کی ناراضگی میں ہے۔',
    english:
      'The pleasure of the Lord lies in the pleasure of the parent, and the anger of the Lord lies in the anger of the parent.',
    explanationUr:
      'طالب علم کے لیے اپنے والدین اور اساتذہ کا ادب و احترام ہی علم میں برکت کا سب سے بڑا ذریعہ ہے۔',
    explanationEn:
      'Respecting and pleasing one’s parents brings Allah’s direct pleasure and barakah in knowledge.',
  },
];

export const TASBEEH_PRESETS = [
  {
    id: 'subhanallah',
    arabic: 'سُبْحَانَ اللَّهِ',
    urdu: 'اللہ ہر عیب سے پاک ہے',
    english: 'Glory be to Allah',
    target: 33,
    virtueUr: 'ہر نماز کے بعد 33 مرتبہ پڑھنے سے گناہ سمندر کی جھاگ کے برابر بھی ہوں تو معاف ہو جاتے ہیں (صحیح مسلم)۔',
  },
  {
    id: 'alhamdulillah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    urdu: 'تمام تعریفیں اللہ ہی کے لیے ہیں',
    english: 'All Praise is due to Allah',
    target: 33,
    virtueUr: 'الحمد للہ میزانِ اعمال کو نیکیوں سے بھر دیتا ہے (صحیح مسلم 223)۔',
  },
  {
    id: 'allahuakbar',
    arabic: 'اللَّهُ أَكْبَرُ',
    urdu: 'اللہ سب سے بڑا ہے',
    english: 'Allah is the Greatest',
    target: 34,
    virtueUr: 'تسبیحِ فاطمہ مکمل کرنے کے لیے 34 مرتبہ اللہ اکبر پڑھیں (صحیح مسلم)۔',
  },
  {
    id: 'subhanallahi_wabihamdihi',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    urdu: 'اللہ پاک ہے اپنی تعریف کے ساتھ، اللہ پاک ہے جو عظمت والا ہے',
    english: 'Glory and praise be to Allah; Glory be to Allah, the Supreme',
    target: 100,
    virtueUr: 'زبان پر ہلکے، ترازو میں بھاری اور رحمٰن کو بے حد محبوب کلمات (صحیح البخاری 6406)۔',
  },
  {
    id: 'kalimah_tawheed',
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    urdu: 'اللہ کے سوا کوئی معبود نہیں، وہ اکیلا ہے اس کا کوئی شریک نہیں، اسی کی بادشاہی اور اسی کی تعریف ہے اور وہ ہر چیز پر قادر ہے',
    english: 'None has the right to be worshipped but Allah alone, Who has no partner...',
    target: 100,
    virtueUr: 'دن میں 100 مرتبہ پڑھنے والے کو دس غلام آزاد کرنے کا ثواب اور سو نیکیاں ملتی ہیں اور شام تک شیطان سے حفاظت رہتی ہے (صحیح البخاری 3293)۔',
  },
  {
    id: 'astaghfirullah',
    arabic: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ',
    urdu: 'میں عظمت والے اللہ سے بخشش مانگتا ہوں جس کے سوا کوئی معبود نہیں، جو زندہ اور قائم رکھنے والا ہے، اور اسی کی طرف توبہ کرتا ہوں',
    english: 'I seek forgiveness from Allah the Mighty and repent to Him',
    target: 100,
    virtueUr: 'نبی کریم ﷺ دن میں سو مرتبہ اللہ سے استغفار فرماتے تھے (صحیح مسلم 2702)۔',
  },
  {
    id: 'durood',
    arabic: 'اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
    urdu: 'اے اللہ! ہمارے نبی محمد ﷺ پر درود و سلام اور برکتیں نازل فرما',
    english: 'O Allah, send blessings and peace upon our Prophet Muhammad',
    target: 100,
    virtueUr: 'جو مجھ پر ایک مرتبہ درود بھیجتا ہے، اللہ اس پر دس رحمتیں نازل فرماتا ہے (صحیح مسلم 408)۔',
  },
  {
    id: 'lahawla',
    arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    urdu: 'گناہ سے بچنے کی طاقت اور نیکی کرنے کی قوت صرف اللہ ہی کی توفیق سے ہے',
    english: 'There is no power and no strength except with Allah',
    target: 100,
    virtueUr: 'یہ کلمہ جنت کے خزانوں میں سے ایک خزانہ ہے (صحیح البخاری 4205)۔',
  },
  {
    id: 'ayat_karimah',
    arabic: 'لَا إِلَٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ',
    urdu: 'تیرے سوا کوئی معبود نہیں، تو پاک ہے، بے شک میں ہی قصورواروں میں سے تھا',
    english: 'There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers',
    target: 100,
    virtueUr: 'سیدنا یونس علیہ السلام کی دعا: جو مسلمان کسی بھی پریشانی میں اس کے ذریعے دعا کرے اللہ اس کی دعا قبول فرماتا ہے (جامع الترمذی 3505)۔',
  },
  {
    id: 'hasbunallah',
    arabic: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ',
    urdu: 'ہمیں اللہ ہی کافی ہے اور وہ بہترین کارساز ہے',
    english: 'Sufficient for us is Allah, and He is the best Disposer of affairs',
    target: 100,
    virtueUr: 'سیدنا ابراہیم علیہ السلام اور سیدنا محمد ﷺ نے مشکلات کے وقت یہ کلمہ پڑھا (صحیح البخاری 4563)۔',
  },
  {
    id: 'kalimah_tamjeed',
    arabic: 'سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَٰهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ',
    urdu: 'اللہ پاک ہے، اور سب تعریف اللہ کے لیے ہے، اور اللہ کے سوا کوئی معبود نہیں، اور اللہ سب سے بڑا ہے',
    english: 'Glory be to Allah, all praise is due to Allah, there is no god but Allah, and Allah is the Greatest',
    target: 100,
    virtueUr: 'یہ چار کلمات نبی کریم ﷺ کو ہر اس چیز سے زیادہ محبوب ہیں جس پر سورج طلوع ہوتا ہے (صحیح مسلم 2695)۔',
  },
  {
    id: 'ya_hayyu',
    arabic: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ',
    urdu: 'اے ہمیشہ زندہ رہنے والے، اے سب کو قائم رکھنے والے! میں تیری رحمت کے وسیلے سے مدد مانگتا ہوں',
    english: 'O Ever-Living, O Sustainer of all, by Your mercy I seek help',
    target: 33,
    virtueUr: 'نبی کریم ﷺ کو جب کوئی اہم معاملہ یا پریشانی پیش آتی تو یہ دعا کثرت سے پڑھتے (جامع الترمذی 3524)۔',
  },
];

export const SUBAH_SHAM_AZKAR = [
  {
    id: 'azkar-1',
    timeCategory: 'MORNING',
    titleUr: 'آیت الکرسی (صبح و شام اور ہر فرض نماز کے بعد)',
    titleEn: 'Ayat-ul-Kursi (Morning, Evening & After Every Obligatory Prayer)',
    repeatCount: 1,
    arabic:
      'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
    urdu:
      'اللہ وہ ہے جس کے سوا کوئی معبود نہیں، زندہ ہے، سب کو تھامنے والا ہے، نہ اسے اونگھ آتی ہے اور نہ نیند۔ جو کچھ آسمانوں اور زمین میں ہے سب اسی کا ہے۔۔۔ اور وہی بلند مرتبہ عظمت والا ہے۔',
    referenceUr: 'سورۃ البقرۃ: 255 | سنن النسائی الکبریٰ (9928)',
    virtueUr: 'جو شخص ہر فرض نماز کے بعد آیت الکرسی پڑھے اسے جنت میں داخل ہونے سے موت کے سوا کوئی چیز نہیں روکتی۔',
  },
  {
    id: 'azkar-2',
    timeCategory: 'MORNING',
    titleUr: 'سید الاستغفار (مغفرت کی سب سے افضل دعا)',
    titleEn: 'Sayyid-ul-Istighfar (The Chief Prayer for Forgiveness)',
    repeatCount: 1,
    arabic:
      'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِي فَاغِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    urdu:
      'اے اللہ! تو ہی میرا رب ہے، تیرے سوا کوئی معبود نہیں، تو نے ہی مجھے پیدا کیا اور میں تیرا بندہ ہوں، اور میں اپنی طاقت کے مطابق تیرے عہد اور وعدے پر قائم ہوں۔ میں اپنے کیے ہوئے اعمال کے شر سے تیری پناہ مانگتا ہوں، میں اپنے اوپر تیری نعمت کا اقرار کرتا ہوں اور اپنے گناہ کا اعتراف کرتا ہوں، پس مجھے بخش دے، کیونکہ تیرے سوا کوئی گناہوں کو نہیں بخش سکتا۔',
    referenceUr: 'صحیح البخاری (6306)',
    virtueUr: 'جو یقین کے ساتھ اسے صبح پڑھے اور شام سے پہلے وفات پا جائے، یا شام کو پڑھے اور صبح سے پہلے وفات پا جائے تو وہ جنتی ہے۔',
  },
  {
    id: 'azkar-3',
    timeCategory: 'MORNING',
    titleUr: 'معوذات (سورۃ الاخلاص، سورۃ الفلق اور سورۃ الناس — 3 مرتبہ)',
    titleEn: 'Three Quls (Surah Ikhlas, Falaq & Nas — 3 Times Morning & Evening)',
    repeatCount: 3,
    arabic:
      'قُلْ هُوَ اللَّهُ أَحَدٌ... ۝ قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ... ۝ قُلْ أَعُوذُ بِرَبِّ النَّاسِ...',
    urdu:
      'سورۃ الاخلاص، سورۃ الفلق اور سورۃ الناس صبح اور شام تین تین مرتبہ پڑھنا۔',
    referenceUr: 'سنن ابی داؤد (5082)، جامع الترمذی (3575)',
    virtueUr: 'نبی کریم ﷺ نے فرمایا: صبح اور شام تین مرتبہ یہ تینوں سورتیں پڑھ لیا کرو، یہ تمہیں ہر چیز سے حفاظت کے لیے کافی ہو جائیں گی۔',
  },
  {
    id: 'azkar-4',
    timeCategory: 'MORNING',
    titleUr: 'صبح کا مسنون ذکر — اللَّهُمَّ بِكَ أَصْبَحْنَا',
    titleEn: 'Morning Supplication for Allah’s Protection',
    repeatCount: 1,
    arabic:
      'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ',
    urdu:
      'اے اللہ! تیری ہی رحمت سے ہم نے صبح کی، تیری ہی مدد سے ہم نے شام کی، تیرے ہی حکم سے ہم جیتے ہیں اور تیرے ہی حکم سے ہم مریں گے اور تیری ہی طرف اٹھ کر جانا ہے۔',
    referenceUr: 'جامع الترمذی (3391)',
    virtueUr: 'دن کا آغاز اللہ کی توحید اور توکل کے ساتھ کرنے کی سنت۔',
  },
  {
    id: 'azkar-5',
    timeCategory: 'MORNING',
    titleUr: 'علمِ نافع، پاکیزہ رزق اور مقبول عمل کی دعا (فجر کے بعد)',
    titleEn: 'Morning Dua for Beneficial Knowledge, Halal Provision & Accepted Deeds',
    repeatCount: 1,
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
    urdu: 'اے اللہ! میں تجھ سے نفع دینے والے علم، پاکیزہ رزق اور قبول ہونے والے عمل کا سوال کرتا ہوں۔',
    referenceUr: 'سنن ابن ماجہ (925)',
    virtueUr: 'نبی کریم ﷺ روزانہ فجر کی نماز سے سلام پھیرنے کے بعد یہ دعا مانگا کرتے تھے۔',
  },
  {
    id: 'azkar-6',
    timeCategory: 'MORNING',
    titleUr: 'دینِ اسلام اور نبی کریم ﷺ پر راضی ہونے کا اقرار (3 مرتبہ)',
    titleEn: 'Declaration of Contentment with Allah, Islam & Prophet Muhammad (3 Times)',
    repeatCount: 3,
    arabic: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا',
    urdu: 'میں اللہ کے رب ہونے، اسلام کے دین ہونے اور محمد ﷺ کے نبی ہونے پر دل سے راضی ہوں۔',
    referenceUr: 'سنن ابی داؤد (5072)، جامع الترمذی (3389)',
    virtueUr: 'جو صبح و شام تین مرتبہ یہ کہے، اللہ پر حق ہے کہ قیامت کے دن اسے راضی اور خوش کر دے۔',
  },
  {
    id: 'azkar-7',
    timeCategory: 'EVENING',
    titleUr: 'ہر قسم کے نقصان اور بلا سے حفاظت کی دعا (3 مرتبہ)',
    titleEn: 'Protection from Every Harm & Calamity (3 Times)',
    repeatCount: 3,
    arabic:
      'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    urdu:
      'اللہ کے نام کے ساتھ جس کے نام کی برکت سے زمین اور آسمان کی کوئی چیز نقصان نہیں پہنچا سکتی، اور وہ خوب سننے والا، سب کچھ جاننے والا ہے۔',
    referenceUr: 'سنن ابی داؤد (5088)، جامع الترمذی (3388)',
    virtueUr: 'جو صبح و شام تین تین مرتبہ یہ کلمات پڑھے اسے کوئی چیز اچانک نقصان نہیں پہنچائے گی۔',
  },
  {
    id: 'azkar-8',
    timeCategory: 'EVENING',
    titleUr: 'شام کا مسنون ذکر — أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ',
    titleEn: 'Evening Remembrance of Allah’s Sovereignty',
    repeatCount: 1,
    arabic:
      'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    urdu:
      'ہم نے شام کی اور ساری بادشاہی نے اللہ کے لیے شام کی، اور تمام تعریف اللہ ہی کے لیے ہے، اللہ کے سوا کوئی معبود نہیں، وہ اکیلا ہے، اس کا کوئی شریک نہیں، اسی کی بادشاہی ہے اور اسی کے لیے حمد ہے اور وہ ہر چیز پر قادر ہے۔',
    referenceUr: 'صحیح مسلم (2723)',
    virtueUr: 'رات کی بھلائی مانگنے اور شر سے پناہ کی جامع نبوی دعا۔',
  },
  {
    id: 'azkar-9',
    timeCategory: 'EVENING',
    titleUr: 'حَسْبِيَ اللَّهُ — دنیا و آخرت کے تمام غموں کے لیے کافی (7 مرتبہ)',
    titleEn: 'Sufficiency of Allah for All Worries (7 Times)',
    repeatCount: 7,
    arabic:
      'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ ۖ عَلَيْهِ تَوَكَّلْتُ ۖ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
    urdu:
      'مجھے اللہ ہی کافی ہے، اس کے سوا کوئی معبود نہیں، اسی پر میں نے بھروسہ کیا اور وہی عرشِ عظیم کا رب ہے۔',
    referenceUr: 'سورۃ التوبۃ: 129 | سنن ابی داؤد (5081)',
    virtueUr: 'جو صبح و شام سات مرتبہ یہ پڑھ لے، اللہ تعالیٰ اس کے دنیا اور آخرت کے تمام فکروں کے لیے کافی ہو جاتا ہے۔',
  },
  {
    id: 'azkar-10',
    timeCategory: 'EVENING',
    titleUr: 'زہریلے جانوروں اور ہر مخلوق کے شر سے پناہ (3 مرتبہ)',
    titleEn: 'Seeking Refuge in Allah’s Perfect Words (3 Times in Evening)',
    repeatCount: 3,
    arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
    urdu: 'میں اللہ کے کامل کلمات کی پناہ مانگتا ہوں ہر اس چیز کے شر سے جو اس نے پیدا کی۔',
    referenceUr: 'صحیح مسلم (2709)',
    virtueUr: 'شام کو تین مرتبہ پڑھنے والے کو رات بھر کوئی زہریلی چیز نقصان نہیں پہنچاتی۔',
  },
  {
    id: 'azkar-11',
    timeCategory: 'AFTER_NAMAZ',
    titleUr: 'فرض نماز سے سلام پھیرنے کے بعد مسنون استغفار اور اللَّهُمَّ أَنْتَ السَّلَامُ',
    titleEn: 'Sunnah Dhikr Immediately After Concluding Fard Salah',
    repeatCount: 1,
    arabic:
      'أَسْتَغْفِرُ اللَّهَ (٣ مرات) ۝ اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',
    urdu:
      'میں اللہ سے بخشش مانگتا ہوں (3 مرتبہ)۔ اے اللہ! تو ہی سلامتی والا ہے اور تیری ہی طرف سے سلامتی ہے، تو بڑی برکت والا ہے اے جلال اور عزت والے۔',
    referenceUr: 'صحیح مسلم (591)',
    virtueUr: 'نبی کریم ﷺ ہر فرض نماز سے سلام پھیرتے ہی سب سے پہلے یہ کلمات فرماتے تھے۔',
  },
  {
    id: 'azkar-12',
    timeCategory: 'AFTER_NAMAZ',
    titleUr: 'نماز کے بعد اللہ کی تسبیح و اعانت کی دعا',
    titleEn: 'Dua After Obligatory Salah for Remembrance & Gratitude',
    repeatCount: 1,
    arabic: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ',
    urdu: 'اے اللہ! اپنا ذکر کرنے، اپنا شکر ادا کرنے اور اپنی بہترین عبادت کرنے پر میری مدد فرما۔',
    referenceUr: 'سنن ابی داؤد (1522)',
    virtueUr: 'نبی کریم ﷺ نے سیدنا معاذ بن جبل رضی اللہ عنہ کا ہاتھ پکڑ کر ہر نماز کے بعد یہ دعا پڑھنے کی وصیت فرمائی۔',
  },
  {
    id: 'azkar-13',
    timeCategory: 'SLEEP',
    titleUr: 'رات کو سوتے وقت اور صبح بیدار ہوتے وقت کی مسنون دعا',
    titleEn: 'Sunnah Supplication Before Sleeping & Upon Waking Up',
    repeatCount: 1,
    arabic:
      'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا ۝ (اور جاگنے پر): الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
    urdu:
      '(سوتے وقت): اے اللہ! میں تیرے ہی نام کے ساتھ مرتا (سوتا) ہوں اور جیتا (جاگتا) ہوں۔ (بیدار ہونے پر): تمام تعریف اس اللہ کے لیے ہے جس نے ہمیں مارنے (سلانے) کے بعد زندہ کیا اور اسی کی طرف اٹھ کر جانا ہے۔',
    referenceUr: 'صحیح البخاری (6324)',
    virtueUr: 'رات کا اختتام اور دن کا آغاز اللہ کے ذکر کے ساتھ کرنے کی نبوی سنت۔',
  },
];

export const MASNOON_DUAS = [
  {
    id: 'dua-1',
    categoryUr: 'علم اور حفظِ قرآن کی دعا',
    titleUr: 'علم اور حافظے میں اضافے کی قرآنی دعا',
    titleEn: 'Quranic Dua for Increase in Knowledge & Memorization',
    arabic: 'رَّبِّ زِدْنِي عِلْمًا',
    urdu: 'اے میرے رب! میرے علم میں اضافہ فرما۔',
    english: 'My Lord, increase me in knowledge.',
    referenceUr: 'سورۃ طٰہٰ: 114',
  },
  {
    id: 'dua-2',
    categoryUr: 'والدین کے لیے دعا',
    titleUr: 'والدین پر رحم اور مغفرت کی قرآنی دعا',
    titleEn: 'Quranic Dua for Parents',
    arabic: 'رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
    urdu: 'اے میرے رب! ان دونوں (میرے والدین) پر رحم فرما جیسا کہ انہوں نے بچپن میں میری پرورش کی۔',
    english: 'My Lord, have mercy upon them as they brought me up when I was small.',
    referenceUr: 'سورۃ بنی اسرائیل: 24',
  },
  {
    id: 'dua-3',
    categoryUr: 'سینہ کھلنے اور سبق آسانی سے یاد ہونے کی دعا',
    titleUr: 'شرحِ صدر اور زبان کی گرہ کھلنے کی قرآنی دعا',
    titleEn: 'Dua of Prophet Musa (AS) for Ease & Fluency',
    arabic:
      'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي وَاحْلُلْ عُقْدَةً مِّن لِّسَانِي يَفْقَهُوا قَوْلِي',
    urdu:
      'اے میرے رب! میرا سینہ کھول دے، اور میرا کام میرے لیے آسان فرما دے، اور میری زبان کی گرہ کھول دے تاکہ لوگ میری بات سمجھ سکیں۔',
    english:
      'My Lord, expand for me my breast and ease for me my task and untie the knot from my tongue.',
    referenceUr: 'سورۃ طٰہٰ: 25-28',
  },
  {
    id: 'dua-4',
    categoryUr: 'دنیا و آخرت کی بھلائی کی جامع دعا',
    titleUr: 'ربنا آتنا فی الدنیا حسنۃ (سب سے زیادہ پڑھی جانے والی نبوی دعا)',
    titleEn: 'Comprehensive Quranic Dua for Good in This World & the Hereafter',
    arabic:
      'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    urdu:
      'اے ہمارے رب! ہمیں دنیا میں بھی بھلائی عطا فرما اور آخرت میں بھی بھلائی عطا فرما اور ہمیں آگ کے عذاب سے بچا۔',
    english:
      'Our Lord, give us in this world that which is good and in the Hereafter that which is good and protect us from the punishment of the Fire.',
    referenceUr: 'سورۃ البقرۃ: 201 | صحیح البخاری (4522)',
  },
  {
    id: 'dua-5',
    categoryUr: 'پریشانی، غم اور قرض سے نجات کی دعا',
    titleUr: 'ہر قسم کے غم، سستی اور قرض کے بوجھ سے پناہ کی دعا',
    titleEn: 'Prophetic Dua for Relief from Anxiety, Grief & Debt',
    arabic:
      'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ',
    urdu:
      'اے اللہ! میں تیری پناہ مانگتا ہوں فکر اور غم سے، عاجزی اور سستی سے، بخل اور بزدلی سے، اور قرض کے بوجھ اور لوگوں کے غلبے سے۔',
    english:
      'O Allah, I seek refuge in You from anxiety and sorrow, weakness and laziness, miserliness and cowardice, the burden of debts and from being overpowered by men.',
    referenceUr: 'صحیح البخاری (6369)',
  },
  {
    id: 'dua-6',
    categoryUr: 'نماز کی پابندی کی دعا',
    titleUr: 'خود کو اور اپنی اولاد کو نمازی بنانے کی قرآنی دعا',
    titleEn: 'Dua of Prophet Ibrahim (AS) for Establishing Salah',
    arabic:
      'رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِن ذُرِّيَّتِي ۚ رَبَّنَا وَتَقَبَّلْ دُعَاءِ',
    urdu:
      'اے میرے رب! مجھے اور میری اولاد کو نماز قائم کرنے والا بنا دے، اے ہمارے رب! اور میری دعا قبول فرما۔',
    english:
      'My Lord, make me an establisher of prayer, and many from my descendants. Our Lord, and accept my supplication.',
    referenceUr: 'سورۃ ابراہیم: 40',
  },
  {
    id: 'dua-7',
    categoryUr: 'نیک اور آنکھوں کی ٹھنڈک بننے والی اولاد کی دعا',
    titleUr: 'اہل و عیال اور اولاد کی اصلاح کی قرآنی دعا',
    titleEn: 'Quranic Dua for Righteous Spouse & Offspring',
    arabic:
      'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا',
    urdu:
      'اے ہمارے رب! ہمیں ہماری بیویوں اور ہماری اولاد سے آنکھوں کی ٹھنڈک عطا فرما اور ہمیں پرہیزگاروں کا پیشوا بنا۔',
    english:
      'Our Lord, grant us from among our wives and offspring comfort to our eyes and make us an example for the righteous.',
    referenceUr: 'سورۃ الفرقان: 74',
  },
  {
    id: 'dua-8',
    categoryUr: 'بیماری سے شفا کی مسنون دعا',
    titleUr: 'مریض کی کامل شفا کے لیے نبوی دعا',
    titleEn: 'Prophetic Supplication for Complete Healing from Illness',
    arabic:
      'أَذْهِبِ الْبَاسَ رَبَّ النَّاسِ، اشْفِ وَأَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا',
    urdu:
      'اے لوگوں کے رب! تکلیف کو دور فرما دے، شفا عطا فرما کیونکہ تو ہی شفا دینے والا ہے، تیری شفا کے سوا کوئی شفا نہیں، ایسی شفا عطا فرما جو کسی بیماری کو باقی نہ چھوڑے۔',
    english:
      'Remove the harm, O Lord of mankind, and heal, for You are the Healer. There is no healing except Your healing, a healing that leaves behind no ailment.',
    referenceUr: 'صحیح البخاری (5675)',
  },
  {
    id: 'dua-9',
    categoryUr: 'مسجد میں داخل ہونے اور نکلنے کی دعا',
    titleUr: 'مسجد میں داخل ہوتے اور باہر نکلتے وقت کی مسنون دعائیں',
    titleEn: 'Duas for Entering & Leaving the Mosque',
    arabic:
      '(داخل ہوتے وقت): اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ ۝ (نکلتے وقت): اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ',
    urdu:
      '(مسجد میں داخل ہوتے وقت): اے اللہ! میرے لیے اپنی رحمت کے دروازے کھول دے۔ (مسجد سے نکلتے وقت): اے اللہ! میں تجھ سے تیرے فضل کا سوال کرتا ہوں۔',
    english:
      '(Entering): O Allah, open the gates of Your mercy for me. (Leaving): O Allah, I ask You from Your bounty.',
    referenceUr: 'صحیح مسلم (713)',
  },
  {
    id: 'dua-10',
    categoryUr: 'گھر سے نکلتے وقت اور سفر کی دعا',
    titleUr: 'گھر سے باہر نکلتے وقت اللہ پر توکل کی دعا',
    titleEn: 'Sunnah Dua When Leaving Home',
    arabic: 'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    urdu: 'اللہ کے نام کے ساتھ، میں نے اللہ پر بھروسہ کیا، اور گناہ سے بچنے اور نیکی کرنے کی طاقت صرف اللہ ہی کی توفیق سے ہے۔',
    english: 'In the name of Allah, I place my trust in Allah, and there is no power nor strength except with Allah.',
    referenceUr: 'سنن ابی داؤد (5095)',
  },
];
