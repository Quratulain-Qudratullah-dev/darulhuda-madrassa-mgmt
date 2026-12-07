import React, { useState, useEffect, useRef } from 'react';
import {
  Compass,
  Volume2,
  VolumeX,
  Bell,
  BellOff,
  Check,
  RotateCcw,
  MapPin,
  Sparkles,
  Sun,
  Sunrise as SunriseIcon,
  Sunset,
  Moon,
  HeartHandshake,
  Play,
  Square,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Calendar as CalendarIcon,
  CheckSquare,
  Award,
  Building2,
  Navigation,
  LocateFixed,
  ListChecks,
} from 'lucide-react';
import api from '../../services/api';
import { tr } from '../../utils/i18n';
import {
  ISLAMIC_CITIES,
  calculateQiblaAndDistance,
  NAMAZ_RAKATS_CHART,
  COMPLETE_NAMAZ_GUIDE,
  TASBEEH_PRESETS,
  SUBAH_SHAM_AZKAR,
  MASNOON_DUAS,
} from '../../data/islamicContentData';

const PRAYER_ROWS = [
  {
    key: 'Fajr',
    labelEn: 'Fajr',
    labelUr: 'فجر',
    labelAr: 'الفجر',
    rakatsUr: '2 سنت مؤکدہ، 2 فرض (کل 4 رکعات)',
    icon: SunriseIcon,
    iconColor: 'text-emerald-600 bg-emerald-100',
    trackable: true,
  },
  {
    key: 'Sunrise',
    labelEn: 'Sunrise',
    labelUr: 'طلوعِ آفتاب',
    labelAr: 'الشروق',
    rakatsUr: 'اشراق کا وقت',
    icon: Sun,
    iconColor: 'text-amber-500 bg-amber-100',
    trackable: false,
  },
  {
    key: 'Dhuhr',
    labelEn: 'Dhuhr',
    labelUr: 'ظہر',
    labelAr: 'الظهر',
    rakatsUr: '4 سنت، 4 فرض، 2 سنت، 2 نفل (کل 12 رکعات)',
    icon: Sun,
    iconColor: 'text-emerald-600 bg-emerald-100',
    trackable: true,
  },
  {
    key: 'Asr',
    labelEn: 'Asr',
    labelUr: 'عصر',
    labelAr: 'العصر',
    rakatsUr: '4 سنت غیر مؤکدہ، 4 فرض (کل 8 رکعات)',
    icon: Sun,
    iconColor: 'text-sky-600 bg-sky-100',
    trackable: true,
  },
  {
    key: 'Maghrib',
    labelEn: 'Maghrib',
    labelUr: 'مغرب',
    labelAr: 'المغرب',
    rakatsUr: '3 فرض، 2 سنت، 2 نفل (کل 7 رکعات)',
    icon: Sunset,
    iconColor: 'text-blue-600 bg-blue-100',
    trackable: true,
  },
  {
    key: 'Isha',
    labelEn: 'Isha',
    labelUr: 'عشاء',
    labelAr: 'العشاء',
    rakatsUr: '4 سنت، 4 فرض، 2 سنت، 3 وتر، 4 نفل (کل 17 رکعات)',
    icon: Moon,
    iconColor: 'text-indigo-600 bg-indigo-100',
    trackable: true,
  },
];

const FIVE_PRAYERS = PRAYER_ROWS.filter((p) => p.trackable);

const WHEEL_PETALS = [
  { key: 'Fajr', labelEn: 'Fajr', labelUr: 'فجر', angleDeg: 0 },
  { key: 'Sunrise', labelEn: 'Sunrise', labelUr: 'طلوع', angleDeg: 60 },
  { key: 'Dhuhr', labelEn: 'Dhuhr', labelUr: 'ظہر', angleDeg: 120 },
  { key: 'Asr', labelEn: 'Asr', labelUr: 'عصر', angleDeg: 180 },
  { key: 'Maghrib', labelEn: 'Maghrib', labelUr: 'مغرب', angleDeg: 240 },
  { key: 'Isha', labelEn: 'Isha', labelUr: 'عشاء', angleDeg: 300 },
];

const ASMA_UL_HUSNA = [
  { num: 1, ar: 'ٱلرَّحْمَـٰنُ', ur: 'بے حد رحم کرنے والا', en: 'The Most Gracious' },
  { num: 2, ar: 'ٱلرَّحِيمُ', ur: 'نہایت مہربان', en: 'The Most Merciful' },
  { num: 3, ar: 'ٱلْمَلِكُ', ur: 'حقیقی بادشاہ', en: 'The Sovereign Lord' },
  { num: 4, ar: 'ٱلْقُدُّوسُ', ur: 'ہر عیب سے پاک', en: 'The Most Sacred' },
  { num: 5, ar: 'ٱلسَّلَامُ', ur: 'سلامتی دینے والا', en: 'The Embodiment of Peace' },
  { num: 6, ar: 'ٱلْمُؤْمِنُ', ur: 'امن و ایمان دینے والا', en: 'The Infuser of Faith' },
  { num: 7, ar: 'ٱلْمُهَيْمِنُ', ur: 'نگہبان و محافظ', en: 'The Preserver of Safety' },
  { num: 8, ar: 'ٱلْعَزِيزُ', ur: 'سب پر غالب', en: 'The Mighty One' },
  { num: 9, ar: 'ٱلْجَبَّارُ', ur: 'زبردست قدرت والا', en: 'The Omnipotent' },
  { num: 10, ar: 'ٱلْمُتَكَبِّرُ', ur: 'بڑائی اور عظمت والا', en: 'The Dominant One' },
  { num: 11, ar: 'ٱلْخَالِقُ', ur: 'پیدا کرنے والا', en: 'The Creator' },
  { num: 12, ar: 'ٱلْبَارِئُ', ur: 'جان ڈالنے والا', en: 'The Evolver' },
  { num: 13, ar: 'ٱلْمُصَوِّرُ', ur: 'صورتیں بنانے والا', en: 'The Flawless Shaper' },
  { num: 14, ar: 'ٱلْغَفَّارُ', ur: 'بڑا بخشنے والا', en: 'The Great Forgiver' },
  { num: 15, ar: 'ٱلْقَهَّارُ', ur: 'سب کو اپنے قابو میں رکھنے والا', en: 'The All-Prevailing One' },
  { num: 16, ar: 'ٱلْوَهَّابُ', ur: 'بے غرض عطا کرنے والا', en: 'The Supreme Bestower' },
  { num: 17, ar: 'ٱلرَّزَّاقُ', ur: 'رزق دینے والا', en: 'The Total Provider' },
  { num: 18, ar: 'ٱلْفَتَّاحُ', ur: 'مشکلیں کھولنے والا', en: 'The Supreme Solver' },
  { num: 19, ar: 'ٱلْعَلِيمُ', ur: 'سب کچھ جاننے والا', en: 'The All-Knowing One' },
  { num: 20, ar: 'ٱلسَّمِيعُ', ur: 'سب کچھ سننے والا', en: 'The All-Hearer' },
  { num: 21, ar: 'ٱلْبَصِيرُ', ur: 'سب کچھ دیکھنے والا', en: 'The All-Seeing' },
  { num: 22, ar: 'ٱللَّطِيفُ', ur: 'باریک بین اور مہربان', en: 'The Subtle One' },
  { num: 23, ar: 'ٱلْخَبِيرُ', ur: 'ہر بات سے باخبر', en: 'The All-Aware' },
  { num: 24, ar: 'ٱلْحَلِيمُ', ur: 'بڑا بردبار', en: 'The Forbearing' },
  { num: 25, ar: 'ٱلْعَظِيمُ', ur: 'بڑی عظمت والا', en: 'The Magnificent' },
  { num: 26, ar: 'ٱلْغَفُورُ', ur: 'بخشش فرمانے والا', en: 'The All-Forgiving' },
  { num: 27, ar: 'ٱلشَّكُورُ', ur: 'قدردان و اجر دینے والا', en: 'The Appreciative' },
  { num: 28, ar: 'ٱلْعَلِيُّ', ur: 'سب سے بلند و بالا', en: 'The Most High' },
  { num: 29, ar: 'ٱلْكَبِيرُ', ur: 'سب سے بڑا', en: 'The Most Great' },
  { num: 30, ar: 'ٱلْحَفِيظُ', ur: 'حفاظت فرمانے والا', en: 'The Preserver' },
];

