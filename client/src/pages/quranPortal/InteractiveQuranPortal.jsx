import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  Repeat,
  Volume2,
  Headphones,
  Bookmark,
  BookmarkCheck,
  Sparkles,
  Loader2,
  CheckCircle2,
  ArrowRight,
  BookOpen,
  LayoutList,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Download,
} from 'lucide-react';
import api from '../../services/api';
import { SURAHS, QARI_OPTIONS, FALLBACK_SURAH_VERSES } from '../../data/quranMetadata';
import { tr } from '../../utils/i18n';
import Juz30Grid from '../../components/hifz/Juz30Grid';

export default function InteractiveQuranPortal({ lang = 'ur', initialTarget = null }) {
  const [subTab, setSubTab] = useState('reader'); // 'reader' | 'selfTracker'
  const [viewFormat, setViewFormat] = useState('MUSHAF_PAGE'); // 'MUSHAF_PAGE' | 'AYAH_CARDS'
  const [isFullscreenMushaf, setIsFullscreenMushaf] = useState(false);
  const [mushafPageNum, setMushafPageNum] = useState(1); // 1..604 authentic Madinah Mushaf page
  const [mushafPageVerses, setMushafPageVerses] = useState([]);
  const [mushafPageLoading, setMushafPageLoading] = useState(false);
  const [selectedMushafVerse, setSelectedMushafVerse] = useState(null);

  const [selectedSurah, setSelectedSurah] = useState(initialTarget?.surahNumber || 1);
  const [startAyah, setStartAyah] = useState(initialTarget?.startAyah || 1);
  const [endAyah, setEndAyah] = useState(initialTarget?.endAyah || 7);
  const [scriptType, setScriptType] = useState('uthmani'); // 'uthmani' | 'indopak'
  const [showWordByWord, setShowWordByWord] = useState(true);
  const [selectedQari, setSelectedQari] = useState('ar.alafasy');
  const [audioMode, setAudioMode] = useState('ARABIC_AND_URDU'); // 'ARABIC_AND_URDU' | 'ARABIC_ONLY' | 'URDU_ONLY'
  const [repeatTarget, setRepeatTarget] = useState(1);
  const [currentRepeat, setCurrentRepeat] = useState(1);

  const [verses, setVerses] = useState([]);
  const [wordMap, setWordMap] = useState({});
  const [loading, setLoading] = useState(false);
  const [playingAyah, setPlayingAyah] = useState(null);
  const [playingPhase, setPlayingPhase] = useState('ARABIC'); // 'ARABIC' | 'URDU'
  const [offlineCaching, setOfflineCaching] = useState(false);
  const [offlineCachedMsg, setOfflineCachedMsg] = useState('');

  const [learnerProg, setLearnerProg] = useState({
    bookmarks: [],
    memorizedSurahs: [],
    memorizedParas: [],
  });

  const audioRef = useRef(null);
  const ayahRefs = useRef({});

  useEffect(() => {
    if (initialTarget?.surahNumber) {
      const meta = SURAHS.find((s) => s.number === Number(initialTarget.surahNumber));
      setSelectedSurah(initialTarget.surahNumber);
      setStartAyah(initialTarget.startAyah || 1);
      setEndAyah(initialTarget.endAyah || meta?.ayahs || 7);
      setSubTab('reader');
    }
  }, [initialTarget]);

  const loadLearnerProgress = async () => {
    const hasToken = Boolean(localStorage.getItem('ht_access_token'));
    if (!hasToken) {
      try {
        const local = JSON.parse(localStorage.getItem('hifz_guest_progress') || 'null');
        if (local) setLearnerProg(local);
      } catch {}
      return;
    }
    try {
      const res = await api.get('/learner/progress');
      setLearnerProg(res.data);
    } catch {
      try {
        const local = JSON.parse(localStorage.getItem('hifz_guest_progress') || 'null');
        if (local) setLearnerProg(local);
      } catch {}
    }
  };

  useEffect(() => {
    loadLearnerProgress();
  }, []);

  const surahMeta = SURAHS.find((s) => s.number === Number(selectedSurah)) || SURAHS[0];

  // Fetch Authentic Madinah Mushaf Page (1 to 604) whenever mushafPageNum changes
  useEffect(() => {
    let cancelled = false;
    async function fetchMushafPage() {
      const edition = scriptType === 'uthmani' ? 'quran-uthmani' : 'quran-simple-enhanced';
      const cacheKey = `mushaf_p_${mushafPageNum}_${edition}_${selectedQari}`;
      try {
        const cached = sessionStorage.getItem(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setMushafPageVerses(parsed);
            setSelectedMushafVerse(parsed[0]);
            return;
          }
        }
      } catch {}

      setMushafPageLoading(true);
      try {
        const [arRes, urRes] = await Promise.all([
          fetch(`https://api.alquran.cloud/v1/page/${mushafPageNum}/${edition}`),
          fetch(`https://api.alquran.cloud/v1/page/${mushafPageNum}/ur.jalandhry`),
        ]);
        if (!arRes.ok) throw new Error('Mushaf page fetch failed');
        const arJson = await arRes.json();
        const urJson = urRes.ok ? await urRes.json() : null;
        if (cancelled) return;

        const arAyahs = arJson?.data?.ayahs || [];
        const urAyahs = urJson?.data?.ayahs || [];
        const combined = arAyahs.map((a, idx) => ({
          numberInSurah: a.numberInSurah,
          globalAyah: a.number,
          surahNumber: a.surah?.number || 1,
          surahNameAr: a.surah?.name || '',
          surahNameEn: a.surah?.englishName || '',
          juzNumber: a.juz || 1,
          pageNumber: a.page || mushafPageNum,
          arabic: a.text,
          urdu: urAyahs[idx]?.text || '',
          audioUrl: `https://cdn.islamic.network/quran/audio/128/${selectedQari}/${a.number}.mp3`,
          urduAudioUrl: `https://cdn.islamic.network/quran/audio/64/ur.khan/${a.number}.mp3`,
        }));
        setMushafPageVerses(combined);
        if (combined[0]) setSelectedMushafVerse(combined[0]);
        try {
          sessionStorage.setItem(cacheKey, JSON.stringify(combined));
        } catch {}
      } catch {
        // Fallback to current surah verses if offline
        if (!cancelled && verses.length > 0) {
          setMushafPageVerses(verses);
          setSelectedMushafVerse(verses[0]);
        }
      } finally {
        if (!cancelled) setMushafPageLoading(false);
      }
    }

    if (viewFormat === 'MUSHAF_PAGE') {
      fetchMushafPage();
    }
    return () => {
      cancelled = true;
    };
  }, [mushafPageNum, scriptType, selectedQari, viewFormat]);

  // Fetch Surah data & sync Mushaf page number when user selects a Surah
  useEffect(() => {
    let cancelled = false;
    async function fetchQuranData() {
      const edition = scriptType === 'uthmani' ? 'quran-uthmani' : 'quran-simple-enhanced';
      const cacheKey = `quran_v3_${selectedSurah}_${selectedQari}_${edition}`;

      try {
        const cached = sessionStorage.getItem(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setVerses(parsed);
            if (parsed[0]?.pageNumber) setMushafPageNum(parsed[0].pageNumber);
            setLoading(false);
          }
        } else {
          setLoading(true);
        }
      } catch {
        setLoading(true);
      }

      try {
        const res = await fetch(
          `https://api.alquran.cloud/v1/surah/${selectedSurah}/editions/${edition},ur.jalandhry,en.sahih,${selectedQari},ur.khan`
        );
        if (!res.ok) throw new Error('AlQuran API error');
        const json = await res.json();
        if (cancelled) return;

        const [arabicEd, urduEd, englishEd, audioEd, urduAudioEd] = json.data;
        const combined = arabicEd.ayahs.map((a, idx) => ({
          numberInSurah: a.numberInSurah,
          globalAyah: a.number,
          surahNumber: Number(selectedSurah),
          surahNameAr: surahMeta.arabic,
          surahNameEn: surahMeta.name,
          juzNumber: a.juz || surahMeta.para || 1,
          pageNumber: a.page || 1,
          arabic: a.text,
          urdu: urduEd?.ayahs?.[idx]?.text || '',
          english: englishEd?.ayahs?.[idx]?.text || '',
          audioUrl:
            audioEd?.ayahs?.[idx]?.audio ||
            `https://cdn.islamic.network/quran/audio/128/${selectedQari}/${a.number}.mp3`,
          urduAudioUrl:
            urduAudioEd?.ayahs?.[idx]?.audio ||
            `https://cdn.islamic.network/quran/audio/64/ur.khan/${a.number}.mp3`,
        }));
        setVerses(combined);
        if (combined[0]?.pageNumber) {
          setMushafPageNum(combined[0].pageNumber);
        }
        try {
          sessionStorage.setItem(cacheKey, JSON.stringify(combined));
        } catch {}
      } catch {
        if (cancelled) return;
        const fb = FALLBACK_SURAH_VERSES[1];
        setVerses(
          fb.map((v) => ({
            ...v,
            surahNumber: 1,
            surahNameAr: 'الفاتحة',
            pageNumber: 1,
            audioUrl: `https://cdn.islamic.network/quran/audio/128/${selectedQari}/${v.globalAyah}.mp3`,
            urduAudioUrl: `https://cdn.islamic.network/quran/audio/64/ur.khan/${v.globalAyah}.mp3`,
          }))
        );
      } finally {
        if (!cancelled) setLoading(false);
      }

      try {
        const wRes = await fetch(
          `https://api.quran.com/api/v4/verses/by_chapter/${selectedSurah}?words=true&word_fields=text_uthmani,translation&per_page=50`
        );
        if (wRes.ok) {
          const wJson = await wRes.json();
          if (!cancelled && wJson.verses) {
            const map = {};
            wJson.verses.forEach((v) => {
              const ayahNum = Number(v.verse_key.split(':')[1]);
              map[ayahNum] = (v.words || []).filter((w) => w.char_type_name === 'word');
            });
            setWordMap(map);
          }
        }
      } catch {}
    }

    fetchQuranData();
    return () => {
      cancelled = true;
    };
  }, [selectedSurah, selectedQari, scriptType]);

  const displayVerses = verses.filter(
    (v) => v.numberInSurah >= startAyah && v.numberInSurah <= endAyah
  );
  const activeList =
    viewFormat === 'MUSHAF_PAGE' && mushafPageVerses.length > 0
      ? mushafPageVerses
      : displayVerses.length > 0
      ? displayVerses
      : verses;

  // Play authentic Qari Recitation & Male Urdu Translation MP3s (with alternate CDN bitrate fallback, NEVER robotic female TTS)
  const playAuthenticQariOrUrduMp3 = (url, verse, phase) => {
    if (!audioRef.current) return;
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    const globalNum = verse.globalAyah || verse.numberInSurah || 1;
    const primaryUrl =
      phase === 'URDU'
        ? verse.urduAudioUrl || `https://cdn.islamic.network/quran/audio/64/ur.khan/${globalNum}.mp3`
        : url || `https://cdn.islamic.network/quran/audio/128/${selectedQari}/${globalNum}.mp3`;

    const backupUrl =
      phase === 'URDU'
        ? `https://cdn.islamic.network/quran/audio/192/ur.khan/${globalNum}.mp3`
        : `https://cdn.islamic.network/quran/audio/64/${selectedQari}/${globalNum}.mp3`;

    audioRef.current.src = primaryUrl;
    audioRef.current.play().catch(() => {
      if (!audioRef.current) return;
      audioRef.current.src = backupUrl;
      audioRef.current.play().catch(() => {
        setPlayingAyah(null);
      });
    });
  };

  const handleSaveCurrentAudioOffline = async () => {
    if (activeList.length === 0) return;
    setOfflineCaching(true);
    setOfflineCachedMsg('');
    try {
      // Pre-buffer the authentic Qari & Urdu translation MP3s in the browser media cache + persist text in localStorage
      await Promise.all(
        activeList.slice(0, 15).map(
          (v) =>
            new Promise((resolve) => {
              const a1 = new Audio();
              a1.preload = 'auto';
              a1.src = v.audioUrl;
              const a2 = new Audio();
              a2.preload = 'auto';
              a2.src = v.urduAudioUrl;
              setTimeout(resolve, 350);
            })
        )
      );
      try {
        localStorage.setItem(
          `offline_mushaf_page_${mushafPageNum}`,
          JSON.stringify(mushafPageVerses)
        );
        localStorage.setItem(`offline_surah_${selectedSurah}`, JSON.stringify(verses));
      } catch {}
      setOfflineCachedMsg(
        tr(
          lang,
          `Pre-loaded Qari & Urdu Translation Audio for ${activeList.length} Ayahs!`,
          `اس صفحے/سورۃ کی قاری تلاوت اور اردو ترجمہ آڈیو پری لوڈ ہو گئی!`,
          'تم تحميل صوت القارئ والترجمة بنجاح!'
        )
      );
    } finally {
      setOfflineCaching(false);
    }
  };

  const startVerseAudio = (verse, forcedPhase = null) => {
    const initialPhase =
      forcedPhase || (audioMode === 'URDU_ONLY' ? 'URDU' : 'ARABIC');
    const keyId = viewFormat === 'MUSHAF_PAGE' ? verse.globalAyah : verse.numberInSurah;
    setPlayingAyah(keyId);
    setSelectedMushafVerse(verse);
    setPlayingPhase(initialPhase);
    setCurrentRepeat(1);
    ayahRefs.current[keyId]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const targetUrl = initialPhase === 'URDU' ? verse.urduAudioUrl : verse.audioUrl;
    playAuthenticQariOrUrduMp3(targetUrl, verse, initialPhase);
  };

  const playAyah = (verse, forcedPhase = null) => {
    const keyId = viewFormat === 'MUSHAF_PAGE' ? verse.globalAyah : verse.numberInSurah;
    if (
      playingAyah === keyId &&
      (!forcedPhase || playingPhase === forcedPhase)
    ) {
      audioRef.current?.pause();
      setPlayingAyah(null);
      return;
    }
    startVerseAudio(verse, forcedPhase);
  };

  const handleAudioEnded = () => {
    const curVerse = activeList.find((v) =>
      viewFormat === 'MUSHAF_PAGE' ? v.globalAyah === playingAyah : v.numberInSurah === playingAyah
    );
    if (!curVerse) {
      setPlayingAyah(null);
      return;
    }

    if (audioMode === 'ARABIC_AND_URDU' && playingPhase === 'ARABIC') {
      setPlayingPhase('URDU');
      playAuthenticQariOrUrduMp3(curVerse.urduAudioUrl, curVerse, 'URDU');
      return;
    }

    if (currentRepeat < repeatTarget) {
      setCurrentRepeat((c) => c + 1);
      const nextPhase = audioMode === 'URDU_ONLY' ? 'URDU' : 'ARABIC';
      setPlayingPhase(nextPhase);
      const nextUrl = nextPhase === 'URDU' ? curVerse.urduAudioUrl : curVerse.audioUrl;
      playAuthenticQariOrUrduMp3(nextUrl, curVerse, nextPhase);
    } else {
      const idx = activeList.findIndex((v) =>
        viewFormat === 'MUSHAF_PAGE' ? v.globalAyah === playingAyah : v.numberInSurah === playingAyah
      );
      const next = activeList[idx + 1];
      if (next) {
        startVerseAudio(next);
      } else {
        setPlayingAyah(null);
      }
    }
  };

  const saveGuestProg = (nextProg) => {
    setLearnerProg(nextProg);
    try {
      localStorage.setItem('hifz_guest_progress', JSON.stringify(nextProg));
    } catch {}
  };

  const handleToggleBookmark = async (verse) => {
    if (!localStorage.getItem('ht_access_token')) {
      const exists = (learnerProg.bookmarks || []).some(
        (b) => b.surah === Number(selectedSurah) && b.ayah === verse.numberInSurah
      );
      const nextBookmarks = exists
        ? learnerProg.bookmarks.filter(
            (b) => !(b.surah === Number(selectedSurah) && b.ayah === verse.numberInSurah)
          )
        : [
            ...(learnerProg.bookmarks || []),
            {
              _id: `bm_${Date.now()}`,
              surah: Number(selectedSurah),
              ayah: verse.numberInSurah,
              surahName: surahMeta.name,
              textArabic: verse.arabic,
            },
          ];
      saveGuestProg({ ...learnerProg, bookmarks: nextBookmarks });
      return;
    }
    try {
      const res = await api.post('/learner/bookmark', {
        surah: Number(verse.surahNumber || selectedSurah),
        ayah: verse.numberInSurah,
        surahName: verse.surahNameEn || surahMeta.name,
        textArabic: verse.arabic,
      });
      setLearnerProg(res.data.progress);
    } catch {
      const exists = (learnerProg.bookmarks || []).some(
        (b) => b.surah === Number(selectedSurah) && b.ayah === verse.numberInSurah
      );
      const nextBookmarks = exists
        ? learnerProg.bookmarks.filter(
            (b) => !(b.surah === Number(selectedSurah) && b.ayah === verse.numberInSurah)
          )
        : [
            ...(learnerProg.bookmarks || []),
            {
              _id: `bm_${Date.now()}`,
              surah: Number(selectedSurah),
              ayah: verse.numberInSurah,
              surahName: surahMeta.name,
              textArabic: verse.arabic,
            },
          ];
      saveGuestProg({ ...learnerProg, bookmarks: nextBookmarks });
    }
  };

  const handleTogglePara = async (paraNum) => {
    if (!localStorage.getItem('ht_access_token')) {
      const list = learnerProg.memorizedParas || [];
      const nextParas = list.includes(paraNum)
        ? list.filter((p) => p !== paraNum)
        : [...list, paraNum].sort((a, b) => a - b);
      saveGuestProg({ ...learnerProg, memorizedParas: nextParas });
      return;
    }
    try {
      const res = await api.post('/learner/toggle-para', { para: paraNum });
      setLearnerProg(res.data.progress);
    } catch {
      const list = learnerProg.memorizedParas || [];
      const nextParas = list.includes(paraNum)
        ? list.filter((p) => p !== paraNum)
        : [...list, paraNum].sort((a, b) => a - b);
      saveGuestProg({ ...learnerProg, memorizedParas: nextParas });
    }
  };

  const handleToggleSurah = async (surahNum) => {
    if (!localStorage.getItem('ht_access_token')) {
      const list = learnerProg.memorizedSurahs || [];
      const nextSurahs = list.includes(surahNum)
        ? list.filter((s) => s !== surahNum)
        : [...list, surahNum].sort((a, b) => a - b);
      saveGuestProg({ ...learnerProg, memorizedSurahs: nextSurahs });
      return;
    }
    try {
      const res = await api.post('/learner/toggle-surah', { surah: surahNum });
      setLearnerProg(res.data.progress);
    } catch {
      const list = learnerProg.memorizedSurahs || [];
      const nextSurahs = list.includes(surahNum)
        ? list.filter((s) => s !== surahNum)
        : [...list, surahNum].sort((a, b) => a - b);
      saveGuestProg({ ...learnerProg, memorizedSurahs: nextSurahs });
    }
  };

  const isBookmarked = (ayahNum) =>
    learnerProg.bookmarks?.some((b) => b.surah === Number(selectedSurah) && b.ayah === ayahNum);

  const isSurahMemorized = learnerProg.memorizedSurahs?.includes(Number(selectedSurah));

  return (
    <div className="space-y-6">
      <audio ref={audioRef} onEnded={handleAudioEnded} className="hidden" />

      {/* Glossy Apple Header & Controls */}
      <div className="apple-emerald-gloss rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 text-white shadow-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[#f5f5f5] border-2 border-amber-300/60 shrink-0 shadow-lg">
              <img
                src="/assets/3d/quran-hero-3d.png"
                alt="Holy Quran 3D"
                className="w-full h-full object-cover scale-110"
              />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-amber-400/20 text-amber-300 px-3 py-1 rounded-full border border-amber-300/30">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {tr(
                    lang,
                    'Complete 604 Mushaf Pages & 114 Surahs • Qari + Urdu Audio',
                    'مصحف شریف (صفحہ 1 تا 604) اور مکمل 114 سورتیں • قاری تلاوت اور اردو ترجمہ آڈیو',
                    '٦٠٤ صفحات المصحف الشريف و ١١٤ سورة • التلاوة والترجمة الصوتية'
                  )}
                </span>
              </span>
              <h2 className="text-xl sm:text-3xl font-extrabold mt-1.5">
                {tr(
                  lang,
                  'Holy Quran Mushaf Pages & Audio Translation',
                  'قرآنِ پاک مصحف فارمیٹ (صفحہ وار) اور اردو آڈیو ترجمہ',
                  'المصحف الشريف بالصفحات مع التلاوة والترجمة الصوتية'
                )}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 bg-white/15 backdrop-blur-md p-1.5 rounded-2xl border border-white/20">
            <button
              type="button"
              onClick={() => {
                setSubTab('reader');
                setViewFormat('MUSHAF_PAGE');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-1.5 transition ${
                subTab === 'reader' && viewFormat === 'MUSHAF_PAGE'
                  ? 'apple-btn-gold text-slate-950'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>
                {tr(
                  lang,
                  'Mushaf Book Page Format (1-604)',
                  'مصحف شریف صفحہ وار فارمیٹ (1-604)',
                  'صفحات المصحف الشريف (١-٦٠٤)'
                )}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSubTab('reader');
                setViewFormat('AYAH_CARDS');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-1.5 transition ${
                subTab === 'reader' && viewFormat === 'AYAH_CARDS'
                  ? 'apple-btn-gold text-slate-950'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              <LayoutList className="w-4 h-4" />
              <span>
                {tr(lang, 'Ayah-by-Ayah Cards', 'آیت وار ترجمہ کارڈز', 'عرض الآيات والترجمة')}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSubTab('selfTracker')}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition ${
                subTab === 'selfTracker' ? 'apple-btn-gold text-slate-950' : 'text-white hover:bg-white/10'
              }`}
            >
              {tr(lang, 'Bookmarks & Paras', 'میرے بُک مارکس اور سپارے', 'علاماتي وأجزائي')} (
              {learnerProg.bookmarks?.length || 0})
            </button>
          </div>
        </div>

        {subTab === 'reader' && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 bg-white/10 backdrop-blur-md p-4 sm:p-5 rounded-3xl border border-white/20 text-xs sm:text-sm">
              {/* 1. Surah Selector */}
              <div className="lg:col-span-3">
                <label className="block text-xs font-extrabold text-amber-200 mb-1.5">
                  {tr(
                    lang,
                    '1. Select Surah (1–114)',
                    '1۔ سورۃ منتخب کریں (1 تا 114)',
                    '١. اختر السورة (١–١١٤)'
                  )}
                </label>
                <select
                  value={selectedSurah}
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    const meta = SURAHS.find((s) => s.number === num);
                    setSelectedSurah(num);
                    setStartAyah(1);
                    setEndAyah(meta?.ayahs || 7);
                    setPlayingAyah(null);
                  }}
                  className="w-full rounded-2xl bg-emerald-950/90 border border-emerald-500 text-white px-3.5 py-2.5 font-extrabold"
                >
                  {SURAHS.map((s) => (
                    <option key={s.number} value={s.number}>
                      {s.number}. {s.arabic} ({s.name}) — {s.ayahs}
                    </option>
                  ))}
                </select>
              </div>

              {/* 2. Mushaf Page Number (1-604) OR Ayah Range */}
              {viewFormat === 'MUSHAF_PAGE' ? (
                <div className="lg:col-span-2">
                  <label className="block text-xs font-extrabold text-amber-200 mb-1.5">
                    {tr(
                      lang,
                      '2. Mushaf Page (1–604)',
                      '2۔ مصحف کا صفحہ نمبر (1 تا 604)',
                      '٢. رقم صفحة المصحف (١–٦٠٤)'
                    )}
                  </label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setMushafPageNum((p) => Math.max(1, p - 1))}
                      className="px-2.5 py-2.5 rounded-xl bg-emerald-950/90 border border-emerald-500 text-amber-300 font-extrabold"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={604}
                      value={mushafPageNum}
                      onChange={(e) => {
                        const p = Number(e.target.value);
                        if (p >= 1 && p <= 604) setMushafPageNum(p);
                      }}
                      className="w-full rounded-2xl bg-emerald-950/90 border border-amber-400 text-amber-300 px-2 py-2.5 font-extrabold text-center"
                    />
                    <button
                      type="button"
                      onClick={() => setMushafPageNum((p) => Math.min(604, p + 1))}
                      className="px-2.5 py-2.5 rounded-xl bg-emerald-950/90 border border-emerald-500 text-amber-300 font-extrabold"
                    >
                      +
                    </button>
                  </div>
                </div>
              ) : (
                <div className="lg:col-span-2">
                  <label className="block text-xs font-extrabold text-amber-200 mb-1.5">
                    {tr(lang, '2. Ayah Range', '2۔ آیات کی حد', '٢. نطاق الآيات')}
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={1}
                      max={surahMeta.ayahs}
                      value={startAyah}
                      onChange={(e) => setStartAyah(Number(e.target.value))}
                      className="w-full rounded-2xl bg-emerald-950/90 border border-emerald-500 text-white px-2 py-2.5 font-extrabold text-center"
                    />
                    <span>–</span>
                    <input
                      type="number"
                      min={startAyah}
                      max={surahMeta.ayahs}
                      value={endAyah}
                      onChange={(e) => setEndAyah(Number(e.target.value))}
                      className="w-full rounded-2xl bg-emerald-950/90 border border-emerald-500 text-white px-2 py-2.5 font-extrabold text-center"
                    />
                  </div>
                </div>
              )}

              {/* 3. Qari Voice */}
              <div className="lg:col-span-3">
                <label className="block text-xs font-extrabold text-amber-200 mb-1.5">
                  {tr(lang, '3. Choose Qari Voice', '3۔ قاری کی آواز منتخب کریں', '٣. اختر القارئ')}
                </label>
                <select
                  value={selectedQari}
                  onChange={(e) => setSelectedQari(e.target.value)}
                  className="w-full rounded-2xl bg-emerald-950/90 border border-emerald-500 text-white px-3.5 py-2.5 font-extrabold"
                >
                  {QARI_OPTIONS.map((q) => (
                    <option key={q.id} value={q.id}>
                      {q.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* 4. Audio Mode (Arabic + Urdu Translation Audio) */}
              <div className="lg:col-span-2">
                <label className="block text-xs font-extrabold text-amber-200 mb-1.5">
                  {tr(lang, '4. Audio Mode', '4۔ تلاوت اور ترجمہ آڈیو', '٤. وضع الصوت')}
                </label>
                <select
                  value={audioMode}
                  onChange={(e) => setAudioMode(e.target.value)}
                  className="w-full rounded-2xl bg-emerald-950/90 border border-amber-400 text-amber-300 px-3 py-2.5 font-extrabold"
                >
                  <option value="ARABIC_AND_URDU">
                    {tr(
                      lang,
                      'Arabic + Urdu Translation',
                      'تلاوت + اردو ترجمہ آڈیو',
                      'تلاوة + ترجمة أردية'
                    )}
                  </option>
                  <option value="ARABIC_ONLY">
                    {tr(lang, 'Arabic Qari Only', 'صرف عربی تلاوت', 'التلاوة العربية فقط')}
                  </option>
                  <option value="URDU_ONLY">
                    {tr(lang, 'Urdu Translation Only', 'صرف اردو ترجمہ آڈیو', 'الترجمة الأردية فقط')}
                  </option>
                </select>
              </div>

              {/* 5. Repeat Counter */}
              <div className="lg:col-span-2">
                <label className="block text-xs font-extrabold text-amber-200 mb-1.5">
                  {tr(lang, '5. Repeat Ayah', '5۔ آیت دہرائیں', '٥. تكرار الآية')}
                </label>
                <div className="grid grid-cols-4 gap-1">
                  {[1, 3, 5, 10].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRepeatTarget(r)}
                      className={`py-2.5 rounded-xl font-extrabold border ${
                        repeatTarget === r
                          ? 'apple-btn-gold border-amber-300'
                          : 'bg-emerald-950/80 text-emerald-100 border-emerald-700'
                      }`}
                    >
                      {r}x
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => activeList[0] && playAyah(activeList[0])}
                  className="inline-flex items-center gap-2 apple-btn-gold font-extrabold text-xs sm:text-sm px-5 py-2.5 rounded-2xl"
                >
                  {playingAyah ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>
                    {playingAyah
                      ? `${tr(lang, 'Playing Audio', 'تلاوت جاری ہے', 'جاري التشغيل')} (${
                          playingPhase === 'URDU'
                            ? tr(lang, 'Urdu Translation', 'اردو ترجمہ', 'الترجمة')
                            : tr(lang, 'Arabic Recitation', 'عربی تلاوت', 'التلاوة')
                        })`
                      : viewFormat === 'MUSHAF_PAGE'
                      ? `${tr(
                          lang,
                          'Play Full Mushaf Page Audio',
                          'اس مکمل صفحے کی تلاوت اور ترجمہ سنیں',
                          'تشغيل تلاوة الصفحة كاملة'
                        )} (#${mushafPageNum})`
                      : `${tr(
                          lang,
                          'Play Surah Audio',
                          'تلاوت اور ترجمہ سننا شروع کریں',
                          'تشغيل التلاوة والترجمة'
                        )} (${startAyah}–${endAyah})`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleSurah(surahMeta.number)}
                  className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold px-4 py-2.5 rounded-2xl border transition ${
                    isSurahMemorized
                      ? 'bg-emerald-500 text-white border-emerald-300'
                      : 'bg-white/15 text-emerald-100 border-white/25 hover:bg-white/25'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 text-amber-300" />
                  <span>
                    {isSurahMemorized
                      ? tr(lang, 'Surah Memorized', 'یہ سورۃ حفظ ہو چکی', 'تم حفظ السورة')
                      : tr(
                          lang,
                          'Mark Surah Memorized',
                          'سورۃ حفظ مکمل نشان لگائیں',
                          'تحديد السورة كمحفوظة'
                        )}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveCurrentAudioOffline}
                  disabled={offlineCaching}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold px-4 py-2.5 rounded-2xl bg-amber-400/20 hover:bg-amber-400/30 text-amber-200 border border-amber-300/40 transition"
                >
                  {offlineCaching ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4 text-amber-300" />
                  )}
                  <span>
                    {offlineCaching
                      ? tr(lang, 'Saving Offline Audio...', 'آف لائن آڈیو محفوظ ہو رہی ہے...', 'جاري الحفظ...')
                      : tr(
                          lang,
                          'Save Audio for Offline',
                          'آف لائن سننے کے لیے آڈیو محفوظ کریں',
                          'حفظ الصوت للاستماع بدون إنترنت'
                        )}
                  </span>
                </button>
              </div>
              {offlineCachedMsg && (
                <div className="w-full text-xs font-extrabold text-amber-200 bg-black/25 px-3.5 py-2 rounded-xl border border-amber-300/30">
                  {offlineCachedMsg}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 text-xs">
                {viewFormat === 'AYAH_CARDS' && (
                  <button
                    type="button"
                    onClick={() => setShowWordByWord(!showWordByWord)}
                    className={`px-3.5 py-2 rounded-xl font-extrabold border ${
                      showWordByWord
                        ? 'bg-emerald-700 text-amber-300 border-emerald-500'
                        : 'bg-white/10 text-white border-white/20'
                    }`}
                  >
                    {tr(lang, 'Word-by-Word:', 'لفظ بہ لفظ ترجمہ:', 'معاني الكلمات:')}{' '}
                    {showWordByWord ? tr(lang, 'ON', 'آن', 'مفعل') : tr(lang, 'OFF', 'بند', 'متوقف')}
                  </button>
                )}

                <div className="inline-flex rounded-xl bg-emerald-950/70 p-1 border border-white/15">
                  <button
                    type="button"
                    onClick={() => setScriptType('uthmani')}
                    className={`px-3 py-1.5 rounded-lg font-extrabold ${
                      scriptType === 'uthmani' ? 'bg-emerald-600 text-white' : 'text-emerald-200'
                    }`}
                  >
                    {tr(lang, 'Uthmani', 'عثمانی رسم الخط', 'الرسم العثماني')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setScriptType('indopak')}
                    className={`px-3 py-1.5 rounded-lg font-extrabold ${
                      scriptType === 'indopak' ? 'bg-emerald-600 text-white' : 'text-emerald-200'
                    }`}
                  >
                    {tr(lang, 'Indo-Pak', 'پاک و ہند رسم الخط', 'الرسم الهندي')}
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {subTab === 'reader' ? (
        viewFormat === 'MUSHAF_PAGE' ? (
          /* =================================================================
             AUTHENTIC GOLDEN-BORDERED MUSHAF BOOK PAGE FORMAT (PAGES 1 - 604)
             ================================================================= */
          <div className="space-y-5">
            {mushafPageLoading ? (
              <div className="apple-glass rounded-[32px] p-12 text-center flex flex-col items-center gap-3">
                <Loader2 className="w-9 h-9 text-emerald-700 animate-spin" />
                <p className="text-sm font-extrabold text-slate-600">
                  {tr(
                    lang,
                    `Opening Holy Quran Mushaf Page #${mushafPageNum}...`,
                    `قرآنِ پاک مصحف شریف کا صفحہ نمبر ${mushafPageNum} کھل رہا ہے...`,
                    `جاري فتح صفحة المصحف رقم ${mushafPageNum}...`
                  )}
                </p>
              </div>
            ) : (
              <div
                className={
                  isFullscreenMushaf
                    ? 'fixed inset-0 z-50 bg-[#faf6e9] overflow-y-auto p-1.5 sm:p-4 flex flex-col justify-between'
                    : 'w-full rounded-2xl sm:rounded-3xl p-1 sm:p-2 bg-gradient-to-b from-[#d4af37] via-[#064e3b] to-[#d4af37] shadow-2xl'
                }
              >
                <div
                  className={
                    isFullscreenMushaf
                      ? 'w-full min-h-full rounded-2xl bg-[#fffdf6] border-2 border-[#d4af37] p-2.5 sm:p-5 space-y-3'
                      : 'w-full rounded-xl sm:rounded-2xl bg-[#fffdf6] border-2 border-[#d4af37] p-2 sm:p-4 shadow-inner space-y-3'
                  }
                >
                  {/* Top Ornate Mushaf Header Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#d4af37]/60 pb-2.5">
                    <div className="flex items-center gap-1.5">
                      <div className="px-3 py-1 rounded-full bg-emerald-900 text-amber-300 text-xs font-extrabold border border-amber-400">
                        {tr(lang, 'Para', 'سپارہ', 'الجزء')}{' '}
                        {mushafPageVerses[0]?.juzNumber || 1}
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsFullscreenMushaf((f) => !f)}
                        className="px-3 py-1 rounded-full apple-btn-gold text-slate-950 text-xs font-extrabold flex items-center gap-1 shadow-sm"
                      >
                        {isFullscreenMushaf ? (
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
                              {tr(lang, 'Full Screen Page', 'مکمل فل اسکرین صفحہ', 'ملء الشاشة')}
                            </span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="text-center">
                      <div className="font-arabic text-2xl sm:text-3xl font-bold text-emerald-950">
                        {mushafPageVerses[0]?.surahNameAr || surahMeta.arabic}
                      </div>
                      <div className="text-[11px] font-extrabold text-amber-800">
                        {tr(
                          lang,
                          `Mushaf Page ${mushafPageNum} of 604 • Click any Ayah to Listen Qari & Urdu Translation`,
                          `مصحف شریف صفحہ نمبر ${mushafPageNum} (کل 604 صفحات) • کسی بھی آیت پر کلک کر کے تلاوت اور اردو ترجمہ سنیں`,
                          `صفحة المصحف ${mushafPageNum} من ٦٠٤ • اضغط على أي آية للاستماع`
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={mushafPageNum <= 1}
                        onClick={() => setMushafPageNum((p) => Math.max(1, p - 1))}
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-950 text-xs font-extrabold flex items-center gap-1 disabled:opacity-40"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>{tr(lang, 'Prev', 'پچھلا صفحہ', 'السابق')}</span>
                      </button>
                      <button
                        type="button"
                        disabled={mushafPageNum >= 604}
                        onClick={() => setMushafPageNum((p) => Math.min(604, p + 1))}
                        className="px-2.5 py-1.5 rounded-xl apple-btn-emerald text-white text-xs font-extrabold flex items-center gap-1 disabled:opacity-40"
                      >
                        <span>{tr(lang, 'Next', 'اگلا صفحہ', 'التالي')}</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Continuous Edge-to-Edge Full Width Mushaf Page Text (Zero Wasted Side Space!) */}
                  <div
                    dir="rtl"
                    className="w-full bg-[#faf6e9] rounded-xl sm:rounded-2xl px-2.5 py-3 sm:px-5 sm:py-5 border border-[#d4af37]/60 text-justify leading-[2.65] shadow-sm"
                  >
                    {mushafPageVerses.map((v, idx) => {
                      const isPlayingThis = playingAyah === v.globalAyah;
                      const isSelectedThis = selectedMushafVerse?.globalAyah === v.globalAyah;
                      const showSurahBanner =
                        idx === 0 ||
                        v.surahNumber !== mushafPageVerses[idx - 1]?.surahNumber;

                      return (
                        <React.Fragment key={v.globalAyah}>
                          {showSurahBanner && (
                            <div className="my-4 py-2.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-950 via-emerald-800 to-emerald-950 text-amber-300 border-2 border-amber-400 text-center shadow-md">
                              <div className="font-arabic text-2xl sm:text-3xl font-bold">
                                {v.surahNameAr} ({v.surahNameEn})
                              </div>
                            </div>
                          )}
                          <span
                            ref={(el) => (ayahRefs.current[v.globalAyah] = el)}
                            onClick={() => playAyah(v)}
                            title={tr(
                              lang,
                              'Click to play Qari recitation & Urdu translation',
                              'اس آیت کی تلاوت اور اردو ترجمہ سننے کے لیے کلک کریں',
                              'اضغط للاستماع لتلاوة الآية وترجمتها'
                            )}
                            className={`font-arabic text-2xl sm:text-4xl cursor-pointer rounded-2xl px-1.5 py-0.5 transition inline ${
                              isPlayingThis
                                ? 'bg-amber-300/80 text-emerald-950 ring-2 ring-amber-500'
                                : isSelectedThis
                                ? 'bg-emerald-100/90 text-emerald-950'
                                : 'text-slate-900 hover:bg-amber-100/70'
                            }`}
                          >
                            {v.arabic}{' '}
                            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-amber-100 border-2 border-[#d4af37] text-emerald-950 text-xs sm:text-sm font-extrabold mx-1.5 align-middle">
                              {v.numberInSurah}
                            </span>{' '}
                          </span>
                        </React.Fragment>
                      );
                    })}
                  </div>

                  {/* Selected / Playing Ayah Translation & Audio Bar below the Mushaf Page */}
                  {selectedMushafVerse && (
                    <div className="rounded-3xl bg-emerald-950 text-white p-5 border-2 border-amber-400/70 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold">
                          {selectedMushafVerse.surahNameAr} •{' '}
                          {tr(lang, 'Ayah', 'آیت نمبر', 'آية')} #{selectedMushafVerse.numberInSurah}
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => playAyah(selectedMushafVerse, 'ARABIC')}
                            className="px-3.5 py-1.5 rounded-xl apple-btn-gold text-slate-950 text-xs font-extrabold flex items-center gap-1.5"
                          >
                            {playingAyah === selectedMushafVerse.globalAyah &&
                            playingPhase === 'ARABIC' ? (
                              <Pause className="w-3.5 h-3.5" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5" />
                            )}
                            <span>
                              {tr(lang, 'Listen Qari Recitation', 'قاری تلاوت سنیں', 'سماع التلاوة')}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => playAyah(selectedMushafVerse, 'URDU')}
                            className="px-3.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-amber-300 border border-amber-300/40 text-xs font-extrabold flex items-center gap-1.5"
                          >
                            {playingAyah === selectedMushafVerse.globalAyah &&
                            playingPhase === 'URDU' ? (
                              <Pause className="w-3.5 h-3.5" />
                            ) : (
                              <Headphones className="w-3.5 h-3.5" />
                            )}
                            <span>
                              {tr(
                                lang,
                                'Listen Urdu Translation',
                                'اردو ترجمہ آڈیو سنیں',
                                'سماع الترجمة الأردية'
                              )}
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleBookmark(selectedMushafVerse)}
                            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-extrabold flex items-center gap-1"
                          >
                            <Bookmark className="w-3.5 h-3.5 text-amber-300" />
                            <span>{tr(lang, 'Bookmark', 'بُک مارک', 'حفظ العلامة')}</span>
                          </button>
                        </div>
                      </div>

                      {selectedMushafVerse.urdu && (
                        <p
                          dir="rtl"
                          className="font-urdu text-base sm:text-lg text-amber-100 leading-[2.35] text-right"
                        >
                          {selectedMushafVerse.urdu}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Bottom Mushaf Page Footer */}
                  <div className="flex items-center justify-between text-xs font-extrabold text-emerald-950 pt-2 border-t border-[#d4af37]/50">
                    <span>
                      {tr(lang, 'Page', 'مصحف صفحہ نمبر', 'صفحة')} {mushafPageNum} / 604
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={mushafPageNum <= 1}
                        onClick={() => setMushafPageNum((p) => Math.max(1, p - 1))}
                        className="px-4 py-2 rounded-xl bg-emerald-100 text-emerald-950 font-extrabold disabled:opacity-40"
                      >
                        {tr(lang, 'Previous Page', 'پچھلا صفحہ', 'الصفحة السابقة')}
                      </button>
                      <button
                        type="button"
                        disabled={mushafPageNum >= 604}
                        onClick={() => setMushafPageNum((p) => Math.min(604, p + 1))}
                        className="px-4 py-2 rounded-xl apple-btn-emerald text-white font-extrabold disabled:opacity-40"
                      >
                        {tr(lang, 'Next Page', 'اگلا صفحہ', 'الصفحة التالية')}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : loading ? (
          <div className="apple-glass rounded-[32px] p-12 text-center flex flex-col items-center gap-3">
            <Loader2 className="w-9 h-9 text-emerald-700 animate-spin" />
            <p className="text-sm font-extrabold text-slate-600">
              {tr(
                lang,
                'Loading Holy Quran Verses, Urdu Translation & Audio...',
                'قرآن پاک کی آیات، اردو ترجمہ اور آڈیو لوڈ ہو رہی ہے...',
                'جاري تحميل آيات القرآن الكريم والتلاوة والترجمة...'
              )}
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {activeList.map((v) => {
              const isActive = playingAyah === v.numberInSurah;
              const bookmarked = isBookmarked(v.numberInSurah);
              const words = wordMap[v.numberInSurah] || [];

              return (
                <div
                  key={v.numberInSurah}
                  ref={(el) => (ayahRefs.current[v.numberInSurah] = el)}
                  className={`apple-glass rounded-[32px] p-5 sm:p-7 transition ${
                    isActive ? 'ring-4 ring-amber-400/60 border-amber-500' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-200/80">
                    <div className="flex items-center gap-2">
                      <span className="px-3.5 py-1 rounded-xl bg-emerald-800 text-amber-300 font-extrabold text-xs sm:text-sm">
                        {surahMeta.arabic} — {selectedSurah}:{v.numberInSurah}
                      </span>
                      {isActive && (
                        <span className="text-xs font-extrabold bg-amber-100 text-amber-900 px-3 py-1 rounded-full flex items-center gap-1">
                          <Repeat className="w-3.5 h-3.5" />{' '}
                          {playingPhase === 'URDU'
                            ? tr(lang, 'Urdu Audio', 'اردو ترجمہ آڈیو', 'ترجمة صوتية')
                            : tr(lang, 'Qari Recitation', 'قاری تلاوت', 'تلاوة')}{' '}
                          ({currentRepeat}/{repeatTarget})
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleBookmark(v)}
                        className={`p-2.5 rounded-xl border transition ${
                          bookmarked
                            ? 'bg-amber-100 text-amber-700 border-amber-300'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {bookmarked ? (
                          <BookmarkCheck className="w-4 h-4" />
                        ) : (
                          <Bookmark className="w-4 h-4" />
                        )}
                      </button>

                      {/* Button 1: Play Arabic Qari Recitation */}
                      <button
                        type="button"
                        onClick={() => playAyah(v, 'ARABIC')}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
                          isActive && playingPhase === 'ARABIC'
                            ? 'apple-btn-gold'
                            : 'apple-btn-emerald'
                        }`}
                      >
                        {isActive && playingPhase === 'ARABIC' ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Volume2 className="w-4 h-4" />
                        )}
                        <span>
                          {isActive && playingPhase === 'ARABIC'
                            ? tr(lang, 'Pause', 'روکیں', 'إيقاف')
                            : tr(lang, 'Listen Recitation', 'تلاوت سنیں', 'سماع التلاوة')}
                        </span>
                      </button>

                      {/* Button 2: Dedicated Listen Urdu Translation Audio Button */}
                      <button
                        type="button"
                        onClick={() => playAyah(v, 'URDU')}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition ${
                          isActive && playingPhase === 'URDU'
                            ? 'apple-btn-gold border-amber-400'
                            : 'bg-amber-50 hover:bg-amber-100 text-amber-950 border-amber-300'
                        }`}
                      >
                        {isActive && playingPhase === 'URDU' ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Headphones className="w-4 h-4 text-amber-700" />
                        )}
                        <span>
                          {isActive && playingPhase === 'URDU'
                            ? tr(lang, 'Pause Urdu', 'روکیں', 'إيقاف')
                            : tr(lang, 'Listen Urdu Translation', 'اردو ترجمہ سنیں', 'سماع الترجمة الأردية')}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Arabic Text */}
                  <div
                    dir="rtl"
                    className="bg-emerald-50/70 p-5 rounded-3xl border border-emerald-200/80 mb-4"
                  >
                    <p
                      className={`${
                        scriptType === 'uthmani'
                          ? 'font-arabic text-2xl sm:text-4xl'
                          : 'font-arabic text-3xl sm:text-4xl'
                      } text-slate-900 leading-[2.4] text-right`}
                    >
                      {v.arabic}{' '}
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full border-2 border-amber-500 text-amber-800 text-sm mx-1">
                        {v.numberInSurah}
                      </span>
                    </p>
                  </div>

                  {/* Word-by-Word Interactive Breakdown */}
                  {showWordByWord && words.length > 0 && (
                    <div
                      dir="rtl"
                      className="flex flex-wrap gap-2 mb-4 pb-3 border-b border-slate-200/70"
                    >
                      {words.map((w) => (
                        <div
                          key={w.id}
                          className="bg-white border border-slate-200 rounded-2xl px-3 py-2 text-center shadow-sm"
                        >
                          <div className="font-arabic text-xl text-emerald-950">
                            {w.text_uthmani}
                          </div>
                          <div dir="ltr" className="text-[11px] font-bold text-slate-500 mt-0.5">
                            {w.translation?.text}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Urdu + English Translations */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {v.urdu && (
                      <p
                        dir="rtl"
                        className="font-urdu text-base sm:text-lg text-emerald-950 leading-[2.4] text-right border-r-4 border-emerald-600 pr-3"
                      >
                        {v.urdu}
                      </p>
                    )}
                    {v.english && (
                      <p dir="ltr" className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {v.english}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        /* SELF-LEARNER TRACKER & BOOKMARKS */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 apple-glass rounded-[32px] p-6 space-y-4">
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
              {tr(
                lang,
                'My Memorized 30-Para Grid',
                'میرے حفظ شدہ 30 سپاروں کا ریکارڈ',
                'سجل حفظ الأجزاء الثلاثين'
              )}{' '}
              ({learnerProg.memorizedParas?.length || 0}/30)
            </h3>
            <Juz30Grid
              lang={lang}
              completedParas={learnerProg.memorizedParas || []}
              interactive
              onTogglePara={handleTogglePara}
            />
          </div>

          <div className="lg:col-span-5 apple-glass rounded-[32px] p-6 space-y-4">
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <BookmarkCheck className="w-5 h-5 text-amber-600" />
              <span>
                {tr(lang, 'Saved Ayah Bookmarks', 'محفوظ کردہ آیات (بُک مارکس)', 'الآيات المحفوظة')}
              </span>
            </h3>
            {learnerProg.bookmarks?.length === 0 ? (
              <p className="text-xs sm:text-sm text-slate-500">
                {tr(
                  lang,
                  'No bookmarks yet. Click the bookmark icon on any Ayah.',
                  'ابھی کوئی آیت بُک مارک نہیں کی گئی۔ کسی بھی آیت پر بُک مارک بٹن دبائیں۔',
                  'لا توجد علامات مرجعية حتى الآن.'
                )}
              </p>
            ) : (
              <div className="space-y-2.5 max-h-96 overflow-y-auto">
                {learnerProg.bookmarks.map((bm) => (
                  <div
                    key={bm._id}
                    onClick={() => {
                      setSelectedSurah(bm.surah);
                      setStartAyah(bm.ayah);
                      setEndAyah(bm.ayah + 5);
                      setSubTab('reader');
                    }}
                    className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-emerald-500 cursor-pointer space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs font-extrabold text-emerald-800">
                      <span>
                        {bm.surahName} ({bm.surah}:{bm.ayah})
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span>{tr(lang, 'Open', 'کھولیں', 'فتح')}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                    <p dir="rtl" className="font-arabic text-xl text-slate-900">
                      {bm.textArabic}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
