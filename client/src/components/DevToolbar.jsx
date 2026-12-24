import React from 'react';
import { Wrench, Skull, Sparkles, RotateCcw, Clock } from 'lucide-react';

export default function DevToolbar({
  status,
  onSetTimer,
  onKill,
  onNextSeason,
  onResetFeed,
}) {
  return (
    <div className="border-b border-amber-400/25 bg-amber-950/35 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs">
        <div className="flex items-center gap-2 font-bold text-amber-200">
          <Wrench className="h-3.5 w-3.5" />
          <span>Dev Test Mode</span>
          <span className="hidden text-[11px] font-normal text-amber-200/70 sm:inline">
            (Test moods, Shield block, Cemetery &amp; Season 2 instantly)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {status === 'alive' && (
            <>
              <button
                type="button"
                onClick={() => onSetTimer(2700)}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-2 py-1 font-mono text-[11px] text-emerald-200 hover:bg-emerald-500/25"
              >
                <Clock className="h-3 w-3" /> 45m
              </button>
              <button
                type="button"
                onClick={() => onSetTimer(900)}
                className="inline-flex items-center gap-1 rounded-lg border border-amber-400/30 bg-amber-500/15 px-2 py-1 font-mono text-[11px] text-amber-200 hover:bg-amber-500/25"
              >
                <Clock className="h-3 w-3" /> 15m
              </button>
              <button
                type="button"
                onClick={() => onSetTimer(120)}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-400/30 bg-rose-500/15 px-2 py-1 font-mono text-[11px] text-rose-200 hover:bg-rose-500/25"
              >
                <Clock className="h-3 w-3" /> 2m
              </button>
              <button
                type="button"
                onClick={() => onSetTimer(10)}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-500/50 bg-rose-600/25 px-2 py-1 font-mono text-[11px] text-rose-100 hover:bg-rose-600/40"
              >
                10s
              </button>
              <button
                type="button"
                onClick={onResetFeed}
                className="inline-flex items-center gap-1 rounded-lg border border-sky-400/30 bg-sky-500/15 px-2 py-1 text-[11px] text-sky-200 hover:bg-sky-500/25"
              >
                <RotateCcw className="h-3 w-3" /> Reset Feed
              </button>
              <button
                type="button"
                onClick={onKill}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-500/45 bg-rose-500/25 px-2 py-1 text-[11px] font-semibold text-rose-100 hover:bg-rose-500/40"
              >
                <Skull className="h-3 w-3" /> Instant Kill
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onNextSeason}
            className="inline-flex items-center gap-1 rounded-lg border border-fuchsia-400/40 bg-fuchsia-500/20 px-2 py-1 text-[11px] font-semibold text-fuchsia-100 hover:bg-fuchsia-500/35"
          >
            <Sparkles className="h-3 w-3" /> Next Season
          </button>
        </div>
      </div>
    </div>
  );
}
