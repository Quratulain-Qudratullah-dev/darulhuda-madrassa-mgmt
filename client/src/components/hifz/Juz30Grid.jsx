import React from 'react';
import { Check } from 'lucide-react';
import { JUZ_NAMES } from '../../data/quranMetadata';
import { tr } from '../../utils/i18n';

export default function Juz30Grid({
  lang = 'ur',
  completedParas = [],
  currentPara = null,
  interactive = false,
  onTogglePara = null,
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1.5 text-emerald-800 font-bold">
            <span className="w-3.5 h-3.5 rounded-md bg-emerald-700 inline-block" />
            {tr(lang, 'Completed', 'مکمل شدہ سپارے', 'الأجزاء المكتملة')} ({completedParas.length})
          </span>
          {currentPara && (
            <span className="flex items-center gap-1.5 text-amber-800 font-bold">
              <span className="w-3.5 h-3.5 rounded-md bg-amber-400 inline-block" />
              {tr(lang, 'In Progress: Para', 'جاری سپارہ نمبر', 'قيد الحفظ: الجزء')} {currentPara}
            </span>
          )}
          <span className="flex items-center gap-1.5 text-slate-500 font-semibold">
            <span className="w-3.5 h-3.5 rounded-md bg-slate-200 inline-block" />
            {tr(lang, 'Remaining', 'باقی سپارے', 'متبقي')}
          </span>
        </div>
        {interactive && (
          <span className="text-xs font-extrabold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            {tr(
              lang,
              'Tap any Para to mark memorized',
              'کسی بھی سپارے پر کلک کر کے حفظ مکمل نشان زد کریں',
              'اضغط على أي جزء لتحديده كمحفوظ'
            )}
          </span>
        )}
      </div>

      <div className="grid grid-cols-5 sm:grid-cols-6 gap-2.5">
        {JUZ_NAMES.map((juz) => {
          const isDone = completedParas.includes(juz.number);
          const isCurrent = currentPara === juz.number && !isDone;
          const Tag = interactive ? 'button' : 'div';
          return (
            <Tag
              key={juz.number}
              type={interactive ? 'button' : undefined}
              onClick={interactive && onTogglePara ? () => onTogglePara(juz.number) : undefined}
              className={`p-3 rounded-2xl border text-center transition ${
                interactive ? 'cursor-pointer hover:scale-[1.04]' : ''
              } ${
                isDone
                  ? 'apple-btn-emerald text-white border-emerald-900 shadow-md'
                  : isCurrent
                  ? 'bg-amber-50 text-amber-950 border-2 border-amber-500 shadow-md'
                  : 'bg-white/90 text-slate-600 border-slate-200/80'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-bold opacity-90">
                <span>
                  {tr(lang, 'Para', 'سپارہ', 'جزء')} {juz.number}
                </span>
                {isDone && <Check className="w-3.5 h-3.5 text-amber-300" />}
              </div>
              <div className="font-arabic text-base sm:text-lg font-bold mt-0.5 truncate">
                {juz.arabic}
              </div>
              {lang === 'en' && (
                <div className="text-[10px] truncate opacity-85">{juz.name}</div>
              )}
            </Tag>
          );
        })}
      </div>
    </div>
  );
}
