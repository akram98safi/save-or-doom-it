import React from 'react';
import { Volume2, VolumeX, Wrench, Clock, Sparkles, Wifi, WifiOff } from 'lucide-react';
import { formatHumanDuration } from '../lib/constants';

export default function TopHud({
  state,
  connected,
  muted,
  onToggleMute,
  devPanelOpen,
  onToggleDevPanel,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#090910]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 via-sky-500 to-rose-500 text-lg shadow-lg shadow-fuchsia-500/20">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div className="leading-tight">
            <h1 className="text-sm font-bold tracking-tight text-white sm:text-base">
              Save or Doom It
            </h1>
            <p className="text-[11px] font-medium text-slate-400">
              The World&apos;s Only Digital Pet
            </p>
          </div>
        </div>

        {/* Live HUD Pills */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <div
            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 ${
              connected
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
            }`}
            title={connected ? 'Connected to live server' : 'Reconnecting...'}
          >
            <span className="relative flex h-2 w-2">
              {connected && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              )}
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${
                  connected ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
            </span>
            {connected ? <Wifi className="h-3.5 w-3.5 sm:hidden" /> : <WifiOff className="h-3.5 w-3.5 sm:hidden" />}
            <span>Online Now: {state?.onlineCount ?? 1}</span>
          </div>

          <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-slate-200">
            <span className="text-amber-300">Season #{state?.season ?? 1}</span>
            {state?.creature?.name && (
              <span className="hidden text-slate-400 sm:inline">• {state.creature.name}</span>
            )}
          </div>

          <div className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-slate-300 md:flex">
            <Clock className="h-3.5 w-3.5 text-sky-400" />
            <span>Lifespan: {formatHumanDuration(state?.totalLifespanSeconds ?? 0)}</span>
          </div>

          {state?.devModeEnabled && (
            <button
              type="button"
              onClick={onToggleDevPanel}
              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition ${
                devPanelOpen
                  ? 'border-amber-400/60 bg-amber-500/20 text-amber-200'
                  : 'border-white/15 bg-white/5 text-slate-300 hover:border-amber-400/40 hover:text-amber-200'
              }`}
            >
              <Wrench className="h-3.5 w-3.5" />
              <span>Dev Mode</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-200 transition hover:bg-white/10"
          >
            {muted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4 text-emerald-300" />}
          </button>
        </div>
      </div>
    </header>
  );
}
