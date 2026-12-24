import React, { useState } from 'react';
import { Skull, Trophy, Clock, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { formatHHMMSS, formatHumanDuration } from '../lib/constants';

export default function CemeteryView({ state, onHatchNextSeason, hatching }) {
  const [showArchive, setShowArchive] = useState(false);

  const killers = state.mostWantedKillers || [];
  const heroes = state.hallOfHeroes || [];
  const history = state.seasonHistory || [];
  const finalBlow = state.finalBlowKiller;

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10">
      {/* Dramatic Cemetery Hero Card */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-700/60 bg-gradient-to-b from-[#141422] via-[#0c0d16] to-[#07070c] p-6 text-center shadow-2xl sm:p-10">
        {/* Drifting Graveyard Mist */}
        <div className="anim-mist pointer-events-none absolute -bottom-10 inset-x-0 h-32 rounded-full bg-slate-400/10 blur-3xl" />

        {/* Fireflies */}
        {[
          { left: '12%', top: '26%', delay: '0s' },
          { left: '84%', top: '22%', delay: '1.2s' },
          { left: '22%', top: '70%', delay: '0.6s' },
          { left: '78%', top: '65%', delay: '1.8s' },
        ].map((f, i) => (
          <span
            key={i}
            className="pointer-events-none absolute h-2 w-2 rounded-full bg-emerald-200/70 blur-[1px]"
            style={{
              left: f.left,
              top: f.top,
              animation: `firefly 4.2s ease-in-out infinite`,
              animationDelay: f.delay,
            }}
          />
        ))}

        <div className="relative z-10 flex flex-col items-center">
          <span className="mb-3 rounded-full border border-rose-500/40 bg-rose-500/15 px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-rose-300">
            Memorial Cemetery • Season #{state.season}
          </span>

          {/* Minimalist SVG Gravestone */}
          <svg viewBox="0 0 220 220" className="h-52 w-52 drop-shadow-[0_18px_30px_rgba(0,0,0,0.75)] sm:h-60 sm:w-60">
            {/* Mound */}
            <ellipse cx="110" cy="196" rx="88" ry="18" fill="#1E293B" />
            <ellipse cx="110" cy="194" rx="76" ry="12" fill="#334155" />

            {/* Stone Base */}
            <rect x="44" y="172" width="132" height="20" rx="4" fill="#475569" stroke="#0F172A" strokeWidth="4" />

            {/* Headstone Body */}
            <path
              d="M 56 172 L 56 96 C 56 44, 164 44, 164 96 L 164 172 Z"
              fill="#64748B"
              stroke="#0F172A"
              strokeWidth="4.5"
            />
            {/* Inner highlight */}
            <path
              d="M 66 164 L 66 98 C 66 56, 154 56, 154 98 L 154 164 Z"
              fill="#94A3B8"
              opacity="0.32"
            />
            {/* Small Crack */}
            <path d="M 142 74 L 134 92 L 141 102" fill="none" stroke="#334155" strokeWidth="3" strokeLinecap="round" />

            {/* Engraved Text */}
            <text x="110" y="92" textAnchor="middle" fill="#0F172A" fontSize="22" fontWeight="900" fontFamily="monospace">
              R.I.P.
            </text>
            <text x="110" y="122" textAnchor="middle" fill="#F8FAFC" fontSize="20" fontWeight="800" fontFamily="sans-serif">
              {state.creature?.name?.toUpperCase()}
            </text>
            <text x="110" y="144" textAnchor="middle" fill="#1E293B" fontSize="11" fontWeight="700" fontFamily="monospace">
              SEASON #{state.season}
            </text>
            <text x="110" y="160" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="600" fontFamily="monospace">
              {formatHumanDuration(state.totalLifespanSeconds)}
            </text>

            {/* Little Flower */}
            <line x1="68" y1="194" x2="62" y2="178" stroke="#16A34A" strokeWidth="3" />
            <circle cx="62" cy="176" r="5" fill="#F43F5E" />
            <circle cx="62" cy="176" r="2" fill="#FACC15" />
          </svg>

          <p className="mt-1 max-w-md text-sm italic text-slate-400">
            &ldquo;{state.creature?.epitaph || 'Gone too soon, remembered forever.'}&rdquo;
          </p>

          {/* Final Blow Killer Spotlight */}
          {finalBlow && (
            <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-rose-500/45 bg-rose-950/55 px-5 py-3 shadow-lg shadow-rose-950/40">
              <Skull className="h-5 w-5 text-rose-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-rose-300">
                Final Blow Killer:
              </span>
              <span className="font-mono text-base font-extrabold text-white">
                {finalBlow.nickname}
              </span>
              <span className="rounded-md bg-rose-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase text-rose-200">
                {finalBlow.cause === 'neglect' ? 'neglect' : finalBlow.action}
              </span>
            </div>
          )}

          {/* Season 2 Countdown */}
          <div className="mt-7 w-full max-w-md rounded-2xl border border-emerald-500/25 bg-emerald-950/20 p-4">
            <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
              <Clock className="h-4 w-4" />
              Season #{state.season + 1} Egg Hatches In
            </div>
            <div className="mt-1 font-mono text-4xl font-extrabold text-white tabular-nums">
              {formatHHMMSS(state.nextSeasonRemainingSeconds)}
            </div>

            {state.devModeEnabled && (
              <button
                type="button"
                disabled={hatching}
                onClick={onHatchNextSeason}
                className="mt-3 inline-flex items-center gap-2 rounded-xl border border-amber-400/50 bg-amber-500/20 px-4 py-2 text-xs font-bold text-amber-200 transition hover:bg-amber-500/30 disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                {hatching ? 'Hatching...' : `Hatch Season #${state.season + 1} Now (Dev Mode)`}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Leaderboards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Most Wanted Killers */}
        <section className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-rose-300">
            <Skull className="h-4 w-4" /> Most Wanted Killers
          </h3>
          {killers.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500">
              No villains struck this season. Time claimed {state.creature?.name}.
            </p>
          ) : (
            <ul className="space-y-2">
              {killers.map((k, idx) => (
                <li
                  key={k.nickname}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono font-bold text-rose-300">#{idx + 1}</span>
                    <span className="font-bold text-white">{k.nickname}</span>
                  </div>
                  <div className="flex items-center gap-3 font-mono">
                    <span className="text-slate-400">-{Math.round((k.totalSecondsRemoved || 0) / 60)}m</span>
                    <span className="rounded bg-rose-500/20 px-2 py-0.5 font-bold text-rose-200">
                      ${k.totalSpentUsd}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Hall of Heroes */}
        <section className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-5">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-emerald-300">
            <Trophy className="h-4 w-4" /> Hall of Heroes
          </h3>
          {heroes.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500">
              No paid heroes stepped forward this season.
            </p>
          ) : (
            <ul className="space-y-2">
              {heroes.map((h, idx) => (
                <li
                  key={h.nickname}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono font-bold text-emerald-300">#{idx + 1}</span>
                    <span className="font-bold text-white">{h.nickname}</span>
                  </div>
                  <div className="flex items-center gap-3 font-mono">
                    <span className="text-slate-400">+{Math.round((h.totalSecondsAdded || 0) / 60)}m</span>
                    <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-bold text-emerald-200">
                      ${h.totalSpentUsd}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Collapsible Past Seasons Archive */}
      {history.length > 0 && (
        <section className="rounded-2xl border border-white/10 bg-white/[0.03]">
          <button
            type="button"
            onClick={() => setShowArchive((v) => !v)}
            className="flex w-full items-center justify-between px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-300 hover:text-white"
          >
            <span>Past Seasons Archive ({history.length})</span>
            {showArchive ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          {showArchive && (
            <div className="grid grid-cols-1 gap-3 border-t border-white/10 p-4 sm:grid-cols-2">
              {history.map((s) => (
                <div
                  key={s.season}
                  className="rounded-xl border border-white/10 bg-black/30 p-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">
                      Season #{s.season}: {s.creatureName}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {formatHumanDuration(s.totalLifespanSeconds)}
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-3 text-[11px] text-slate-400">
                    <span>Killer: <strong className="text-rose-300">{s.finalBlowKiller?.nickname || 'Time'}</strong></span>
                    <span>Pool: <strong className="text-emerald-300">${s.tugOfWar?.goodUsd || 0}</strong> / <strong className="text-rose-300">${s.tugOfWar?.evilUsd || 0}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
