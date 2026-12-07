import React from 'react';

export default function ProgressRing({
  percentage = 0,
  size = 120,
  strokeWidth = 10,
  label = '',
  sublabel = '',
  darkBg = false,
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, percentage)) / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={darkBg ? 'rgba(255,255,255,0.16)' : '#e2e8f0'}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={darkBg ? '#fbbf24' : '#059669'}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className={`text-xl sm:text-2xl font-extrabold ${darkBg ? 'text-amber-300' : 'text-emerald-900'}`}>
          {label || `${percentage}%`}
        </span>
        {sublabel && (
          <span className={`text-[10px] font-semibold uppercase tracking-wider ${darkBg ? 'text-emerald-100' : 'text-slate-500'}`}>
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
