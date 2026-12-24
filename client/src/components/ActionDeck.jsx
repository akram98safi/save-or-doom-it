import React from 'react';
import { Sparkles, Shield, Crown, Flame, Skull, Apple, Clock } from 'lucide-react';
import { formatMMSS } from '../lib/constants';

export default function ActionDeck({
  onFeed,
  feeding,
  feedCooldownRemaining,
  isAtMaxLife,
  onSelectAction,
  disabled,
}) {
  const feedBlocked = disabled || feeding || feedCooldownRemaining > 0;

  return (
    <div className="space-y-4">
      {/* Free Hourly Feed Button */}
      <div className="flex flex-col items-center">
        <button
          type="button"
          onClick={onFeed}
          disabled={feedBlocked}
          className={`group relative flex w-full max-w-sm items-center justify-center gap-2.5 overflow-hidden rounded-2xl border px-6 py-3.5 text-sm font-bold shadow-lg transition sm:text-base ${
            feedBlocked
              ? 'cursor-not-allowed border-white/10 bg-white/5 text-slate-400'
              : 'border-emerald-300/50 bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 text-white shadow-emerald-500/25 hover:scale-[1.02] hover:brightness-110 active:scale-[0.98]'
          }`}
        >
          {feedCooldownRemaining > 0 ? (
            <>
              <Clock className="h-5 w-5 text-slate-400" />
              <span className="font-mono">Feed again in {formatMMSS(feedCooldownRemaining)}</span>
            </>
          ) : (
            <>
              <Apple className="h-5 w-5 transition-transform group-hover:rotate-12" />
              <span>{feeding ? 'Feeding...' : isAtMaxLife ? 'Feed (Full at 120:00)' : 'Feed (+1 Min) — FREE'}</span>
            </>
          )}
        </button>
        <p className="mt-1.5 text-[11px] text-slate-400">
          Free once per hour per player • Capped at 120:00 max life
        </p>
      </div>

      {/* Team Good vs Team Evil Split Deck */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* TEAM GOOD */}
        <section className="rounded-2xl border border-emerald-500/25 bg-gradient-to-b from-emerald-950/40 to-slate-950/60 p-4 shadow-xl shadow-emerald-950/30">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-emerald-300">
              <span>😇</span> Team Good
            </h2>
            <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-200">
              $1 each
            </span>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={disabled}
              onClick={() => onSelectAction('elixir')}
              className="group flex w-full items-center justify-between rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-3 text-left transition hover:border-amber-300/60 hover:bg-amber-500/20 active:scale-[0.99] disabled:opacity-50"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-400/20 text-amber-300">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Elixir of Life</div>
                  <div className="text-[11px] text-amber-100/75">Golden heal light • Adds +15m</div>
                </div>
              </div>
              <span className="rounded-lg bg-amber-400/20 px-2.5 py-1 font-mono text-xs font-extrabold text-amber-200">
                $1
              </span>
            </button>

            <button
              type="button"
              disabled={disabled}
              onClick={() => onSelectAction('shield')}
              className="group flex w-full items-center justify-between rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-3.5 py-3 text-left transition hover:border-cyan-300/60 hover:bg-cyan-500/20 active:scale-[0.99] disabled:opacity-50"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-400/20 text-cyan-300">
                  <Shield className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Protective Shield</div>
                  <div className="text-[11px] text-cyan-100/75">Blocks next hit + 50% DR (5m)</div>
                </div>
              </div>
              <span className="rounded-lg bg-cyan-400/20 px-2.5 py-1 font-mono text-xs font-extrabold text-cyan-200">
                $1
              </span>
            </button>

            <button
              type="button"
              disabled={disabled}
              onClick={() => onSelectAction('hat')}
              className="group flex w-full items-center justify-between rounded-xl border border-fuchsia-400/30 bg-fuchsia-500/10 px-3.5 py-3 text-left transition hover:border-fuchsia-300/60 hover:bg-fuchsia-500/20 active:scale-[0.99] disabled:opacity-50"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-fuchsia-400/20 text-fuchsia-300">
                  <Crown className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Custom Hat / Crown</div>
                  <div className="text-[11px] text-fuchsia-100/75">Dress pet & show your name</div>
                </div>
              </div>
              <span className="rounded-lg bg-fuchsia-400/20 px-2.5 py-1 font-mono text-xs font-extrabold text-fuchsia-200">
                $1
              </span>
            </button>
          </div>
        </section>

        {/* TEAM EVIL */}
        <section className="rounded-2xl border border-rose-500/30 bg-gradient-to-b from-rose-950/45 to-slate-950/60 p-4 shadow-xl shadow-rose-950/30">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-rose-300">
              <span>😈</span> Team Evil
            </h2>
            <span className="rounded-full border border-rose-400/35 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-bold text-rose-200">
              $1 each
            </span>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={disabled}
              onClick={() => onSelectAction('volcano')}
              className="group flex w-full items-center justify-between rounded-xl border border-orange-500/35 bg-orange-500/10 px-3.5 py-3 text-left transition hover:border-orange-400/70 hover:bg-orange-500/20 active:scale-[0.99] disabled:opacity-50"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500/20 text-orange-300">
                  <Flame className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Volcano Strike</div>
                  <div className="text-[11px] text-orange-100/75">-10m • Global shake & fire rain</div>
                </div>
              </div>
              <span className="rounded-lg bg-orange-500/25 px-2.5 py-1 font-mono text-xs font-extrabold text-orange-200">
                $1
              </span>
            </button>

            <button
              type="button"
              disabled={disabled}
              onClick={() => onSelectAction('poison')}
              className="group flex w-full items-center justify-between rounded-xl border border-lime-500/35 bg-lime-500/10 px-3.5 py-3 text-left transition hover:border-lime-400/70 hover:bg-lime-500/20 active:scale-[0.99] disabled:opacity-50"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-lime-500/20 text-lime-300">
                  <Skull className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">Toxic Poison</div>
                  <div className="text-[11px] text-lime-100/75">-10m • Green bubbling curse (15s)</div>
                </div>
              </div>
              <span className="rounded-lg bg-lime-500/25 px-2.5 py-1 font-mono text-xs font-extrabold text-lime-200">
                $1
              </span>
            </button>

            <div className="flex items-center justify-between rounded-xl border border-dashed border-rose-500/25 bg-black/25 px-3.5 py-3 text-[11px] text-rose-200/70">
              <span>💀 Land the fatal blow to be immortalized in the Cemetery.</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
