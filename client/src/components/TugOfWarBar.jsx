import React from 'react';
import { ShieldCheck, Flame } from 'lucide-react';

export default function TugOfWarBar({ tugOfWar }) {
  const goodUsd = Number(tugOfWar?.goodUsd || 0);
  const evilUsd = Number(tugOfWar?.evilUsd || 0);
  const total = goodUsd + evilUsd;

  const goodPct = total > 0 ? Math.max(8, Math.min(92, (goodUsd / total) * 100)) : 50;
  const evilPct = 100 - goodPct;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-md">
      <div className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-wider sm:text-sm">
        <div className="flex items-center gap-1.5 text-emerald-300">
          <ShieldCheck className="h-4 w-4" />
          <span>Team Good</span>
          <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-emerald-200">
            ${goodUsd.toFixed(0)}
          </span>
        </div>

        <span className="hidden text-[11px] font-semibold text-slate-400 sm:inline">
          LIVE TUG-OF-WAR
        </span>

        <div className="flex items-center gap-1.5 text-rose-300">
          <span className="rounded-md bg-rose-500/15 px-2 py-0.5 font-mono text-rose-200">
            ${evilUsd.toFixed(0)}
          </span>
          <span>Team Evil</span>
          <Flame className="h-4 w-4" />
        </div>
      </div>

      {/* Animated Split Bar */}
      <div className="relative flex h-4 w-full overflow-hidden rounded-full border border-white/10 bg-slate-900/90">
        <div
          className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 transition-all duration-700"
          style={{ width: `${goodPct}%` }}
        />
        <div
          className="h-full bg-gradient-to-r from-orange-500 via-rose-500 to-red-600 transition-all duration-700"
          style={{ width: `${evilPct}%` }}
        />
        {/* Glowing clash spark divider */}
        <div
          className="pointer-events-none absolute top-0 h-full w-1.5 -translate-x-1/2 bg-white shadow-[0_0_16px_4px_rgba(255,255,255,0.85)] transition-all duration-700"
          style={{ left: `${goodPct}%` }}
        />
      </div>

      <div className="mt-1.5 flex justify-between font-mono text-[11px] text-slate-400">
        <span>{total > 0 ? `${Math.round((goodUsd / total) * 100)}%` : '50%'}</span>
        <span className="text-slate-500">Total War Pool: ${total.toFixed(0)}</span>
        <span>{total > 0 ? `${Math.round((evilUsd / total) * 100)}%` : '50%'}</span>
      </div>
    </div>
  );
}
