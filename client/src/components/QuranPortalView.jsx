import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen,
  Play,
  Pause,
  Repeat,
  Volume2,
  Columns,
  Rows,
  Sparkles,
  Loader2,
  SkipForward,
} from 'lucide-react';
import { SURAHS, QARI_OPTIONS, FALLBACK_SURAH_VERSES } from '../data/quranMetadata';

export default function QuranPortalView({ lang, t, initialPracticeTarget }) {
  const isRtl = lang !== 'en';
  const [selectedSurah, setSelectedSurah] = useState(
    initialPracticeTarget?.surahNumber || 23
  );
  const [startAyah, setStartAyah] = useState(initialPracticeTarget?.startAyah || 1);
  const [endAyah, setEndAyah] = useState(initialPracticeTarget?.endAyah || 15);
  const [selectedQari, setSelectedQari] = useState('ar.alafasy');
  const [layoutMode, setLayoutMode] = useState('sideBySide'); // 'sideBySide' | 'stacked'
  const [repeatTarget, setRepeatTarget] = useState(3); // 1x, 3x, 5x loop for Hifz practice
  const [currentRepeatCount, setCurrentRepeatCount] = useState(1);

  const [verses, setVerses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [apiSource, setApiSource] = useState('AlQuran.cloud Live API');
  const [playingAyah, setPlayingAyah] = useState(null);
  const audioRef = useRef(null);

  useEffect(() => {
    if (initialPracticeTarget?.surahNumber) {
      setSelectedSurah(initialPracticeTarget.surahNumber);
      setStartAyah(initialPracticeTarget.startAyah || 1);
      setEndAyah(initialPracticeTarget.endAyah || 15);
    }
  }, [initialPracticeTarget]);

  const surahMeta = SURAHS.find((s) => s.number === Number(selectedSurah)) || SURAHS[0];

  useEffect(() => {
    let cancelled = false;
    async function fetchSurahFromAlQuranCloud() {
      setLoading(true);
      try {
        const res = await fetch(
          `https://api.alquran.cloud/v1/surah/${selectedSurah}/editions/quran-uthmani,ur.jalandhry,en.sahih,${selectedQari}`
        );
        if (!res.ok) throw new Error('API status error');
        const json = await res.json();
        if (cancelled) return;

        const [arabicEd, urduEd, englishEd, audioEd] = json.data;
        const combined = arabicEd.ayahs.map((ayah, idx) => ({
          numberInSurah: ayah.numberInSurah,
          globalAyah: ayah.number,
          arabic: ayah.text,
          urdu: urduEd?.ayahs?.[idx]?.text || '',
          english: englishEd?.ayahs?.[idx]?.text || '',
          audioUrl:
            audioEd?.ayahs?.[idx]?.audio ||
            `https://cdn.islamic.network/quran/audio/128/${selectedQari}/${ayah.number}.mp3`,
        }));
        setVerses(combined);
        setApiSource('AlQuran.cloud Live API (Uthmani + Urdu + Qari Audio)');
      } catch (err) {
        if (cancelled) return;
        const fallback = FALLBACK_SURAH_VERSES[selectedSurah] || FALLBACK_SURAH_VERSES[1];
        setVerses(
          fallback.map((v) => ({
            ...v,
            audioUrl: `https://cdn.islamic.network/quran/audio/128/${selectedQari}/${v.globalAyah}.mp3`,
          }))
        );
        setApiSource('Local Uthmani Cache + Islamic Network Audio CDN');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchSurahFromAlQuranCloud();
    return () => {
      cancelled = true;
    };
  }, [selectedSurah, selectedQari]);

  const filteredVerses = verses.filter(
    (v) => v.numberInSurah >= startAyah && v.numberInSurah <= endAyah
  );
  const displayVerses = filteredVerses.length > 0 ? filteredVerses : verses.slice(0, 15);

  const playVerseAudio = (verse) => {
    if (playingAyah === verse.numberInSurah) {
      audioRef.current?.pause();
      setPlayingAyah(null);
      return;
    }
    setPlayingAyah(verse.numberInSurah);
    setCurrentRepeatCount(1);
    if (audioRef.current) {
      audioRef.current.src = verse.audioUrl;
      audioRef.current.play().catch(() => {});
    }
  };

  const handleAudioEnded = () => {
    const activeVerse = displayVerses.find((v) => v.numberInSurah === playingAyah);
    if (!activeVerse) {
      setPlayingAyah(null);
      return;
    }
    if (currentRepeatCount < repeatTarget) {
      setCurrentRepeatCount((c) => c + 1);
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    } else {
      // Advance to next Ayah in Sabq range
      const currentIdx = displayVerses.findIndex((v) => v.numberInSurah === playingAyah);
      const nextVerse = displayVerses[currentIdx + 1];
      if (nextVerse) {
        setPlayingAyah(nextVerse.numberInSurah);
        setCurrentRepeatCount(1);
        audioRef.current.src = nextVerse.audioUrl;
        audioRef.current.play().catch(() => {});
      } else {
        setPlayingAyah(null);
      }
    }
  };

  return (
    <div className="space-y-6">
      <audio ref={audioRef} onEnded={handleAudioEnded} className="hidden" />

      {/* Top Interactive Controls Bar */}
      <div className="islamic-pattern rounded-3xl p-5 sm:p-6 text-white shadow-lg space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-amber-400/20 text-amber-300 px-3 py-1 rounded-full border border-amber-300/30">
              <Sparkles className="w-3.5 h-3.5" /> {apiSource}
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold mt-2">
              {isRtl
                ? 'المصحف المرتل — ڈیجیٹل قرآن و مشقِ تلاوت پورٹل'
                : 'Interactive Quran & Hifz Audio Practice Portal'}
            </h2>
          </div>

          <div className="text-end">
            <div className="font-arabic text-3xl sm:text-4xl text-amber-300">
              سُورَةُ {surahMeta.arabic}
            </div>
            <div className="text-xs text-emerald-100 mt-0.5">
              Surah #{surahMeta.number} • {surahMeta.type} • {surahMeta.ayahs} Ayahs • Juz{' '}
              {surahMeta.juz}
            </div>
          </div>
        </div>

        {/* Filters: Surah, Start/End Ayah (Sabq Range), Qari Selector, Hifz Repeat Mode */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/15">
          <div className="lg:col-span-2">
            <label className="block text-[11px] uppercase tracking-wider text-emerald-200 font-bold mb-1">
              {t.hifz.selectSurah}
            </label>
            <select
              value={selectedSurah}
              onChange={(e) => {
                const num = Number(e.target.value);
                setSelectedSurah(num);
                setStartAyah(1);
                const meta = SURAHS.find((s) => s.number === num);
                setEndAyah(Math.min(15, meta?.ayahs || 7));
              }}
              className="w-full rounded-xl bg-emerald-950/80 border border-emerald-600/60 text-white px-3 py-2 text-xs font-semibold"
            >
              {SURAHS.map((s) => (
                <option key={s.number} value={s.number}>
                  {s.number}. {s.name} ({s.arabic}) — {s.ayahs} Ayahs
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider text-emerald-200 font-bold mb-1">
              {t.hifz.startAyah} – {t.hifz.endAyah}
            </label>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={1}
                max={surahMeta.ayahs}
                value={startAyah}
                onChange={(e) => setStartAyah(Number(e.target.value))}
                className="w-full rounded-xl bg-emerald-950/80 border border-emerald-600/60 text-white px-2.5 py-2 text-xs font-bold text-center"
              />
              <span>–</span>
              <input
                type="number"
                min={startAyah}
                max={surahMeta.ayahs}
                value={endAyah}
                onChange={(e) => setEndAyah(Number(e.target.value))}
                className="w-full rounded-xl bg-emerald-950/80 border border-emerald-600/60 text-white px-2.5 py-2 text-xs font-bold text-center"
              />
            </div>
          </div>

          <div className="lg:col-span-2">
            <label className="block text-[11px] uppercase tracking-wider text-emerald-200 font-bold mb-1">
              Qari Audio Reciter (تلاوت قاری)
            </label>
            <select
              value={selectedQari}
              onChange={(e) => setSelectedQari(e.target.value)}
              className="w-full rounded-xl bg-emerald-950/80 border border-emerald-600/60 text-white px-3 py-2 text-xs font-semibold"
            >
              {QARI_OPTIONS.map((q) => (
                <option key={q.id} value={q.id}>
                  {q.name} ({q.nameUrdu})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider text-emerald-200 font-bold mb-1">
              Hifz Repeat Loop
            </label>
            <div className="flex items-center gap-1">
              {[1, 3, 5].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setRepeatTarget(cnt)}
                  className={`flex-1 py-2 rounded-xl text-xs font-extrabold border transition ${
                    repeatTarget === cnt
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-emerald-950/60 text-emerald-100 border-emerald-700'
                  }`}
                >
                  {cnt}x
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Layout Switcher & Play All Range Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => displayVerses[0] && playVerseAudio(displayVerses[0])}
              className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-md transition"
            >
              {playingAyah ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {playingAyah
                ? `Playing Ayah ${playingAyah} (Loop ${currentRepeatCount}/${repeatTarget})`
                : `Play Sabq Range (Ayah ${startAyah}–${endAyah})`}
            </button>
          </div>

          <div className="inline-flex rounded-xl bg-emerald-950/60 p-1 border border-white/15">
            <button
              type="button"
              onClick={() => setLayoutMode('sideBySide')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                layoutMode === 'sideBySide' ? 'bg-emerald-700 text-white' : 'text-emerald-200'
              }`}
            >
              <Columns className="w-3.5 h-3.5" /> Side-by-Side
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('stacked')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                layoutMode === 'stacked' ? 'bg-emerald-700 text-white' : 'text-emerald-200'
              }`}
            >
              <Rows className="w-3.5 h-3.5" /> Stacked View
            </button>
          </div>
        </div>
      </div>

      {/* Bismillah Header */}
      <div className="bg-white rounded-2xl py-4 px-6 shadow-soft islamic-card-border text-center">
        <p className="font-arabic text-2xl sm:text-3xl text-emerald-900 tracking-wide">
          بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
        </p>
      </div>

      {/* Ayahs List */}
      {loading ? (
        <div className="bg-white rounded-2xl p-12 text-center shadow-soft islamic-card-border flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-emerald-700 animate-spin" />
          <p className="text-sm font-semibold text-slate-600">
            Loading Uthmani Script, Urdu Translation & Qari Audio from AlQuran.cloud...
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {displayVerses.map((verse) => {
            const isActive = playingAyah === verse.numberInSurah;
            return (
              <div
                key={verse.numberInSurah}
                className={`bg-white rounded-2xl p-5 sm:p-6 shadow-soft transition border ${
                  isActive
                    ? 'border-2 border-amber-500 bg-amber-50/20 shadow-gold'
                    : 'islamic-card-border hover:border-emerald-300'
                }`}
              >
                {/* Top Ayah Badge & Audio Play Controls */}
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-emerald-800 text-amber-300 font-bold text-xs flex items-center justify-center shadow-sm">
                      {selectedSurah}:{verse.numberInSurah}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      Ayah {verse.numberInSurah}
                    </span>
                    {isActive && (
                      <span className="text-[11px] font-bold bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                        <Repeat className="w-3 h-3" /> Repeat {currentRepeatCount}/{repeatTarget}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => playVerseAudio(verse)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                      isActive
                        ? 'bg-amber-500 text-slate-950 shadow-sm'
                        : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
                    }`}
                  >
                    {isActive ? (
                      <>
                        <Pause className="w-3.5 h-3.5" /> Pause Recitation
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" /> Listen Ayah
                      </>
                    )}
                  </button>
                </div>

                {/* Arabic Uthmani + Urdu Nastaliq + English Translation */}
                <div
                  className={
                    layoutMode === 'sideBySide'
                      ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-start'
                      : 'space-y-4'
                  }
                >
                  {/* Arabic Text (Right/Top) */}
                  <div
                    dir="rtl"
                    className={`${
                      layoutMode === 'sideBySide' ? 'lg:col-span-6 lg:order-2' : ''
                    } bg-emerald-50/40 p-4 rounded-2xl border border-emerald-100`}
                  >
                    <p className="font-arabic text-2xl sm:text-3xl text-slate-900 leading-[2.3] text-right">
                      {verse.arabic}{' '}
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-full border border-amber-500 text-amber-700 text-sm mx-1">
                        {verse.numberInSurah}
                      </span>
                    </p>
                  </div>

                  {/* Urdu & English Translations */}
                  <div
                    className={`${
                      layoutMode === 'sideBySide' ? 'lg:col-span-6 lg:order-1' : ''
                    } space-y-3`}
                  >
                    {verse.urdu && (
                      <p
                        dir="rtl"
                        className="font-urdu text-base sm:text-lg text-emerald-950 leading-[2.35] text-right border-r-4 border-emerald-600 pr-3"
                      >
                        {verse.urdu}
                      </p>
                    )}
                    {verse.english && (
                      <p
                        dir="ltr"
                        className="text-xs sm:text-sm text-slate-600 leading-relaxed text-left"
                      >
                        {verse.english}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