function to12Hour(time24) {
  if (!time24) return '--:-- AM';
  const clean = String(time24).split(' ')[0];
  const [hStr, mStr] = clean.split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return clean;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${mStr} ${suffix}`;
}

export default function NamazAzkarHub({
  lang = 'ur',
  initialSection = 'namaz',
  onOpenQuran,
  onOpenAhadith,
  onOpenPortalHome,
}) {
  const [activeTab, setActiveTab] = useState(initialSection); // 'namaz' | 'qibla' | 'namazGuide' | 'tasbeeh' | 'azkar' | 'duas' | 'tracker' | 'calendar' | 'names99'

  // Automatic GPS + IP Location State (Auto-detects anywhere in the world!)
  const [autoLocation, setAutoLocation] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('hifz_auto_gps_loc') || 'null');
    } catch {
      return null;
    }
  });
  const [locLoading, setLocLoading] = useState(false);
  const [locStatusMsg, setLocStatusMsg] = useState('');
  const [cityId, setCityId] = useState(() => localStorage.getItem('hifz_namaz_city') || 'AUTO_GPS');

  const fallbackCity =
    ISLAMIC_CITIES.find((c) => c.id === cityId) || ISLAMIC_CITIES[0];

  const activeCoords =
    cityId === 'AUTO_GPS' && autoLocation
      ? {
          lat: autoLocation.lat,
          lng: autoLocation.lng,
          nameUr: autoLocation.nameUr || autoLocation.nameEn || 'خودکار لوکیشن (GPS)',
          nameEn: autoLocation.nameEn || 'Auto GPS Location',
          ...calculateQiblaAndDistance(autoLocation.lat, autoLocation.lng),
        }
      : {
          lat: fallbackCity.lat,
          lng: fallbackCity.lng,
          nameUr: fallbackCity.nameUr,
          nameEn: fallbackCity.nameEn,
          ...calculateQiblaAndDistance(fallbackCity.lat, fallbackCity.lng),
        };

  const [timings, setTimings] = useState(fallbackCity.defaultTimes);
  const [hijriDateStr, setHijriDateStr] = useState('17 Jumada Al-Awwal, 1448 AH');
  const [now, setNow] = useState(new Date());
  const [dayOffset, setDayOffset] = useState(0);
  const [headingDeg, setHeadingDeg] = useState(0);
  const [compassActive, setCompassActive] = useState(false);

  // Audio speech for Namaz Guide steps
  const [speakingStepId, setSpeakingStepId] = useState(null);

  useEffect(() => {
    if (initialSection) setActiveTab(initialSection);
  }, [initialSection]);

  // Function to auto-detect user's real location via Browser GPS + Multi-Provider IP Geolocation Fallback
  const detectUserLocationAuto = async (userClicked = false) => {
    setLocLoading(true);
    if (userClicked) {
      setLocStatusMsg(
        tr(
          lang,
          'Detecting your exact GPS & network location...',
          'آپ کی موجودہ GPS لوکیشن حاصل کی جا رہی ہے...',
          'جاري تحديد موقعك الحالي...'
        )
      );
    }

    let gpsResolved = false;

    const saveDetected = (lat, lng, cityEn, cityUr, sourceLabel = 'GPS') => {
      const qiblaData = calculateQiblaAndDistance(lat, lng);
      const locObj = {
        lat: Number(Number(lat).toFixed(4)),
        lng: Number(Number(lng).toFixed(4)),
        nameEn: cityEn || 'Current Location',
        nameUr: cityUr || cityEn || 'موجودہ مقام (GPS)',
        qiblaAngle: qiblaData.qiblaAngle,
        distanceKm: qiblaData.distanceKm,
        source: sourceLabel,
      };
      setAutoLocation(locObj);
      setCityId('AUTO_GPS');
      try {
        localStorage.setItem('hifz_auto_gps_loc', JSON.stringify(locObj));
        localStorage.setItem('hifz_namaz_city', 'AUTO_GPS');
      } catch {}
      setLocLoading(false);
      setLocStatusMsg(
        tr(
          lang,
          `Location updated: ${locObj.nameEn} (Qibla ${locObj.qiblaAngle}°)`,
          `لوکیشن کامیابی سے مل گئی: ${locObj.nameUr} (سمتِ قبلہ ${locObj.qiblaAngle}°)`,
          `تم تحديث الموقع: ${locObj.nameUr}`
        )
      );
    };

    const reverseGeocodeCoords = async (lat, lng) => {
      try {
        const revRes = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`
        );
        if (revRes.ok) {
          const rev = await revRes.json();
          const cName =
            rev.city || rev.locality || rev.principalSubdivision || 'Detected Location';
          const country = rev.countryName || '';
          return {
            cityEn: `${cName}${country ? `, ${country}` : ''}`,
            cityUr: `${cName} (خودکار لوکیشن)`,
          };
        }
      } catch {}
      try {
        const nomRes = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10`
        );
        if (nomRes.ok) {
          const nom = await nomRes.json();
          const addr = nom.address || {};
          const cName =
            addr.city || addr.town || addr.district || addr.state || 'Detected Location';
          return {
            cityEn: `${cName}${addr.country ? `, ${addr.country}` : ''}`,
            cityUr: `${cName} (خودکار لوکیشن)`,
          };
        }
      } catch {}
      return {
        cityEn: `${Number(lat).toFixed(2)}°N, ${Number(lng).toFixed(2)}°E`,
        cityUr: `موجودہ مقام (${Number(lat).toFixed(2)}°, ${Number(lng).toFixed(2)}°)`,
      };
    };

    const fetchMultiIpFallback = async () => {
      if (gpsResolved) return;
      const providers = [
        async () => {
          const r = await fetch('https://ipwho.is/');
          if (!r.ok) throw new Error('ipwho failed');
          const d = await r.json();
          if (!d.success || !d.latitude) throw new Error('no coords');
          return { lat: Number(d.latitude), lng: Number(d.longitude), city: d.city, country: d.country };
        },
        async () => {
          const r = await fetch('https://get.geojs.io/v1/ip/geo.json');
          if (!r.ok) throw new Error('geojs failed');
          const d = await r.json();
          return { lat: Number(d.latitude), lng: Number(d.longitude), city: d.city, country: d.country };
        },
        async () => {
          const r = await fetch('https://ipapi.co/json/');
          if (!r.ok) throw new Error('ipapi failed');
          const d = await r.json();
          return { lat: Number(d.latitude), lng: Number(d.longitude), city: d.city, country: d.country_name };
        },
        async () => {
          const r = await fetch(
            'https://api.bigdatacloud.net/data/reverse-geocode-client?localityLanguage=en'
          );
          if (!r.ok) throw new Error('bdc failed');
          const d = await r.json();
          return {
            lat: Number(d.latitude),
            lng: Number(d.longitude),
            city: d.city || d.locality || d.principalSubdivision,
            country: d.countryName,
          };
        },
      ];

      for (const provider of providers) {
        if (gpsResolved) return;
        try {
          const info = await provider();
          if (!Number.isNaN(info.lat) && !Number.isNaN(info.lng) && info.lat !== 0) {
            const cName = info.city || 'Detected City';
            saveDetected(
              info.lat,
              info.lng,
              `${cName}${info.country ? `, ${info.country}` : ''}`,
              `${cName} (خودکار لوکیشن)`,
              'Auto-Network'
            );
            return;
          }
        } catch {}
      }
      setLocLoading(false);
    };

    // Run IP Geolocation immediately in parallel so user gets instant location within 1 second even if browser GPS prompt is slow or blocked
    fetchMultiIpFallback();

    // Also request high-accuracy Browser Hardware GPS which overrides with exact street-level coordinates when granted
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          gpsResolved = true;
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          const names = await reverseGeocodeCoords(lat, lng);
          saveDetected(lat, lng, names.cityEn, names.cityUr, 'Hardware-GPS');
        },
        () => {
          // Try low-accuracy network geolocation if high-accuracy timed out
          navigator.geolocation.getCurrentPosition(
            async (pos2) => {
              gpsResolved = true;
              const lat = pos2.coords.latitude;
              const lng = pos2.coords.longitude;
              const names = await reverseGeocodeCoords(lat, lng);
              saveDetected(lat, lng, names.cityEn, names.cityUr, 'Network-GPS');
            },
            () => {
              fetchMultiIpFallback();
            },
            { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
          );
        },
        { enableHighAccuracy: true, timeout: 7000, maximumAge: 0 }
      );
    }
  };

  // Automatically detect location on first mount!
  useEffect(() => {
    detectUserLocationAuto(false);
  }, []);

  // Pre-unlock Azan Audio on first user interaction so scheduled Azan plays reliably
  const azanAudioRef = useRef(null);
  const audioUnlockedRef = useRef(false);

  useEffect(() => {
    const unlockAudio = () => {
      if (audioUnlockedRef.current) return;
      try {
        if (!azanAudioRef.current) {
          azanAudioRef.current = new Audio('/assets/audio/azan.mp3');
          azanAudioRef.current.preload = 'auto';
        }
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) {
          const ctx = new Ctx();
          if (ctx.state === 'suspended') ctx.resume();
        }
        audioUnlockedRef.current = true;
      } catch {}
    };
    window.addEventListener('click', unlockAudio, { once: true });
    window.addEventListener('touchstart', unlockAudio, { once: true });
    return () => {
      window.removeEventListener('click', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
    };
  }, []);

  // Per-prayer Azan alert toggles & Global Azan Mute Option
  const [azanAlerts, setAzanAlerts] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('hifz_azan_alerts') || 'null');
      return saved || { Fajr: true, Sunrise: false, Dhuhr: true, Asr: true, Maghrib: true, Isha: true };
    } catch {
      return { Fajr: true, Sunrise: false, Dhuhr: true, Asr: true, Maghrib: true, Isha: true };
    }
  });
  const [azanMutedGlobal, setAzanMutedGlobal] = useState(() => {
    return localStorage.getItem('hifz_azan_muted_global') === 'true';
  });

  const [notifPerm, setNotifPerm] = useState(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );
  const [isPlayingAzan, setIsPlayingAzan] = useState(false);
  const [azanAlertBanner, setAzanAlertBanner] = useState('');
  const lastTriggeredMinuteRef = useRef('');

  // Selected Date Key for Namaz Tracker
  const targetDateObj = new Date(now.getTime() + dayOffset * 86400000);
  const selectedDateKey = targetDateObj.toISOString().slice(0, 10);

  const [namazHistory, setNamazHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('hifz_namaz_tracker') || '{}');
    } catch {
      return {};
    }
  });

  const currentDayLog = namazHistory[selectedDateKey] || {
    Fajr: false,
    Dhuhr: false,
    Asr: false,
    Maghrib: false,
    Isha: false,
  };

  // Tasbeeh State
  const [selectedPresetId, setSelectedPresetId] = useState(TASBEEH_PRESETS[0].id);
  const activePreset = TASBEEH_PRESETS.find((p) => p.id === selectedPresetId) || TASBEEH_PRESETS[0];
  const [tasbeehCount, setTasbeehCount] = useState(0);
  const [totalTasbeeh, setTotalTasbeeh] = useState(() =>
    Number(localStorage.getItem('hifz_total_tasbeeh') || 0)
  );

  // Azkar Filter & Per-Card Counter
  const [azkarTab, setAzkarTab] = useState('MORNING');
  const [azkarCounts, setAzkarCounts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('hifz_azkar_counts') || '{}');
    } catch {
      return {};
    }
  });

  // Live Clock & Azan Time Watcher (Checks every second for exact prayer time)
  useEffect(() => {
    const timer = setInterval(() => {
      const current = new Date();
      setNow(current);

      const hh = String(current.getHours()).padStart(2, '0');
      const mm = String(current.getMinutes()).padStart(2, '0');
      const hmKey = `${hh}:${mm}`;

      if (lastTriggeredMinuteRef.current !== hmKey) {
        for (const p of FIVE_PRAYERS) {
          const pTime = String(timings[p.key] || '').split(' ')[0];
          if (pTime === hmKey && azanAlerts[p.key]) {
            lastTriggeredMinuteRef.current = hmKey;
            triggerAzanAlert(p);
            break;
          }
        }
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [timings, azanAlerts, azanMutedGlobal]);

  // Fetch accurate Prayer Times & Hijri Date from AlAdhan API for Auto-GPS or selected city
  useEffect(() => {
    localStorage.setItem('hifz_namaz_city', cityId);
    let cancelled = false;
    async function loadAlAdhan() {
      try {
        const res = await fetch(
          `https://api.aladhan.com/v1/timings?latitude=${activeCoords.lat}&longitude=${activeCoords.lng}&method=1&school=1`
        );
        const json = await res.json();
        if (!cancelled && json?.data?.timings) {
          const t = json.data.timings;
          setTimings({
            Fajr: String(t.Fajr).split(' ')[0],
            Sunrise: String(t.Sunrise).split(' ')[0],
            Dhuhr: String(t.Dhuhr).split(' ')[0],
            Asr: String(t.Asr).split(' ')[0],
            Maghrib: String(t.Maghrib).split(' ')[0],
            Isha: String(t.Isha).split(' ')[0],
          });
          if (json.data?.date?.hijri) {
            const h = json.data.date.hijri;
            setHijriDateStr(`${h.month?.en || 'Jumada'} ${h.day}, ${h.year} AH`);
          }
        }
      } catch {
        setTimings(fallbackCity.defaultTimes);
      }
    }
    loadAlAdhan();
    return () => {
      cancelled = true;
    };
  }, [cityId, activeCoords.lat, activeCoords.lng]);

  // Load synced Namaz tracker from backend only if logged in
  useEffect(() => {
    if (!localStorage.getItem('ht_access_token')) return;
    api
      .get(`/namaz/today?dateKey=${selectedDateKey}`)
      .then((res) => {
        if (res.data?.prayers) {
          setNamazHistory((prev) => ({ ...prev, [selectedDateKey]: res.data.prayers }));
        }
      })
      .catch(() => {});
  }, [selectedDateKey]);

  // Device compass orientation listener (supports iOS requestPermission & Android deviceorientationabsolute)
  const enableLiveDeviceCompass = async () => {
    try {
      if (
        typeof DeviceOrientationEvent !== 'undefined' &&
        typeof DeviceOrientationEvent.requestPermission === 'function'
      ) {
        const perm = await DeviceOrientationEvent.requestPermission();
        if (perm === 'granted') setCompassActive(true);
      } else {
        setCompassActive(true);
      }
    } catch {
      setCompassActive(true);
    }
  };

  useEffect(() => {
    const handleOrientation = (e) => {
      const alpha = e.webkitCompassHeading ?? (typeof e.alpha === 'number' ? 360 - e.alpha : null);
      if (alpha !== null && !Number.isNaN(alpha)) {
        setHeadingDeg(Math.round(alpha));
        setCompassActive(true);
      }
    };
    window.addEventListener('deviceorientationabsolute', handleOrientation, true);
    window.addEventListener('deviceorientation', handleOrientation, true);
    return () => {
      window.removeEventListener('deviceorientationabsolute', handleOrientation, true);
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, []);

  const requestNotificationPermission = async () => {
    if (typeof Notification === 'undefined') return;
    try {
      const perm = await Notification.requestPermission();
      setNotifPerm(perm);
      if (perm === 'granted') {
        new Notification('دارالہدیٰ نماز و اذان الرٹس فعال ہو گئے!', {
          body: 'ہر نماز کے وقت آپ کو موبائل پر نوٹیفکیشن اور اذان سنائی دے گی (ساتھ ہی خاموش کرنے کا بٹن بھی ہو گا)۔',
          icon: '/assets/3d/app-logo-3d.svg',
        });
      }
    } catch {}
  };

  const playChimeFallback = () => {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      const notes = [440, 554.37, 659.25, 554.37, 440, 554.37, 659.25];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.22, ctx.currentTime + idx * 0.65);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (idx + 1) * 0.65);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.65);
        osc.stop(ctx.currentTime + (idx + 1) * 0.65);
      });
      setTimeout(() => setIsPlayingAzan(false), 4800);
    } catch {
      setIsPlayingAzan(false);
    }
  };

  const playAzanSound = () => {
    if (azanMutedGlobal) return;
    const sources = [
      '/assets/audio/azan.mp3',
      'https://www.islamcan.com/audio/adhan/azan1.mp3',
    ];
    if (!azanAudioRef.current) {
      azanAudioRef.current = new Audio(sources[0]);
      azanAudioRef.current.onended = () => setIsPlayingAzan(false);
    } else if (!azanAudioRef.current.src.includes('/assets/audio/azan.mp3')) {
      azanAudioRef.current.src = sources[0];
    }
    setIsPlayingAzan(true);
    azanAudioRef.current.muted = false;
    azanAudioRef.current.currentTime = 0;
    azanAudioRef.current.play().catch(() => {
      try {
        azanAudioRef.current = new Audio(sources[1]);
        azanAudioRef.current.onended = () => setIsPlayingAzan(false);
        azanAudioRef.current.play().catch(() => playChimeFallback());
      } catch {
        playChimeFallback();
      }
    });
  };

  const stopAzanSound = () => {
    if (azanAudioRef.current) {
      azanAudioRef.current.pause();
      azanAudioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAzan(false);
  };

  const toggleGlobalMuteAzan = () => {
    const nextMuted = !azanMutedGlobal;
    setAzanMutedGlobal(nextMuted);
    try {
      localStorage.setItem('hifz_azan_muted_global', String(nextMuted));
    } catch {}
    if (nextMuted) {
      stopAzanSound();
    }
  };

  const triggerAzanAlert = (prayerObj) => {
    const msg = `${prayerObj.labelUr} (${prayerObj.labelEn}) کی اذان اور نماز کا وقت ہو گیا ہے — حی علی الصلاۃ`;
    setAzanAlertBanner(msg);
    if (!azanMutedGlobal) {
      playAzanSound();
    }
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        const n = new Notification('اذان اور نماز کا وقت ہو گیا ہے (کلک کر کے خاموش کریں)', {
          body: `${msg}\nاذان کو خاموش (Mute) کرنے کے لیے نوٹیفکیشن یا ایپ کے بٹن پر کلک کریں۔`,
          icon: '/assets/3d/app-logo-3d.svg',
          requireInteraction: true,
        });
        n.onclick = () => {
          stopAzanSound();
          n.close();
        };
      } catch {}
    }
  };

  const toggleAzanForPetal = (key) => {
    const next = { ...azanAlerts, [key]: !azanAlerts[key] };
    setAzanAlerts(next);
    try {
      localStorage.setItem('hifz_azan_alerts', JSON.stringify(next));
    } catch {}
  };

  const togglePrayerCompleted = async (prayerKey) => {
    const updatedDay = { ...currentDayLog, [prayerKey]: !currentDayLog[prayerKey] };
    const updatedAll = { ...namazHistory, [selectedDateKey]: updatedDay };
    setNamazHistory(updatedAll);
    try {
      localStorage.setItem('hifz_namaz_tracker', JSON.stringify(updatedAll));
    } catch {}
    if (!localStorage.getItem('ht_access_token')) return;
    try {
      await api.post('/namaz/track', { dateKey: selectedDateKey, prayers: updatedDay });
    } catch {}
  };

  const speakArabicOrUrdu = (stepId, text, voiceLang = 'ar-SA') => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingStepId === stepId) {
      window.speechSynthesis.cancel();
      setSpeakingStepId(null);
      return;
    }
    window.speechSynthesis.cancel();
    setSpeakingStepId(stepId);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = voiceLang;
    u.rate = 0.86;
    u.pitch = 0.72; // Deep Male Qari Tone
    const voices = window.speechSynthesis.getVoices();
    const langPrefix = voiceLang.split('-')[0];
    const isMaleVoice = (v) =>
      /male|hamed|naayf|asad|maged|tarik|omar|david|mark/i.test(v.name) &&
      !/female|zira|uzma|salma|fatima|maryam|samantha/i.test(v.name);
    const matched =
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix) && isMaleVoice(v)) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
    if (matched) u.voice = matched;
    u.onend = () => setSpeakingStepId(null);
    u.onerror = () => setSpeakingStepId(null);
    window.speechSynthesis.speak(u);
  };

  // Compute Next Prayer & Countdown
  const getNextPrayerInfo = () => {
    const curSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
    for (const p of FIVE_PRAYERS) {
      const [h, m] = String(timings[p.key] || '00:00')
        .split(':')
        .map(Number);
      const pSec = h * 3600 + m * 60;
      if (pSec >= curSec) {
        const diff = pSec - curSec;
        const hrs = Math.floor(diff / 3600);
        const mins = Math.floor((diff % 3600) / 60);
        const secs = diff % 60;
        const countdown =
          hrs > 0
            ? `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
            : `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        return { prayer: p, time12: to12Hour(timings[p.key]), countdown };
      }
    }
    const fajr = FIVE_PRAYERS[0];
    const [fh, fm] = String(timings.Fajr || '05:08')
      .split(':')
      .map(Number);
    const diff = 86400 - curSec + (fh * 3600 + fm * 60);
    const hrs = Math.floor(diff / 3600);
    const mins = Math.floor((diff % 3600) / 60);
    const secs = diff % 60;
    return {
      prayer: fajr,
      time12: to12Hour(timings.Fajr),
      countdown: `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
    };
  };

  const nextInfo = getNextPrayerInfo();
  const [heroTimeDigits, heroTimeAmPm] = nextInfo.time12.split(' ');
  const completedPrayersCount = FIVE_PRAYERS.filter((p) => currentDayLog[p.key]).length;
  const relativeQiblaDeg = (activeCoords.qiblaAngle - headingDeg + 360) % 360;

  const centerClock12 = to12Hour(
    `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  );
  const [clockTimePart, clockAmPmPart] = centerClock12.split(' ');

  const handleTasbeehTap = () => {
    const next = tasbeehCount + 1;
    setTasbeehCount(next >= activePreset.target ? 0 : next);
    const nextTotal = totalTasbeeh + 1;
    setTotalTasbeeh(nextTotal);
    try {
      localStorage.setItem('hifz_total_tasbeeh', String(nextTotal));
      if (navigator.vibrate) navigator.vibrate(25);
    } catch {}
  };

  const handleAzkarTap = (azkar) => {
    const cur = azkarCounts[azkar.id] || 0;
    if (cur < azkar.repeatCount) {
      const updated = { ...azkarCounts, [azkar.id]: cur + 1 };
      setAzkarCounts(updated);
      try {
        localStorage.setItem('hifz_azkar_counts', JSON.stringify(updated));
        if (navigator.vibrate) navigator.vibrate(20);
      } catch {}
    }
  };

  const totalAzkarCompletedCount = SUBAH_SHAM_AZKAR.filter(
    (a) => (azkarCounts[a.id] || 0) >= a.repeatCount
  ).length;

  const QUICK_GRID_ITEMS = [
    {
      id: 'namazGuide',
      labelEn: 'Namaz Method',
      labelUr: 'نماز کا مکمل طریقہ',
      icon: ListChecks,
      color: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      onClick: () => setActiveTab('namazGuide'),
    },
    {
      id: 'qibla',
      labelEn: 'Auto Qibla',
      labelUr: 'خودکار قبلہ کمپس',
      icon: Compass,
      color: 'bg-amber-100 text-amber-800 border-amber-300',
      onClick: () => setActiveTab('qibla'),
    },
    {
      id: 'azkar',
      labelEn: 'All Azkar',
      labelUr: 'مکمل اذکار',
      icon: Sun,
      color: 'bg-amber-100 text-amber-700 border-amber-200',
      onClick: () => setActiveTab('azkar'),
    },
    {
      id: 'tasbeeh',
      labelEn: 'Tasbihat',
      labelUr: 'مسنون تسبیحات',
      icon: Sparkles,
      color: 'bg-teal-100 text-teal-700 border-teal-200',
      onClick: () => setActiveTab('tasbeeh'),
    },
    {
      id: 'duas',
      labelEn: 'Duas',
      labelUr: 'مسنون دعائیں',
      icon: HeartHandshake,
      color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      onClick: () => setActiveTab('duas'),
    },
    {
      id: 'quran',
      labelEn: 'Quran Mushaf',
      labelUr: 'قرآن مصحف',
      icon: BookOpen,
      color: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      onClick: () => (onOpenQuran ? onOpenQuran() : setActiveTab('namaz')),
    },
    {
      id: 'ahadith',
      labelEn: 'Ahadith Books',
      labelUr: 'کتبِ احادیث',
      icon: Award,
      color: 'bg-amber-100 text-amber-800 border-amber-300',
      onClick: () => (onOpenAhadith ? onOpenAhadith() : setActiveTab('duas')),
    },
    {
      id: 'tracker',
      labelEn: 'Tracker',
      labelUr: 'نماز ٹریکر',
      icon: CheckSquare,
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      onClick: () => setActiveTab('tracker'),
    },
    {
      id: 'names99',
      labelEn: '99 Names',
      labelUr: 'اسماء الحسنیٰ',
      icon: Sparkles,
      color: 'bg-amber-100 text-amber-900 border-amber-300',
      onClick: () => setActiveTab('names99'),
    },
    {
      id: 'madrassa',
      labelEn: 'Madrassa',
      labelUr: 'مدرسہ پورٹل',
      icon: Building2,
      color: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      onClick: () => (onOpenPortalHome ? onOpenPortalHome() : setActiveTab('namaz')),
    },
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* =====================================================================
          FLOATING AZAN NOTIFICATION & INSTANT MUTE BANNER (WHENEVER AZAN PLAYS!)
         ===================================================================== */}
      {(azanAlertBanner || isPlayingAzan) && (
        <div className="apple-emerald-gloss text-white p-4 sm:p-5 rounded-3xl flex flex-wrap items-center justify-between gap-3 shadow-2xl border-2 border-amber-400">
          <div className="flex items-center gap-3 text-xs sm:text-sm font-extrabold">
            <Bell className="w-6 h-6 text-amber-300 animate-bounce shrink-0" />
            <div>
              <div className="text-amber-300 text-xs font-extrabold">
                {tr(
                  lang,
                  'Live Azan Alert & Prayer Time Notification',
                  'اذان اور نماز کے وقت کا الرٹ جاری ہے',
                  'تنبيه وقت الأذان والصلاة'
                )}
              </div>
              <div className="text-sm sm:text-base font-extrabold mt-0.5">
                {azanAlertBanner ||
                  tr(
                    lang,
                    'Azan is currently playing...',
                    'اذان کی آواز چل رہی ہے — حی علی الصلاۃ',
                    'يتم الآن رفع الأذان...'
                  )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Prominent MUTE AZAN button inside notification banner as requested! */}
            <button
              type="button"
              onClick={stopAzanSound}
              className="px-4 py-2 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 shadow-lg"
            >
              <VolumeX className="w-4 h-4" />
              <span>
                {tr(lang, 'Mute / Silence Azan', 'اذان خاموش کریں (Mute)', 'كتم صوت الأذان')}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                stopAzanSound();
                setAzanAlertBanner('');
              }}
              className="px-3.5 py-2 rounded-2xl bg-white/15 hover:bg-white/25 text-xs font-extrabold"
            >
              {tr(lang, 'Dismiss', 'بند کریں', 'إغلاق')}
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          MAIN USER-FRIENDLY EMERALD & WHITE CARD (WITH AUTO-GPS LOCATION!)
         ===================================================================== */}
      <div className="rounded-[36px] overflow-hidden shadow-2xl border border-emerald-200/80 bg-white">
        {/* 1. Vibrant Emerald Green Top Header with Auto-GPS Location Pill, Big Prayer Clock & Countdown */}
        <div className="bg-gradient-to-b from-[#047857] via-[#059669] to-[#10b981] text-white p-5 sm:p-7 relative overflow-hidden">
          {/* Top Bar: Auto GPS Location Pill + Azan Play/Mute/Notification Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {/* Auto-GPS Detect Button */}
              <button
                type="button"
                onClick={() => detectUserLocationAuto(true)}
                className="inline-flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 px-3.5 py-1.5 rounded-full text-xs font-extrabold shadow-md transition"
              >
                <LocateFixed className={`w-3.5 h-3.5 ${locLoading ? 'animate-spin' : ''}`} />
                <span>
                  {locLoading
                    ? tr(lang, 'Detecting GPS...', 'لوکیشن تلاش ہو رہی ہے...', 'جاري تحديد الموقع...')
                    : tr(lang, 'Auto GPS Location', 'خودکار لوکیشن (GPS)', 'تحديد الموقع تلقائياً')}
                </span>
              </button>

              {/* Location Display & Optional City Override */}
              <div className="inline-flex items-center gap-1.5 bg-black/20 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/15">
                <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <select
                  value={cityId}
                  onChange={(e) => setCityId(e.target.value)}
                  className="bg-transparent text-white text-xs sm:text-sm font-extrabold focus:outline-none cursor-pointer"
                >
                  <option value="AUTO_GPS" className="bg-slate-900 text-amber-300">
                    {autoLocation
                      ? `${lang === 'ur' ? autoLocation.nameUr : autoLocation.nameEn}`
                      : tr(lang, 'Auto-Detected GPS Location', 'خودکار موجودہ لوکیشن (GPS)', 'الموقع التلقائي')}
                  </option>
                  {ISLAMIC_CITIES.map((c) => (
                    <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                      {lang === 'ur' ? c.nameUr : c.nameEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Test / Listen Azan or Mute Azan */}
              {isPlayingAzan ? (
                <button
                  type="button"
                  onClick={stopAzanSound}
                  className="px-3 py-1.5 rounded-full bg-rose-600 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-md"
                >
                  <VolumeX className="w-3.5 h-3.5" />
                  <span>{tr(lang, 'Mute Azan', 'اذان خاموش کریں', 'كتم الأذان')}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    triggerAzanAlert({
                      labelUr: nextInfo.prayer.labelUr,
                      labelEn: nextInfo.prayer.labelEn,
                    })
                  }
                  title={tr(lang, 'Test Azan Alert & Audio', 'اذان اور نوٹیفکیشن چیک کریں', 'تجربة الأذان')}
                  className="px-3 py-1.5 rounded-full bg-black/25 hover:bg-black/35 border border-white/20 text-amber-300 text-xs font-extrabold flex items-center gap-1.5 transition"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{tr(lang, 'Play Azan', 'اذان سنیں', 'سماع الأذان')}</span>
                </button>
              )}

              {/* Global Mute Toggle for Azan Sound */}
              <button
                type="button"
                onClick={toggleGlobalMuteAzan}
                title={
                  azanMutedGlobal
                    ? tr(lang, 'Azan Audio Muted (Click to Unmute)', 'اذان کی آواز میوٹ ہے (کھولیں)', 'الأذان مكتوم')
                    : tr(lang, 'Mute Azan Audio', 'اذان کی آواز میوٹ کریں', 'كتم صوت الأذان')
                }
                className={`w-9 h-9 rounded-full border flex items-center justify-center transition ${
                  azanMutedGlobal
                    ? 'bg-rose-600 text-white border-rose-400'
                    : 'bg-black/20 hover:bg-black/30 text-white border-white/20'
                }`}
              >
                {azanMutedGlobal ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={requestNotificationPermission}
                title={tr(lang, 'Enable Mobile Azan Notifications', 'موبائل اذان نوٹیفکیشن آن کریں', 'تفعيل تنبيهات الأذان')}
                className={`w-9 h-9 rounded-full border flex items-center justify-center transition ${
                  notifPerm === 'granted'
                    ? 'bg-amber-400 text-slate-950 border-amber-200'
                    : 'bg-black/20 hover:bg-black/30 text-white border-white/20'
                }`}
              >
                <Bell className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setActiveTab(activeTab === 'qibla' ? 'namaz' : 'qibla')}
                title={tr(lang, 'Qibla Compass Wheel', 'قبلہ کمپس کھولیں', 'بوصلة القبلة')}
                className={`w-9 h-9 rounded-full border flex items-center justify-center transition ${
                  activeTab === 'qibla'
                    ? 'bg-amber-400 text-slate-950 border-amber-200'
                    : 'bg-black/20 hover:bg-black/30 text-white border-white/20'
                }`}
              >
                <Compass className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Center Big Prayer Name, Time, Countdown & Auto-Qibla Badge */}
          <div className="text-center py-5 space-y-1">
            <div className="text-base sm:text-lg font-extrabold text-emerald-50">
              {lang === 'ur' ? nextInfo.prayer.labelUr : nextInfo.prayer.labelEn}
            </div>
            <div className="text-4xl sm:text-6xl font-mono font-extrabold tracking-tight text-white drop-shadow">
              {heroTimeDigits}
              <span className="text-lg sm:text-2xl font-bold text-emerald-100 ms-1.5">
                {heroTimeAmPm}
              </span>
            </div>
            <div className="text-xs sm:text-sm font-bold text-emerald-100/95">
              {tr(lang, 'Next Prayer in', 'اگلی نماز میں باقی وقت:', 'الصلاة القادمة بعد')}{' '}
              <span className="font-mono font-extrabold text-amber-200">{nextInfo.countdown}</span>
            </div>
            <div className="pt-1 flex flex-wrap items-center justify-center gap-2 text-[11px] font-extrabold text-emerald-100">
              <span className="px-3 py-0.5 rounded-full bg-black/20 border border-white/15">
                {tr(lang, 'Qibla Angle:', 'سمتِ قبلہ:', 'اتجاه القبلة:')}{' '}
                <strong className="text-amber-300">{activeCoords.qiblaAngle}°</strong>
              </span>
              <span className="px-3 py-0.5 rounded-full bg-black/20 border border-white/15">
                {tr(lang, 'Distance to Makkah:', 'خانہ کعبہ سے فاصلہ:', 'المسافة إلى مكة:')}{' '}
                <strong className="text-amber-300">
                  {activeCoords.distanceKm?.toLocaleString()} km
                </strong>
              </span>
              <span className="px-3 py-0.5 rounded-full bg-black/20 border border-white/15">
                GPS: <strong className="text-amber-300">{activeCoords.lat}°, {activeCoords.lng}°</strong>
              </span>
            </div>
            {locStatusMsg && (
              <div className="text-[11px] font-extrabold text-amber-200 pt-1">
                {locStatusMsg}
              </div>
            )}
          </div>
        </div>

        {/* 2. White Rounded Content Sheet */}
        <div className="bg-white rounded-t-[32px] -mt-4 relative z-10 p-5 sm:p-7 space-y-6">
          {/* Hijri Date Navigator Bar */}
          <div className="flex items-center justify-between bg-slate-50 border border-slate-200/80 rounded-2xl px-3 py-2">
            <button
              type="button"
              onClick={() => setDayOffset((d) => d - 1)}
              className="w-8 h-8 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 flex items-center justify-center transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="text-center">
              <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                {dayOffset === 0 ? hijriDateStr : selectedDateKey}
              </div>
              <div className="text-[11px] font-bold text-emerald-700">
                {selectedDateKey} • {completedPrayersCount}/5{' '}
                {tr(lang, 'Prayers Completed', 'نمازیں ادا شدہ', 'صلوات مؤداة')} •{' '}
                {tr(lang, 'Azkar:', 'اذکار:', 'الأذكار:')} {totalAzkarCompletedCount}/
                {SUBAH_SHAM_AZKAR.length}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setDayOffset((d) => d + 1)}
              className="w-8 h-8 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 flex items-center justify-center transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Clean Vertical Prayer List with Bell Toggle, Rakat Summary & Green Checkbox */}
          {activeTab === 'namaz' && (
            <div className="divide-y divide-slate-100">
              {PRAYER_ROWS.map((row) => {
                const Icon = row.icon;
                const time12 = to12Hour(timings[row.key]);
                const alertOn = Boolean(azanAlerts[row.key]);
                const isDone = Boolean(currentDayLog[row.key]);
                const isNext = row.key === nextInfo.prayer.key;

                return (
                  <div
                    key={row.key}
                    className={`py-3.5 px-2 flex items-center justify-between gap-3 rounded-2xl transition ${
                      isNext ? 'bg-emerald-50/70' : 'hover:bg-slate-50/80'
                    }`}
                  >
                    {/* Left: Colorful Icon + Prayer Name + Rakat Count + Azan Bell Toggle */}
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${row.iconColor}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm sm:text-base font-extrabold text-slate-900">
                            {lang === 'ur' ? row.labelUr : row.labelEn}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleAzanForPetal(row.key)}
                            title={
                              alertOn
                                ? tr(lang, 'Azan Notification ON (Click to Mute)', 'اذان الرٹ آن ہے (خاموش کرنے کے لیے کلک کریں)', 'الأذان مفعل')
                                : tr(lang, 'Azan Notification Muted', 'اذان الرٹ آف ہے', 'الأذان صامت')
                            }
                            className="p-1 rounded-lg hover:bg-slate-100 transition"
                          >
                            {alertOn && !azanMutedGlobal ? (
                              <Bell className="w-4 h-4 text-emerald-600 fill-emerald-600" />
                            ) : (
                              <BellOff className="w-4 h-4 text-slate-300" />
                            )}
                          </button>
                        </div>
                        <div className="text-[11px] font-bold text-slate-500">{row.rakatsUr}</div>
                      </div>
                    </div>

                    {/* Right: Time + Interactive Rounded Green Checkbox */}
                    <div className="flex items-center gap-4">
                      <span className="font-mono text-xs sm:text-sm font-bold text-slate-700">
                        {time12}
                      </span>

                      {row.trackable ? (
                        <button
                          type="button"
                          onClick={() => togglePrayerCompleted(row.key)}
                          aria-label={`Mark ${row.labelEn} Prayed`}
                          className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center transition ${
                            isDone
                              ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm'
                              : 'bg-white border-emerald-300 hover:border-emerald-500 text-transparent'
                          }`}
                        >
                          <Check className="w-4 h-4 stroke-[3]" />
                        </button>
                      ) : (
                        <div className="w-7 h-7 rounded-lg border border-slate-200 bg-slate-50 opacity-40" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* 2x5 Quick Islamic Features Icon Grid */}
          <div className="pt-3 border-t border-slate-100">
            <div className="grid grid-cols-5 gap-2.5 sm:gap-4 text-center">
              {QUICK_GRID_ITEMS.map((item) => {
                const Icon = item.icon;
                const isSelected = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onClick}
                    className={`flex flex-col items-center justify-center p-2 rounded-2xl transition ${
                      isSelected ? 'bg-emerald-50 ring-2 ring-emerald-500/40' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div
                      className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl border flex items-center justify-center shadow-sm mb-1.5 ${item.color}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] sm:text-xs font-extrabold text-slate-800 whitespace-nowrap">
                      {lang === 'ur' ? item.labelUr : item.labelEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          SUB-VIEW: COMPLETE STEP-BY-STEP NAMAZ METHOD & RAKAT CHART (NEW!)
         ===================================================================== */}
      {activeTab === 'namazGuide' && (
        <div className="space-y-6">
          {/* 1. Complete 5 Daily Prayers & Jumu'ah Rakat Chart */}
          <div className="apple-glass rounded-[32px] p-5 sm:p-7 space-y-4 border-2 border-emerald-300">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <span className="text-xs font-extrabold text-emerald-700">
                  {tr(
                    lang,
                    'Complete Rakat Table for All Daily Prayers',
                    'پانچوں فرض نمازوں اور جمعہ کی کل رکعات کا مکمل نقشہ',
                    'جدول ركعات الصلوات الخمس والجمعة'
                  )}
                </span>
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                  {tr(
                    lang,
                    'All 5 Daily Prayers + Jumu’ah Rakats Breakdown',
                    'ہر نماز کی سنت، فرض، وتر اور نفل رکعات کی مکمل تفصیل',
                    'تفصيل الركعات لكل صلاة (سنة، فرض، وتر، نفل)'
                  )}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('namaz')}
                className="px-3.5 py-1.5 rounded-xl bg-slate-100 text-xs font-extrabold"
              >
                {tr(lang, 'Back to Prayer Times', 'واپس اوقاتِ نماز', 'العودة للمواقيت')}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-xs border-collapse">
                <thead>
                  <tr className="bg-emerald-900 text-white font-extrabold">
                    <th className="py-3 px-3 text-start rounded-s-xl whitespace-nowrap">
                      {tr(lang, 'Prayer Name', 'نماز کا نام', 'اسم الصلاة')}
                    </th>
                    <th className="py-3 px-3 text-center whitespace-nowrap">
                      {tr(lang, 'Sunnah Before', 'فرض سے پہلے سنت', 'سنة قبلية')}
                    </th>
                    <th className="py-3 px-3 text-center whitespace-nowrap">
                      {tr(lang, 'Farz (Obligatory)', 'فرض رکعات', 'الفرض')}
                    </th>
                    <th className="py-3 px-3 text-center whitespace-nowrap">
                      {tr(lang, 'Sunnah After', 'فرض کے بعد سنت', 'سنة بعدية')}
                    </th>
                    <th className="py-3 px-3 text-center whitespace-nowrap">
                      {tr(lang, 'Witr / Nafl', 'وتر اور نفل', 'الوتر والنفل')}
                    </th>
                    <th className="py-3 px-3 text-end rounded-e-xl whitespace-nowrap">
                      {tr(lang, 'Total Rakats', 'کل رکعات', 'المجموع')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {NAMAZ_RAKATS_CHART.map((r) => (
                    <tr key={r.prayer} className="hover:bg-emerald-50/50">
                      <td className="py-3 px-3 font-extrabold text-emerald-950 whitespace-nowrap">
                        {lang === 'en' ? r.nameEn : r.nameUr}
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-slate-700 whitespace-nowrap">
                        {r.sunnahBefore}
                      </td>
                      <td className="py-3 px-3 text-center font-extrabold text-emerald-800 whitespace-nowrap">
                        {r.farz}
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-slate-700 whitespace-nowrap">
                        {r.sunnahAfter}
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-amber-900 whitespace-nowrap">
                        {r.witr !== '—' ? `${r.witr} + ` : ''}
                        {r.nafl}
                      </td>
                      <td className="py-3 px-3 text-end font-extrabold text-emerald-950 whitespace-nowrap">
                        <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-950">
                          {lang === 'en' ? r.totalEn : r.totalUr}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 2. Complete Step-by-Step Namaz Method (From Takbeer-e-Tahreema to Salam + Dua-e-Qunoot) */}
          <div className="space-y-4">
            <h3 className="text-lg sm:text-xl font-extrabold text-emerald-950 px-1">
              {tr(
                lang,
                'Complete Step-by-Step Method of Performing Namaz (With Arabic, Translation & Audio)',
                'نماز پڑھنے کا مکمل مسنون طریقہ (تکبیرِ تحریمہ، ثناء، فاتحہ، رکوع، سجدہ، تشہد، درودِ ابراہیمی، دعا اور سلام)',
                'الطريقة الكاملة لأداء الصلاة خطوة بخطوة مع النطق الصوتي والترجمة'
              )}
            </h3>

            <div className="grid grid-cols-1 gap-4">
              {COMPLETE_NAMAZ_GUIDE.map((st) => (
                <div
                  key={st.step}
                  className="apple-glass rounded-[32px] p-5 sm:p-6 space-y-3.5 border border-emerald-200/80"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-xl apple-btn-emerald text-white text-xs font-extrabold flex items-center justify-center">
                        {st.step}
                      </span>
                      <h4 className="text-base sm:text-lg font-extrabold text-slate-900">
                        {lang === 'en' ? st.titleEn : st.titleUr}
                      </h4>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          speakArabicOrUrdu(`namaz_ar_${st.step}`, st.arabic, 'ar-SA')
                        }
                        className="px-3.5 py-1.5 rounded-xl apple-btn-emerald text-white text-xs font-extrabold flex items-center gap-1.5"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>
                          {speakingStepId === `namaz_ar_${st.step}`
                            ? tr(lang, 'Stop', 'روکیں', 'إيقاف')
                            : tr(lang, 'Listen Arabic Pronunciation', 'عربی تلفظ سنیں', 'سماع النطق')}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          speakArabicOrUrdu(`namaz_ur_${st.step}`, st.urduTranslation, 'ur-PK')
                        }
                        className="px-3.5 py-1.5 rounded-xl bg-amber-100 text-amber-950 border border-amber-300 text-xs font-extrabold flex items-center gap-1.5"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>
                          {speakingStepId === `namaz_ur_${st.step}`
                            ? tr(lang, 'Stop', 'روکیں', 'إيقاف')
                            : tr(lang, 'Listen Translation', 'اردو ترجمہ سنیں', 'سماع الترجمة')}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Practical Action Description */}
                  <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-xs sm:text-sm font-bold text-emerald-950">
                    <strong>{tr(lang, 'Method / Action:', 'عملی طریقہ:', 'الطريقة العملية:')} </strong>
                    <span>{lang === 'en' ? st.actionEn : st.actionUr}</span>
                  </div>

                  {/* Vocalized Arabic Text */}
                  <p
                    dir="rtl"
                    className="font-arabic text-2xl sm:text-3xl leading-[2.3] text-slate-900 bg-white p-5 rounded-3xl border border-emerald-200 text-right shadow-inner"
                  >
                    {st.arabic}
                  </p>

                  {/* Urdu & English Translations */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                      <div className="text-xs font-extrabold text-emerald-800 mb-1">
                        {tr(lang, 'Urdu Translation:', 'اردو ترجمہ:', 'الترجمة الأردية:')}
                      </div>
                      <p className="text-xs sm:text-sm font-bold text-slate-900">
                        {st.urduTranslation}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                      <div className="text-xs font-extrabold text-slate-600 mb-1">
                        English Translation:
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700">{st.englishTranslation}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          SUB-VIEW: AUTO-GPS CIRCULAR QIBLA COMPASS & MANDALA PRAYER WHEEL
         ===================================================================== */}
      {activeTab === 'qibla' && (
        <div className="rounded-[36px] bg-gradient-to-b from-[#070b0a] via-[#0c1713] to-[#070b0a] text-white p-6 sm:p-8 shadow-2xl border border-emerald-900/60 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-amber-300 text-xs font-extrabold mb-1">
                <LocateFixed className="w-3.5 h-3.5" />
                <span>
                  {tr(
                    lang,
                    'Auto-GPS Astronomical Qibla Compass',
                    'خودکار جی پی ایس (Auto-GPS) قبلہ کمپس اور اوقاتِ نماز کا دائرہ',
                    'بوصلة القبلة الفلكية التلقائية (GPS)'
                  )}
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-white">
                {lang === 'ur' ? activeCoords.nameUr : activeCoords.nameEn}
              </h3>
              <p className="text-xs text-emerald-300 mt-0.5">
                {tr(lang, 'Exact Qibla Bearing from North:', 'شمال سے قبلہ کا درست زاویہ:', 'زاوية القبلة من الشمال:')}{' '}
                <strong className="text-amber-300">{activeCoords.qiblaAngle}°</strong> •{' '}
                {tr(lang, 'Distance to Kaaba:', 'خانہ کعبہ سے فاصلہ:', 'المسافة للكعبة:')}{' '}
                <strong className="text-amber-300">
                  {activeCoords.distanceKm?.toLocaleString()} km
                </strong>{' '}
                ({activeCoords.lat}°, {activeCoords.lng}°)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => detectUserLocationAuto(true)}
                className="px-3.5 py-2 rounded-xl apple-btn-gold text-slate-950 text-xs font-extrabold flex items-center gap-1.5"
              >
                <LocateFixed className={`w-3.5 h-3.5 ${locLoading ? 'animate-spin' : ''}`} />
                <span>
                  {tr(lang, 'Refresh My GPS Location', 'میری موجودہ لوکیشن اپڈیٹ کریں', 'تحديث موقعي')}
                </span>
              </button>
              <button
                type="button"
                onClick={enableLiveDeviceCompass}
                className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-extrabold flex items-center gap-1.5"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>
                  {compassActive
                    ? `${tr(lang, 'Sensor Active', 'کمپس سینسر فعال', 'الحساس مفعل')} (${headingDeg}°)`
                    : tr(lang, 'Activate Mobile Compass Sensor', 'موبائل کمپس سینسر آن کریں', 'تفعيل حساس البوصلة')}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('namaz')}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold"
              >
                {tr(lang, 'Back', 'واپس', 'رجوع')}
              </button>
            </div>
          </div>

          <div className="relative w-[300px] h-[300px] sm:w-[340px] sm:h-[340px] mx-auto my-4 select-none">
            <div className="absolute inset-3 rounded-full border border-dashed border-amber-400/20 pointer-events-none" />

            {WHEEL_PETALS.map((petal) => {
              const isNext = petal.key === nextInfo.prayer.key;
              const rad = ((petal.angleDeg - 90) * Math.PI) / 180;
              const radiusPct = 34.5;
              const leftPct = 50 + radiusPct * Math.cos(rad);
              const topPct = 50 + radiusPct * Math.sin(rad);
              const time12 = to12Hour(timings[petal.key]);
              const alertOn = Boolean(azanAlerts[petal.key]);

              return (
                <div
                  key={petal.key}
                  style={{
                    left: `${leftPct}%`,
                    top: `${topPct}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className={`absolute w-24 h-24 sm:w-28 sm:h-28 rounded-full flex flex-col items-center justify-center text-center transition-all shadow-xl border ${
                    isNext
                      ? 'bg-gradient-to-b from-amber-400 via-amber-500 to-amber-600 text-slate-950 border-amber-200 z-20 scale-105'
                      : 'bg-[#5c6360]/90 text-white border-white/15 z-10'
                  }`}
                >
                  {petal.key === 'Fajr' && (
                    <div className="absolute -top-2 -start-1 w-7 h-7 rounded-full bg-amber-100 border-2 border-amber-400 shadow-md flex items-center justify-center">
                      <div className="w-3.5 h-3.5 bg-slate-950 rounded-[3px] border-t-2 border-amber-400" />
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => toggleAzanForPetal(petal.key)}
                    className="p-1 rounded-full hover:bg-black/10 transition"
                  >
                    {alertOn ? (
                      <Volume2 className={`w-3.5 h-3.5 ${isNext ? 'text-slate-950' : 'text-amber-300'}`} />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5 opacity-60" />
                    )}
                  </button>

                  <div className="text-xs sm:text-sm font-extrabold leading-tight">
                    {lang === 'ur' ? petal.labelUr : petal.labelEn}
                  </div>
                  <div className="text-[11px] sm:text-xs font-mono font-bold opacity-95 mt-0.5">
                    {time12}
                  </div>
                </div>
              );
            })}

            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-36 h-36 sm:w-40 sm:h-40 rounded-full bg-[#2b2e2d] border-4 border-[#1a1d1c] shadow-2xl z-30 flex items-center justify-center">
              <span className="absolute top-1.5 left-1/2 -translate-x-1/2 text-[10px] font-extrabold text-amber-300">
                N
              </span>
              <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 text-[10px] font-extrabold text-slate-300">
                S
              </span>
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-extrabold text-slate-300">
                E
              </span>
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-extrabold text-slate-300">
                W
              </span>

              {/* Rotating Qibla Pointer Needle */}
              <div
                style={{ transform: `rotate(${relativeQiblaDeg}deg)` }}
                className="absolute inset-2.5 rounded-full pointer-events-none transition-transform duration-300"
              >
                <div className="w-0 h-0 mx-auto border-l-[7px] border-l-transparent border-r-[7px] border-r-transparent border-b-[16px] border-b-amber-400 drop-shadow" />
              </div>

              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#1e2120] border border-white/10 flex flex-col items-center justify-center text-center px-2">
                <div className="text-base sm:text-lg font-mono font-extrabold text-white">
                  {clockTimePart}
                  <span className="text-[10px] font-bold text-amber-300 ms-1">{clockAmPmPart}</span>
                </div>
                <div className="text-[10px] text-emerald-300 font-bold mt-0.5">
                  {tr(lang, 'Qibla', 'سمتِ قبلہ', 'القبلة')}: {activeCoords.qiblaAngle}°
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW: DIGITAL TASBEEH COUNTER (ALL 12 MASNOON TASBEEHAT) */}
      {activeTab === 'tasbeeh' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 apple-emerald-gloss rounded-[36px] p-6 sm:p-8 text-white flex flex-col items-center justify-between text-center space-y-6">
            <div>
              <span className="px-3 py-1 rounded-full bg-white/15 text-amber-300 text-xs font-extrabold">
                {tr(
                  lang,
                  `Interactive Digital Tasbeeh (${TASBEEH_PRESETS.length} Masnoon Adhkar)`,
                  `ڈیجیٹل تسبیح کاؤنٹر (مکمل ${TASBEEH_PRESETS.length} مسنون تسبیحات)`,
                  'المسبحة الإلكترونية الكاملة'
                )}
              </span>
              <h3 className="font-arabic text-2xl sm:text-3xl text-amber-300 mt-3 leading-relaxed">
                {activePreset.arabic}
              </h3>
              <p className="text-xs sm:text-sm text-emerald-100 mt-1">{activePreset.urdu}</p>
            </div>

            <button
              type="button"
              onClick={handleTasbeehTap}
              className="w-44 h-44 sm:w-52 sm:h-52 rounded-full bg-gradient-to-b from-amber-400 via-amber-500 to-amber-600 text-slate-950 shadow-2xl border-8 border-white/25 flex flex-col items-center justify-center active:scale-95 transition select-none"
            >
              <span className="text-4xl sm:text-5xl font-mono font-extrabold">
                {tasbeehCount}
              </span>
              <span className="text-xs font-extrabold uppercase mt-1 opacity-80">
                / {activePreset.target} • {tr(lang, 'Tap to Count', 'پڑھ کر یہاں کلک کریں', 'اضغط للتسبيح')}
              </span>
            </button>

            <div className="w-full flex items-center justify-between text-xs font-extrabold bg-white/10 px-4 py-3 rounded-2xl">
              <span>
                {tr(lang, 'Total Lifetime Tasbeeh:', 'مجموعی تسبیحات:', 'إجمالي التسبيحات:')}{' '}
                <strong className="text-amber-300 font-mono">{totalTasbeeh}</strong>
              </span>
              <button
                type="button"
                onClick={() => setTasbeehCount(0)}
                className="inline-flex items-center gap-1 text-rose-200 hover:text-white"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{tr(lang, 'Reset', 'صفر کریں', 'تصفير')}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 apple-glass rounded-[36px] p-6 space-y-3">
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
              {tr(
                lang,
                `All ${TASBEEH_PRESETS.length} Masnoon Tasbeehat & Daily Adhkar`,
                `تمام ${TASBEEH_PRESETS.length} مسنون تسبیحات اور اذکار منتخب کریں`,
                'اختر التسبيح أو الذكر المأثور'
              )}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[540px] overflow-y-auto pr-1">
              {TASBEEH_PRESETS.map((item) => {
                const isSelected = item.id === selectedPresetId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedPresetId(item.id);
                      setTasbeehCount(0);
                    }}
                    className={`p-4 rounded-2xl border text-start transition space-y-1.5 ${
                      isSelected
                        ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/30'
                        : 'bg-white hover:bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-arabic text-lg font-bold text-emerald-950">
                        {item.arabic}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold shrink-0">
                        {item.target}x
                      </span>
                    </div>
                    <div className="text-xs font-bold text-slate-800">{item.urdu}</div>
                    <div className="text-[11px] text-slate-500">{item.virtueUr}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW: COMPLETE MORNING, EVENING, AFTER-NAMAZ & SLEEP AZKAR */}
      {activeTab === 'azkar' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {[
                {
                  id: 'ALL',
                  label: tr(
                    lang,
                    `All Azkar (${SUBAH_SHAM_AZKAR.length})`,
                    `تمام مسنون اذکار (${SUBAH_SHAM_AZKAR.length})`,
                    'جميع الأذكار'
                  ),
                  icon: Sparkles,
                },
                {
                  id: 'MORNING',
                  label: tr(lang, 'Morning Azkar (Subah)', 'صبح کے مسنون اذکار', 'أذكار الصباح'),
                  icon: Sun,
                },
                {
                  id: 'EVENING',
                  label: tr(lang, 'Evening Azkar (Sham)', 'شام کے مسنون اذکار', 'أذكار المساء'),
                  icon: Sunset,
                },
                {
                  id: 'AFTER_NAMAZ',
                  label: tr(lang, 'After Namaz Azkar', 'فرض نماز کے بعد کے اذکار', 'أذكار بعد الصلاة'),
                  icon: CheckSquare,
                },
                {
                  id: 'SLEEP',
                  label: tr(lang, 'Sleeping Azkar', 'رات سونے کے مسنون اذکار', 'أذكار النوم'),
                  icon: Moon,
                },
              ].map((cat) => {
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setAzkarTab(cat.id)}
                    className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 transition ${
                      azkarTab === cat.id
                        ? 'apple-btn-emerald text-white shadow-md'
                        : 'bg-white border border-slate-200 text-slate-700'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

            <span className="px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-950 text-xs font-extrabold">
              {tr(lang, 'Completed Today:', 'آج مکمل کردہ اذکار:', 'الأذكار المكتملة:')}{' '}
              {totalAzkarCompletedCount} / {SUBAH_SHAM_AZKAR.length}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {SUBAH_SHAM_AZKAR.filter((a) => azkarTab === 'ALL' || a.timeCategory === azkarTab).map(
              (azkar) => {
                const count = azkarCounts[azkar.id] || 0;
                const done = count >= azkar.repeatCount;
                return (
                  <div
                    key={azkar.id}
                    className={`apple-glass rounded-[28px] p-5 space-y-3 border ${
                      done ? 'border-emerald-400 bg-emerald-50/60' : 'border-white'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm sm:text-base font-extrabold text-emerald-950">
                        {azkar.titleUr}
                      </h4>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            speakArabicOrUrdu(`azk_${azkar.id}`, azkar.arabic, 'ar-SA')
                          }
                          className="px-3 py-1 rounded-full apple-btn-emerald text-white text-xs font-extrabold flex items-center gap-1"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>{tr(lang, 'Listen', 'سنیں', 'استمع')}</span>
                        </button>
                        <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold">
                          {azkar.referenceUr}
                        </span>
                      </div>
                    </div>

                    <p
                      dir="rtl"
                      className="font-arabic text-xl sm:text-2xl text-slate-900 bg-white/90 p-4 rounded-2xl border border-emerald-100 text-right leading-loose"
                    >
                      {azkar.arabic}
                    </p>

                    <p className="text-xs sm:text-sm text-slate-700 font-semibold">{azkar.urdu}</p>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/70">
                      <span className="text-xs text-emerald-800 font-bold">
                        {tr(lang, 'Virtue:', 'فضیلت:', 'الفضل:')} {azkar.virtueUr}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAzkarTap(azkar)}
                        className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition ${
                          done ? 'bg-emerald-700 text-amber-300' : 'apple-btn-gold text-slate-950'
                        }`}
                      >
                        {done
                          ? `${tr(lang, 'Completed', 'مکمل ہو گیا', 'مكتمل')} (${count}/${azkar.repeatCount})`
                          : `${tr(lang, 'Tap to Recite', 'پڑھ کر کلک کریں', 'اضغط للقراءة')} (${count}/${azkar.repeatCount})`}
                      </button>
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </div>
      )}

      {/* SUB-VIEW: MASNOON & QURANIC DUAS */}
      {activeTab === 'duas' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MASNOON_DUAS.map((dua) => (
            <div key={dua.id} className="apple-glass rounded-[28px] p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-extrabold">
                  {dua.categoryUr}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => speakArabicOrUrdu(`dua_${dua.id}`, dua.arabic, 'ar-SA')}
                    className="px-2.5 py-1 rounded-full apple-btn-emerald text-white text-xs font-extrabold flex items-center gap-1"
                  >
                    <Volume2 className="w-3 h-3" />
                    <span>{tr(lang, 'Listen', 'سنیں', 'استمع')}</span>
                  </button>
                  <span className="text-xs font-bold text-amber-800">{dua.referenceUr}</span>
                </div>
              </div>
              <h4 className="text-sm sm:text-base font-extrabold text-slate-900">{dua.titleUr}</h4>
              <p
                dir="rtl"
                className="font-arabic text-xl sm:text-2xl text-emerald-950 bg-white/90 p-4 rounded-2xl border border-emerald-100 text-right leading-loose"
              >
                {dua.arabic}
              </p>
              <p className="text-xs sm:text-sm font-bold text-slate-800">{dua.urdu}</p>
              <p className="text-xs text-slate-500">{dua.english}</p>
            </div>
          ))}
        </div>
      )}

      {/* SUB-VIEW: 99 BEAUTIFUL NAMES OF ALLAH (ASMA-UL-HUSNA) */}
      {activeTab === 'names99' && (
        <div className="apple-glass rounded-[32px] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base sm:text-lg font-extrabold text-emerald-950">
              {tr(
                lang,
                '99 Beautiful Names of Allah (Asma-ul-Husna)',
                'اسماء الحسنیٰ — اللہ تعالیٰ کے بابرکت صفاتی نام مع اردو ترجمہ',
                'أسماء الله الحسنى ومعانيها'
              )}
            </h3>
            <button
              type="button"
              onClick={() => setActiveTab('namaz')}
              className="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold"
            >
              {tr(lang, 'Back', 'واپس', 'رجوع')}
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {ASMA_UL_HUSNA.map((n) => (
              <div
                key={n.num}
                className="p-3.5 rounded-2xl bg-white border border-emerald-100 text-center space-y-1 shadow-sm"
              >
                <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-extrabold">
                  #{n.num}
                </span>
                <div className="font-arabic text-xl font-bold text-emerald-950">{n.ar}</div>
                <div className="text-xs font-extrabold text-slate-800">{n.ur}</div>
                <div className="text-[10px] text-slate-500">{n.en}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-VIEW: 7-DAY NAMAZ TRACKER & ISLAMIC CALENDAR */}
      {(activeTab === 'tracker' || activeTab === 'calendar') && (
        <div className="apple-glass rounded-[32px] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                {tr(
                  lang,
                  'Weekly Namaz Habit Tracker & Hijri Calendar',
                  'ہفتہ وار نماز ٹریکر اور اسلامی ہجری کیلنڈر',
                  'سجل متابعة الصلوات الأسبوعي والتقويم الهجري'
                )}
              </h3>
              <p className="text-xs text-slate-600">
                {hijriDateStr} • {selectedDateKey}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('namaz')}
              className="px-3 py-1.5 rounded-xl bg-slate-100 text-xs font-bold"
            >
              {tr(lang, 'Back', 'واپس', 'رجوع')}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-extrabold">
                  <th className="py-2.5 px-3 text-start whitespace-nowrap">
                    {tr(lang, 'Date', 'تاریخ', 'التاريخ')}
                  </th>
                  {FIVE_PRAYERS.map((p) => (
                    <th key={p.key} className="py-2.5 px-3 text-center whitespace-nowrap">
                      {lang === 'ur' ? p.labelUr : p.labelEn}
                    </th>
                  ))}
                  <th className="py-2.5 px-3 text-end whitespace-nowrap">
                    {tr(lang, 'Total', 'مجموعہ', 'المجموع')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {Array.from({ length: 7 }, (_, idx) => {
                  const d = new Date(Date.now() - idx * 86400000);
                  const dKey = d.toISOString().slice(0, 10);
                  const rec = namazHistory[dKey] || {};
                  const count = FIVE_PRAYERS.filter((p) => rec[p.key]).length;
                  return (
                    <tr key={dKey}>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-800 whitespace-nowrap">
                        {dKey}
                      </td>
                      {FIVE_PRAYERS.map((p) => (
                        <td key={p.key} className="py-2.5 px-3 text-center">
                          <span
                            className={`inline-flex w-6 h-6 rounded-lg items-center justify-center ${
                              rec[p.key]
                                ? 'bg-emerald-500 text-white'
                                : 'bg-slate-100 text-slate-300'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </span>
                        </td>
                      ))}
                      <td className="py-2.5 px-3 text-end font-extrabold text-emerald-800 whitespace-nowrap">
                        {count}/5
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
