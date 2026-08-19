import React from 'react';

export default function RiskGauge({ score = 0, level = 'LOW' }) {
  // Score is between 0 and 100
  const normalizedScore = Math.max(0, Math.min(100, score));

  // Determine styling based on risk level
  const getConfig = () => {
    switch (level?.toUpperCase()) {
      case 'CRITICAL':
        return {
          strokeColor: '#f43f5e',
          textColor: 'text-rose-400',
          bgBadge: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
          glowShadow: 'shadow-[0_0_25px_rgba(244,63,94,0.35)]',
          label: 'CRITICAL RISK',
        };
      case 'HIGH':
        return {
          strokeColor: '#f97316',
          textColor: 'text-orange-400',
          bgBadge: 'bg-orange-500/10 border-orange-500/30 text-orange-400',
          glowShadow: 'shadow-[0_0_25px_rgba(249,115,22,0.35)]',
          label: 'HIGH RISK',
        };
      case 'MEDIUM':
        return {
          strokeColor: '#fbbf24',
          textColor: 'text-amber-400',
          bgBadge: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
          glowShadow: 'shadow-[0_0_25px_rgba(251,191,36,0.35)]',
          label: 'MEDIUM RISK',
        };
      case 'LOW':
      default:
        return {
          strokeColor: '#10b981',
          textColor: 'text-emerald-400',
          bgBadge: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
          glowShadow: 'shadow-[0_0_25px_rgba(16,185,129,0.35)]',
          label: 'LOW RISK',
        };
    }
  };

  const config = getConfig();

  // SVG Arch Gauge calculations
  // Radius 70, Circumference = 2 * PI * r = ~439.8
  // For a 240-degree arc: Arc Length = 439.8 * (240 / 360) = ~293.2
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const arcLength = circumference * (240 / 360);
  const strokeDashoffset = arcLength - (arcLength * normalizedScore) / 100;

  return (
    <div className={`flex flex-col items-center justify-center p-5 rounded-2xl bg-cyber-surface/90 border border-cyber-border ${config.glowShadow} transition-all duration-500`}>
      <div className="relative w-44 h-36 flex items-center justify-center">
        <svg className="w-full h-full -rotate-210 transform" viewBox="0 0 160 160">
          {/* Background Track Arc */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="transparent"
            stroke="rgba(30, 45, 77, 0.6)"
            strokeWidth="12"
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeLinecap="round"
          />

          {/* Value Progress Arc */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="transparent"
            stroke={config.strokeColor}
            strokeWidth="12"
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        {/* Center Score Readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
          <span className={`text-4xl font-extrabold font-mono tracking-tight ${config.textColor}`}>
            {normalizedScore}
          </span>
          <span className="text-[10px] uppercase font-mono tracking-widest text-slate-400">
            Out of 100
          </span>
        </div>
      </div>

      {/* Risk Badge */}
      <div className={`mt-1 px-3 py-1 rounded-full border text-xs font-mono font-bold tracking-wider uppercase flex items-center gap-1.5 ${config.bgBadge}`}>
        <span
          className="w-2 h-2 rounded-full animate-pulse"
          style={{ backgroundColor: config.strokeColor }}
        />
        {config.label}
      </div>
    </div>
  );
}
