import React from 'react';
import { Radio } from 'lucide-react';
import { formatRelativeTime } from '../lib/constants';

export default function BattleFeed({ items = [] }) {
  return (
    <aside className="flex h-full max-h-[560px] flex-col rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-200">
          <Radio className="h-4 w-4 animate-pulse text-rose-400" />
          Live Battle Feed
        </h2>
        <span className="font-mono text-[10px] text-slate-400">
          {items.length} events
        </span>
      </div>

      <div className="custom-scrollbar flex-1 space-y-2 overflow-y-auto p-3">
        {items.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">
            Waiting for the first move...
          </div>
        ) : (
          items.map((item) => {
            const accent =
              item.faction === 'good'
                ? 'border-emerald-500/25 bg-emerald-500/[0.07] text-emerald-100'
                : item.faction === 'evil'
                ? 'border-rose-500/25 bg-rose-500/[0.08] text-rose-100'
                : 'border-amber-400/25 bg-amber-500/[0.08] text-amber-100';

            return (
              <div
                key={item.id}
                className={`rounded-xl border px-3 py-2 text-xs leading-relaxed transition ${accent}`}
              >
                <p className="font-medium">{item.message}</p>
                <div className="mt-1 flex items-center justify-between text-[10px] opacity-65">
                  <span className="font-mono">{formatRelativeTime(item.timestamp)}</span>
                  {item.meta?.network && !item.meta?.isSimulated && (
                    <span className="rounded bg-black/30 px-1.5 py-0.5 font-mono uppercase">
                      {item.meta.network}
                    </span>
                  )}
                  {item.meta?.isSimulated && (
                    <span className="rounded bg-amber-400/20 px-1.5 py-0.5 font-mono text-amber-200">
                      DEV TEST
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
