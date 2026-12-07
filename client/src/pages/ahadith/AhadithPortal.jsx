import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen,
  Search,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Loader2,
  BookMarked,
  Volume2,
  VolumeX,
  Headphones,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { tr } from '../../utils/i18n';
import { HADITH_BOOKS, VERIFIED_AHADITH } from '../../data/islamicContentData';

export default function AhadithPortal({ lang = 'ur' }) {
  const [selectedBookId, setSelectedBookId] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isFullscreenHadith, setIsFullscreenHadith] = useState(false);

  // Full Book Paginated Browser (10 Ahadith per page from the selected book)
  const [bookPage, setBookPage] = useState(1);
  const [bookPageHadiths, setBookPageHadiths] = useState([]);
  const [bookPageLoading, setBookPageLoading] = useState(false);
  const PAGE_SIZE = 10;

  // Live Hadith Number Lookup from Sahih Sittah CDN API
  const [liveBookId, setLiveBookId] = useState('bukhari');
  const [liveHadithNum, setLiveHadithNum] = useState('');
  const [liveHadithResult, setLiveHadithResult] = useState(null);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState('');

  // Speech / Audio state for listening to Ahadith & Translation
  const [speakingId, setSpeakingId] = useState(null);
  const ttsAudioRef = useRef(null);

  const activeBookMeta = HADITH_BOOKS.find((b) => b.id === selectedBookId) || null;

  // Preload device offline speech synthesis voices on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (ttsAudioRef.current) {
        ttsAudioRef.current.pause();
      }
    };
  }, []);

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (ttsAudioRef.current) {
      ttsAudioRef.current.pause();
      ttsAudioRef.current = null;
    }
    setSpeakingId(null);
  };

  const speakHadithText = (idKey, text, voiceLang = 'ar-SA') => {
    if (!text) return;
    if (speakingId === idKey) {
      stopSpeaking();
      return;
    }
    stopSpeaking();
    setSpeakingId(idKey);

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        window.speechSynthesis.resume();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = voiceLang;
        utterance.rate = voiceLang.startsWith('ar') ? 0.85 : 0.92;
        utterance.pitch = 0.72; // Deep Male Scholar Tone
        const voices = window.speechSynthesis.getVoices();
        const langPrefix = voiceLang.split('-')[0];
        const isMaleVoice = (v) =>
          /male|hamed|naayf|asad|maged|tarik|omar|david|mark|daniel/i.test(v.name) &&
          !/female|zira|uzma|salma|fatima|maryam|samantha/i.test(v.name);
        const isNotFemale = (v) =>
          !/female|zira|uzma|salma|fatima|maryam|samantha|sabina|heera/i.test(v.name);

        const matchedVoice =
          voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix) && isMaleVoice(v)) ||
          voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix) && isNotFemale(v)) ||
          voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
        if (matchedVoice) utterance.voice = matchedVoice;
        utterance.onend = () => setSpeakingId(null);
        utterance.onerror = () => setSpeakingId(null);
        window.speechSynthesis.speak(utterance);
        return;
      } catch {
        setSpeakingId(null);
      }
    }
    setSpeakingId(null);
  };

  // Automatically load paginated Ahadith whenever a specific book (or page) is selected
  useEffect(() => {
    const targetBook =
      selectedBookId === 'ALL'
        ? HADITH_BOOKS.find((b) => b.id === liveBookId) || HADITH_BOOKS[0]
        : HADITH_BOOKS.find((b) => b.id === selectedBookId) || HADITH_BOOKS[0];

    let cancelled = false;
    async function loadBookPage() {
      setBookPageLoading(true);
      const startNum = (bookPage - 1) * PAGE_SIZE + 1;
      const numbers = Array.from({ length: PAGE_SIZE }, (_, idx) => startNum + idx).filter(
        (n) => n <= targetBook.totalHadiths
      );

      try {
        const results = await Promise.all(
          numbers.map(async (num) => {
            const cacheKey = `hadith_${targetBook.id}_${num}`;
            try {
              const cached = sessionStorage.getItem(cacheKey);
              if (cached) return JSON.parse(cached);
            } catch {}

            try {
              const [arRes, urRes, enRes] = await Promise.all([
                fetch(
                  `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${targetBook.apiEditionAr}/${num}.min.json`
                ),
                fetch(
                  `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${targetBook.apiEditionUr}/${num}.min.json`
                ),
                fetch(
                  `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${targetBook.apiEditionEn}/${num}.min.json`
                ),
              ]);
              if (!arRes.ok && !urRes.ok) return null;

              const arJson = arRes.ok ? await arRes.json() : null;
              const urJson = urRes.ok ? await urRes.json() : null;
              const enJson = enRes.ok ? await enRes.json() : null;

              const arText = arJson?.hadiths?.[0]?.text || '';
              const urText = urJson?.hadiths?.[0]?.text || '';
              const enText = enJson?.hadiths?.[0]?.text || '';
              if (!arText && !urText) return null;

              const gradeObj =
                arJson?.hadiths?.[0]?.grades?.[0] ||
                enJson?.hadiths?.[0]?.grades?.[0] ||
                urJson?.hadiths?.[0]?.grades?.[0];

              const item = {
                id: `live_${targetBook.id}_${num}`,
                bookId: targetBook.id,
                bookNameUr: targetBook.nameUr,
                bookNameEn: targetBook.nameEn,
                hadithNumber: num,
                arabic: arText,
                urdu: urText,
                english: enText,
                gradeUr: gradeObj
                  ? `${gradeObj.grade} (${gradeObj.name})`
                  : `${targetBook.nameUr} — مستند حدیث`,
                gradeEn: gradeObj ? `${gradeObj.grade} (${gradeObj.name})` : 'Authentic Hadith',
              };
              try {
                sessionStorage.setItem(cacheKey, JSON.stringify(item));
              } catch {}
              return item;
            } catch {
              return null;
            }
          })
        );

        if (!cancelled) {
          setBookPageHadiths(results.filter(Boolean));
        }
      } finally {
        if (!cancelled) setBookPageLoading(false);
      }
    }

    loadBookPage();
    return () => {
      cancelled = true;
    };
  }, [selectedBookId, liveBookId, bookPage]);

  const filteredAhadith = VERIFIED_AHADITH.filter((h) => {
    if (selectedBookId !== 'ALL' && h.bookId !== selectedBookId) return false;
    if (selectedCategory !== 'ALL' && h.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      return (
        h.arabic.toLowerCase().includes(q) ||
        h.urdu.toLowerCase().includes(q) ||
        h.english.toLowerCase().includes(q) ||
        h.chapterUr.toLowerCase().includes(q) ||
        String(h.hadithNumber).includes(q)
      );
    }
    return true;
  });

  const handleFetchLiveHadith = async (e) => {
    e.preventDefault();
    const num = Number(liveHadithNum);
    if (!num || num < 1) return;
    const book = HADITH_BOOKS.find((b) => b.id === liveBookId) || HADITH_BOOKS[0];
    setLiveLoading(true);
    setLiveError('');
    setLiveHadithResult(null);
    try {
      const [arRes, urRes, enRes] = await Promise.all([
        fetch(
          `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${book.apiEditionAr}/${num}.min.json`
        ),
        fetch(
          `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${book.apiEditionUr}/${num}.min.json`
        ),
        fetch(
          `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${book.apiEditionEn}/${num}.min.json`
        ),
      ]);

      if (!arRes.ok && !urRes.ok) {
        throw new Error('Hadith number not found in this book');
      }

      const arJson = arRes.ok ? await arRes.json() : null;
      const urJson = urRes.ok ? await urRes.json() : null;
      const enJson = enRes.ok ? await enRes.json() : null;

      const arText = arJson?.hadiths?.[0]?.text || '';
      const urText = urJson?.hadiths?.[0]?.text || '';
      const enText = enJson?.hadiths?.[0]?.text || '';
      const gradeObj =
        arJson?.hadiths?.[0]?.grades?.[0] ||
        enJson?.hadiths?.[0]?.grades?.[0] ||
        urJson?.hadiths?.[0]?.grades?.[0];

      setLiveHadithResult({
        bookNameUr: book.nameUr,
        bookNameEn: book.nameEn,
        hadithNumber: num,
        arabic: arText,
        urdu: urText,
        english: enText,
        grade: gradeObj ? `${gradeObj.grade} (${gradeObj.name})` : book.nameUr,
      });
    } catch {
      setLiveError(
        tr(
          lang,
          'Could not find this Hadith number. Try a valid Hadith number (e.g., 1 to 2000).',
          'اس نمبر کی حدیث نہیں ملی۔ براہ کرم درست حدیث نمبر درج کریں (مثلاً 1 تا 2000)۔',
          'لم يتم العثور على رقم الحديث هذا.'
        )
      );
    } finally {
      setLiveLoading(false);
    }
  };

  const activeBrowsingBook =
    selectedBookId === 'ALL'
      ? HADITH_BOOKS.find((b) => b.id === liveBookId) || HADITH_BOOKS[0]
      : activeBookMeta || HADITH_BOOKS[0];
  const totalPagesForBook = Math.ceil(activeBrowsingBook.totalHadiths / PAGE_SIZE);

  return (
    <div className="space-y-6">
      {/* 1. Glossy Banner */}
      <div className="apple-emerald-gloss rounded-[32px] p-6 text-white space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-amber-300 text-xs font-extrabold">
              <ShieldCheck className="w-4 h-4" />
              <span>
                {tr(
                  lang,
                  '100% Verified Sahih Sittah Hadith Books (Read & Listen Audio)',
                  'صحاح ستہ — مکمل کتبِ احادیثِ نبویہ ﷺ (پڑھیں اور آڈیو ترجمہ سنیں)',
                  'كتب السنة النبوية الصحيحة المعتمدة (الصحاح الستة مع الاستماع الصوتي)'
                )}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold">
              {tr(
                lang,
                'Complete Ahadith Books Portal (Al-Bukhari, Muslim, Abu Dawood, Tirmidhi, Nasa’i & Ibn Majah)',
                'مکمل صحاح ستہ: صحیح البخاری، صحیح مسلم، سنن ابی داؤد، جامع الترمذی، سنن النسائی اور ابن ماجہ',
                'موسوعة الأحاديث النبوية الكاملة: البخاري ومسلم وأبو داود والترمذي والنسائي وابن ماجه'
              )}
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100">
              {tr(
                lang,
                'Select any book below to read and listen to all Ahadith page by page with full Arabic text, Urdu & English translation, and audio voice narration.',
                'نیچے کسی بھی کتاب پر کلک کریں اور اس کتاب کی تمام احادیث صفحہ وار مکمل عربی متن، اردو اور انگلش ترجمہ کے ساتھ پڑھیں اور آڈیو بٹن دبا کر سنیں۔',
                'اختر أي كتاب لتصفح جميع الأحاديث صفحة بصفحة مع النص العربي والترجمة والاستماع الصوتي.'
              )}
            </p>
          </div>
          {speakingId && (
            <button
              type="button"
              onClick={stopSpeaking}
              className="px-4 py-2 rounded-2xl bg-rose-600 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-lg"
            >
              <VolumeX className="w-4 h-4" />
              <span>{tr(lang, 'Stop Audio', 'آڈیو بند کریں', 'إيقاف الصوت')}</span>
            </button>
          )}
        </div>

        {/* 6 Books Filter Pills */}
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              setSelectedBookId('ALL');
              setBookPage(1);
            }}
            className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold transition whitespace-nowrap ${
              selectedBookId === 'ALL'
                ? 'apple-btn-gold text-slate-950 shadow-md'
                : 'bg-white/10 hover:bg-white/20 text-white'
            }`}
          >
            {tr(lang, 'All 6 Authentic Books', 'تمام 6 مستند کتبِ احادیث', 'جميع الكتب الستة')}
          </button>
          {HADITH_BOOKS.map((book) => (
            <button
              key={book.id}
              type="button"
              onClick={() => {
                setSelectedBookId(book.id);
                setLiveBookId(book.id);
                setBookPage(1);
              }}
              className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold transition whitespace-nowrap ${
                selectedBookId === book.id
                  ? 'apple-btn-gold text-slate-950 shadow-md'
                  : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
            >
              {lang === 'en' ? book.nameEn : book.nameUr} ({book.totalHadiths.toLocaleString()})
            </button>
          ))}
        </div>
      </div>

      {/* 2. Search Bar, Topic Categories & Live Hadith Number Lookup */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 apple-glass rounded-3xl p-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-3.5" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tr(
                lang,
                'Search Hadith by topic, Arabic, Urdu, English or Hadith #...',
                'موضوع، لفظ، راوی یا حدیث نمبر سے تلاش کریں...',
                'ابحث عن الحديث بالموضوع أو النص أو رقم الحديث...'
              )}
              className="w-full rounded-2xl border border-slate-200 bg-white ps-10 pe-4 py-2.5 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'ALL', label: tr(lang, 'All Topics', 'تمام موضوعات', 'جميع المواضيع') },
              { id: 'QURAN', label: tr(lang, 'Virtues of Quran & Hifz', 'فضائلِ قرآن و حفظ', 'فضائل القرآن والحفظ') },
              { id: 'NAMAZ', label: tr(lang, 'Importance of Namaz', 'فرضیت و اہمیتِ نماز', 'أهمية الصلاة') },
              { id: 'PARENTS', label: tr(lang, 'Parents & Upbringing', 'والدین اور تربیتِ اولاد', 'الوالدين والتربية') },
              { id: 'FAITH', label: tr(lang, 'Faith & Knowledge', 'ایمان، نیت اور علم', 'الإيمان والعلم') },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition whitespace-nowrap ${
                  selectedCategory === cat.id
                    ? 'apple-btn-emerald text-white'
                    : 'bg-white border border-slate-200 text-slate-700'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Live Hadith Number Lookup from Any of the 6 Books */}
        <form
          onSubmit={handleFetchLiveHadith}
          className="lg:col-span-6 apple-glass rounded-3xl p-4 space-y-2.5"
        >
          <div className="text-xs font-extrabold text-emerald-950 flex items-center gap-1.5">
            <BookMarked className="w-4 h-4 text-emerald-700" />
            <span>
              {tr(
                lang,
                'Direct Hadith Number Lookup (Search Any Hadith #1 - #7563)',
                'کسی بھی کتاب سے براہِ راست حدیث نمبر تلاش کریں (مثلاً حدیث نمبر 1 تا 7563)',
                'البحث المباشر برقم الحديث من أي كتاب (١ - ٧٥٦٣)'
              )}
            </span>
          </div>
          <div className="flex flex-wrap sm:flex-nowrap gap-2">
            <select
              value={liveBookId}
              onChange={(e) => {
                setLiveBookId(e.target.value);
                setSelectedBookId(e.target.value);
                setBookPage(1);
              }}
              className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-extrabold"
            >
              {HADITH_BOOKS.map((b) => (
                <option key={b.id} value={b.id}>
                  {lang === 'en' ? b.nameEn : b.nameUr}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              max={7563}
              required
              value={liveHadithNum}
              onChange={(e) => setLiveHadithNum(e.target.value)}
              placeholder={tr(lang, 'Hadith # (e.g. 15)', 'حدیث نمبر لکھیں (مثلاً 15)', 'رقم الحديث')}
              className="flex-1 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold"
            />
            <button
              type="submit"
              disabled={liveLoading}
              className="px-4 py-2 rounded-2xl apple-btn-emerald text-xs font-extrabold whitespace-nowrap flex items-center gap-1.5"
            >
              {liveLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{tr(lang, 'Fetch Hadith', 'حدیث نکالیں', 'عرض الحديث')}</span>
            </button>
          </div>
          {liveError && <div className="text-xs font-bold text-rose-600">{liveError}</div>}
        </form>
      </div>

      {/* Live Fetched Hadith Result Card */}
      {liveHadithResult && (
        <div className="apple-glass rounded-[32px] p-6 border-2 border-amber-400 shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full apple-btn-gold text-xs font-extrabold">
                {liveHadithResult.bookNameUr} • حدیث نمبر #{liveHadithResult.hadithNumber}
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-extrabold">
                {liveHadithResult.grade}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {liveHadithResult.arabic && (
                <button
                  type="button"
                  onClick={() =>
                    speakHadithText(
                      `search_ar_${liveHadithResult.hadithNumber}`,
                      liveHadithResult.arabic,
                      'ar-SA'
                    )
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl apple-btn-emerald text-xs font-extrabold"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>
                    {speakingId === `search_ar_${liveHadithResult.hadithNumber}`
                      ? tr(lang, 'Stop', 'روکیں', 'إيقاف')
                      : tr(lang, 'Listen Arabic', 'عربی سنیں', 'استمع للعربية')}
                  </span>
                </button>
              )}
              {liveHadithResult.urdu && (
                <button
                  type="button"
                  onClick={() =>
                    speakHadithText(
                      `search_ur_${liveHadithResult.hadithNumber}`,
                      liveHadithResult.urdu,
                      'ur-PK'
                    )
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-100 text-amber-950 border border-amber-300 text-xs font-extrabold"
                >
                  <Headphones className="w-3.5 h-3.5" />
                  <span>
                    {speakingId === `search_ur_${liveHadithResult.hadithNumber}`
                      ? tr(lang, 'Stop', 'روکیں', 'إيقاف')
                      : tr(lang, 'Listen Urdu', 'اردو ترجمہ سنیں', 'استمع للترجمة')}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setLiveHadithResult(null)}
                className="text-xs font-bold text-slate-500 hover:text-slate-900 px-2"
              >
                {tr(lang, 'Close', 'بند کریں', 'إغلاق')}
              </button>
            </div>
          </div>

          {liveHadithResult.arabic && (
            <p
              dir="rtl"
              className="font-arabic text-xl sm:text-2xl leading-loose text-emerald-950 bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200"
            >
              {liveHadithResult.arabic}
            </p>
          )}
          {liveHadithResult.urdu && (
            <div className="space-y-1">
              <div className="text-xs font-extrabold text-emerald-800">
                {tr(lang, 'Urdu Translation:', 'اردو ترجمہ:', 'الترجمة الأردية:')}
              </div>
              <p className="text-sm sm:text-base font-bold text-slate-800 leading-relaxed">
                {liveHadithResult.urdu}
              </p>
            </div>
          )}
          {liveHadithResult.english && (
            <div className="space-y-1">
              <div className="text-xs font-extrabold text-slate-500">English Translation:</div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {liveHadithResult.english}
              </p>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          3. COMPLETE BOOK PAGINATED READER (EDGE-TO-EDGE FULL WIDTH + FULLSCREEN!)
         ===================================================================== */}
      <div
        className={
          isFullscreenHadith
            ? 'fixed inset-0 z-50 bg-[#faf6e9] overflow-y-auto p-1.5 sm:p-4 space-y-3'
            : 'w-full apple-glass rounded-2xl sm:rounded-3xl p-2 sm:p-4 border-2 border-emerald-300/80 space-y-4'
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold text-emerald-700">
                {activeBrowsingBook.rankUr} • {activeBrowsingBook.authorUr}
              </span>
              <button
                type="button"
                onClick={() => setIsFullscreenHadith((f) => !f)}
                className="px-3 py-1 rounded-full apple-btn-gold text-slate-950 text-xs font-extrabold flex items-center gap-1 shadow-sm"
              >
                {isFullscreenHadith ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5" />
                    <span>
                      {tr(lang, 'Exit Full Screen', 'فل اسکرین بند کریں', 'إنهاء ملء الشاشة')}
                    </span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>
                      {tr(lang, 'Full Screen Book Page', 'مکمل فل اسکرین صفحہ', 'ملء الشاشة')}
                    </span>
                  </>
                )}
              </button>
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5">
              {tr(
                lang,
                `Complete ${activeBrowsingBook.nameEn} — Full Book Reader & Audio`,
                `مکمل کتاب: ${activeBrowsingBook.nameUr} (${activeBrowsingBook.nameEn}) — صفحہ وار مطالعہ اور آڈیو`,
                `الكتاب الكامل: ${activeBrowsingBook.nameUr}`
              )}
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              {tr(
                lang,
                `Showing Hadiths ${(bookPage - 1) * PAGE_SIZE + 1} – ${Math.min(
                  bookPage * PAGE_SIZE,
                  activeBrowsingBook.totalHadiths
                )} of ${activeBrowsingBook.totalHadiths.toLocaleString()}`,
                `حدیث نمبر ${(bookPage - 1) * PAGE_SIZE + 1} تا ${Math.min(
                  bookPage * PAGE_SIZE,
                  activeBrowsingBook.totalHadiths
                )} (کل احادیث: ${activeBrowsingBook.totalHadiths.toLocaleString()})`,
                `الأحاديث ${(bookPage - 1) * PAGE_SIZE + 1} إلى ${Math.min(
                  bookPage * PAGE_SIZE,
                  activeBrowsingBook.totalHadiths
                )}`
              )}
            </p>
          </div>

          {/* Page Navigation Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={bookPage <= 1 || bookPageLoading}
              onClick={() => setBookPage((p) => Math.max(1, p - 1))}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-emerald-50 disabled:opacity-40 text-xs font-extrabold flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>{tr(lang, 'Prev Page', 'پچھلا صفحہ', 'السابق')}</span>
            </button>

            <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl text-xs font-extrabold text-emerald-950">
              <span>{tr(lang, 'Page', 'صفحہ', 'صفحة')}</span>
              <input
                type="number"
                min={1}
                max={totalPagesForBook}
                value={bookPage}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val >= 1 && val <= totalPagesForBook) setBookPage(val);
                }}
                className="w-16 rounded-lg border border-emerald-300 bg-white px-2 py-1 text-center font-extrabold"
              />
              <span>/ {totalPagesForBook}</span>
            </div>

            <button
              type="button"
              disabled={bookPage >= totalPagesForBook || bookPageLoading}
              onClick={() => setBookPage((p) => Math.min(totalPagesForBook, p + 1))}
              className="px-3.5 py-2 rounded-xl apple-btn-emerald disabled:opacity-40 text-xs font-extrabold flex items-center gap-1"
            >
              <span>{tr(lang, 'Next Page', 'اگلا صفحہ', 'التالي')}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {bookPageLoading ? (
          <div className="py-10 text-center flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 text-emerald-700 animate-spin" />
            <p className="text-xs sm:text-sm font-extrabold text-slate-600">
              {tr(
                lang,
                `Loading Ahadith Page ${bookPage} from ${activeBrowsingBook.nameEn}...`,
                `${activeBrowsingBook.nameUr} کا صفحہ نمبر ${bookPage} لوڈ ہو رہا ہے...`,
                'جاري تحميل صفحة الأحاديث...'
              )}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:gap-3.5">
            {bookPageHadiths.map((h) => (
              <div
                key={h.id}
                className="w-full bg-white/95 rounded-2xl p-3 sm:p-4 border border-emerald-100 shadow-sm space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full apple-btn-emerald text-white text-xs font-extrabold">
                      {lang === 'en' ? h.bookNameEn : h.bookNameUr}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-950 text-xs font-extrabold">
                      {tr(lang, 'Hadith #', 'حدیث نمبر #', 'رقم الحديث #')}
                      {h.hadithNumber}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold">
                      {lang === 'en' ? h.gradeEn : h.gradeUr}
                    </span>
                  </div>

                  {/* Audio Buttons for Arabic & Urdu Translation */}
                  <div className="flex flex-wrap items-center gap-2">
                    {h.arabic && (
                      <button
                        type="button"
                        onClick={() => speakHadithText(`${h.id}_ar`, h.arabic, 'ar-SA')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${
                          speakingId === `${h.id}_ar`
                            ? 'apple-btn-gold text-slate-950'
                            : 'apple-btn-emerald text-white'
                        }`}
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>
                          {speakingId === `${h.id}_ar`
                            ? tr(lang, 'Pause Arabic', 'عربی روکیں', 'إيقاف')
                            : tr(lang, 'Listen Arabic Hadith', 'عربی حدیث سنیں', 'سماع الحديث')}
                        </span>
                      </button>
                    )}

                    {h.urdu && (
                      <button
                        type="button"
                        onClick={() => speakHadithText(`${h.id}_ur`, h.urdu, 'ur-PK')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border transition ${
                          speakingId === `${h.id}_ur`
                            ? 'apple-btn-gold border-amber-400 text-slate-950'
                            : 'bg-amber-50 hover:bg-amber-100 text-amber-950 border-amber-300'
                        }`}
                      >
                        <Headphones className="w-3.5 h-3.5 text-amber-700" />
                        <span>
                          {speakingId === `${h.id}_ur`
                            ? tr(lang, 'Pause Urdu', 'ترجمہ روکیں', 'إيقاف')
                            : tr(lang, 'Listen Urdu Translation', 'اردو ترجمہ سنیں', 'سماع الترجمة')}
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                {h.arabic && (
                  <p
                    dir="rtl"
                    className="font-arabic text-xl sm:text-2xl leading-[2.2] text-emerald-950 bg-emerald-50/60 p-4 rounded-2xl border border-emerald-200/70 text-right"
                  >
                    {h.arabic}
                  </p>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {h.urdu && (
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                      <div className="text-xs font-extrabold text-emerald-800 mb-1">
                        {tr(lang, 'Urdu Translation:', 'اردو ترجمہ:', 'الترجمة الأردية:')}
                      </div>
                      <p className="text-xs sm:text-sm font-bold text-slate-900 leading-relaxed">
                        {h.urdu}
                      </p>
                    </div>
                  )}
                  {h.english && (
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                      <div className="text-xs font-extrabold text-slate-600 mb-1">
                        English Translation:
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                        {h.english}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Curated Topic-Wise Verified Ahadith Cards with Detailed Commentary */}
      <div className="space-y-4">
        <h3 className="text-base sm:text-lg font-extrabold text-emerald-950 px-1">
          {tr(
            lang,
            'Selected Ahadith with Full Narrator, Chapter & Commentary',
            'منتخب احادیثِ مبارکہ مع راوی، کتاب و باب اور جامع تشریح',
            'أحاديث مختارة مع الراوي والباب والشرح التفصيلي'
          )}
        </h3>
        <div className="grid grid-cols-1 gap-5">
          {filteredAhadith.map((h) => (
            <div
              key={h.id}
              className="apple-glass rounded-[32px] p-5 sm:p-6 space-y-4 border border-emerald-200/80 hover:border-emerald-400 transition"
            >
              {/* Top Metadata Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-full apple-btn-emerald text-white text-xs font-extrabold flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{lang === 'en' ? h.bookNameEn : h.bookNameUr}</span>
                  </span>
                  <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold">
                    {tr(lang, 'Hadith #', 'حدیث نمبر #', 'رقم الحديث #')}
                    {h.hadithNumber}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                    {lang === 'en' ? h.chapterEn : h.chapterUr}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => speakHadithText(`cur_${h.id}_ar`, h.arabic, 'ar-SA')}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full apple-btn-emerald text-white text-xs font-extrabold"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>
                      {speakingId === `cur_${h.id}_ar`
                        ? tr(lang, 'Stop', 'روکیں', 'إيقاف')
                        : tr(lang, 'Listen Arabic', 'عربی سنیں', 'سماع العربية')}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakHadithText(`cur_${h.id}_ur`, h.urdu, 'ur-PK')}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 text-amber-950 border border-amber-300 text-xs font-extrabold"
                  >
                    <Headphones className="w-3.5 h-3.5" />
                    <span>
                      {speakingId === `cur_${h.id}_ur`
                        ? tr(lang, 'Stop', 'روکیں', 'إيقاف')
                        : tr(lang, 'Listen Urdu', 'اردو ترجمہ سنیں', 'سماع الترجمة')}
                    </span>
                  </button>
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-extrabold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{lang === 'en' ? h.gradeEn : h.gradeUr}</span>
                  </span>
                </div>
              </div>

              {/* Narrator Line */}
              <div className="text-xs font-extrabold text-emerald-800">
                {tr(lang, 'Narrator (Rawi):', 'راویِ حدیث:', 'راوي الحديث:')}{' '}
                <span className="text-slate-900">{lang === 'en' ? h.narratorEn : h.narratorUr}</span>
              </div>

              {/* Full Vocalized Arabic Text */}
              <div
                dir="rtl"
                className="font-arabic text-2xl sm:text-3xl leading-[2.2] text-emerald-950 bg-gradient-to-br from-emerald-50/90 to-amber-50/50 p-5 rounded-3xl border border-emerald-200/80 text-right shadow-inner"
              >
                {h.arabic}
              </div>

              {/* Urdu & English Translations */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-white/80 border border-slate-200/80 space-y-1">
                  <div className="text-xs font-extrabold text-emerald-800">
                    {tr(lang, 'Urdu Translation:', 'مستند اردو ترجمہ:', 'الترجمة الأردية:')}
                  </div>
                  <p className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
                    {h.urdu}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white/80 border border-slate-200/80 space-y-1">
                  <div className="text-xs font-extrabold text-slate-600">
                    {tr(lang, 'English Translation:', 'انگلش ترجمہ:', 'الترجمة الإنجليزية:')}
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-slate-700 leading-relaxed">
                    {h.english}
                  </p>
                </div>
              </div>

              {/* Detailed Explanation / Commentary (Tashreeh) */}
              <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-amber-700 shrink-0 mt-1" />
                <div className="text-xs sm:text-sm text-amber-950">
                  <strong className="font-extrabold">
                    {tr(
                      lang,
                      'Overall Explanation & Wisdom:',
                      'جامع تشریح و فوائدِ حدیث:',
                      'الشرح والفوائد:'
                    )}{' '}
                  </strong>
                  <span>{lang === 'en' ? h.explanationEn : h.explanationUr}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
