import React from 'react';
import { Shield, Skull, HeartPulse, AlertTriangle } from 'lucide-react';
import { formatMMSS } from '../lib/constants';

export default function CountdownTimer({
  remainingSeconds,
  maxLifeSeconds = 7200,
  shield,
  poisoned,
  poisonRemainingSeconds,
  floatingDeltas = [],
}) {
  const mood =
    remainingSeconds > 1800
      ? 'healthy'
      : remainingSeconds > 600
      ? 'anxious'
      : 'critical';

  const moodConfig = {
    healthy: {
      label: 'HEALTHY',
      icon: HeartPulse,
      digitClass: 'text-emerald-300 drop-shadow-[0_0_28px_rgba(52,211,153,0.45)]',
      pillClass: 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300',
      barClass: 'from-emerald-400 via-teal-400 to-sky-400',
    },
    anxious: {
      label: 'ANXIOUS',
      icon: AlertTriangle,
      digitClass: 'text-amber-300 drop-shadow-[0_0_28px_rgba(251,191,36,0.45)]',
      pillClass: 'border-amber-400/35 bg-amber-500/15 text-amber-200',
      barClass: 'from-amber-400 via-orange-400 to-yellow-300',
    },
    critical: {
      label: 'CRITICAL!',
      icon: Skull,
      digitClass: 'text-rose-400 animate-pulse drop-shadow-[0_0_34px_rgba(244,63,94,0.7)]',
      pillClass: 'border-rose-500/50 bg-rose-500/20 text-rose-200 animate-pulse',
      barClass: 'from-rose-600 via-red-500 to-orange-500',
    },
  }[mood];

  const MoodIcon = moodConfig.icon;
  const pct = Math.max(0, Math.min(100, (remainingSeconds / maxLifeSeconds) * 100));

  return (
    <div className="relative flex flex-col items-center text-center">
      {/* Status badges row */}
      <div className="mb-2 flex flex-wrap items-center justify-center gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold tracking-wider ${moodConfig.pillClass}`}
        >
          <MoodIcon className="h-3.5 w-3.5" />
          {moodConfig.label}
        </span>

        {shield?.active && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3 py-1 text-[11px] font-bold text-cyan-200">
            <Shield className="h-3.5 w-3.5" />
            {shield.fullBlockAvailable ? 'SHIELD READY' : 'SHIELD 50% DR'} ({formatMMSS(shield.remainingSeconds)})
          </span>
        )}

        {poisoned && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-lime-400/45 bg-lime-500/20 px-3 py-1 text-[11px] font-bold text-lime-200">
            ☠️ POISONED ({poisonRemainingSeconds}s)
          </span>
        )}
      </div>

      {/* Massive Countdown */}
      <div className="relative inline-block select-none">
        <div
          className={`font-mono text-6xl font-extrabold tracking-tight tabular-nums sm:text-7xl md:text-8xl ${moodConfig.digitClass}`}
        >
          {formatMMSS(remainingSeconds)}
        </div>

        {/* Floating Delta Popups (+15:00 / -10:00 / BLOCKED!) */}
        {floatingDeltas.map((d) => (
          <div
            key={d.id}
            className={`anim-delta-pop pointer-events-none absolute left-1/2 top-0 z-20 whitespace-nowrap rounded-full border px-3 py-1 font-mono text-sm font-extrabold shadow-xl sm:text-base ${d.className}`}
          >
            {d.text}
          </div>
        ))}
      </div>

      {/* Compact Life Cap Progress Bar (00:00 -> 120:00 max) */}
      <div className="mt-3 w-full max-w-xs">
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full rounded-full bg-gradient-to-r transition-all duration-700 ${moodConfig.barClass}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400">
          <span>00:00 DOOM</span>
          <span>MAX 120:00</span>
        </div>
      </div>
    </div>
  );
}
