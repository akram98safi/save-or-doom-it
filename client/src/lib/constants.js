export const HAT_LIST = [
  { id: 'crown', label: 'Royal Crown', emoji: '👑' },
  { id: 'wizard', label: 'Wizard Hat', emoji: '🧙' },
  { id: 'halo', label: 'Angel Halo', emoji: '😇' },
  { id: 'viking', label: 'Viking Helm', emoji: '🛡️' },
  { id: 'party', label: 'Party Hat', emoji: '🎉' },
  { id: 'frog', label: 'Froggy Hat', emoji: '🐸' },
];

export const HAT_MAP = Object.fromEntries(HAT_LIST.map((h) => [h.id, h]));

export const NETWORK_LIST = [
  { id: 'TON', label: 'TON (USDT)', fee: '~$0.01 fee', speed: '~5s confirm', color: 'from-sky-500/20 to-cyan-500/20 border-sky-400/40' },
  { id: 'SOL', label: 'Solana (USDT)', fee: '~$0.002 fee', speed: '~2s confirm', color: 'from-purple-500/20 to-emerald-500/20 border-purple-400/40' },
  { id: 'POLYGON', label: 'Polygon (USDT)', fee: '~$0.01 fee', speed: '~10s confirm', color: 'from-violet-500/20 to-indigo-500/20 border-violet-400/40' },
];

export const ACTION_META = {
  elixir: {
    id: 'elixir',
    faction: 'good',
    title: 'Elixir of Life',
    badge: '+15 MIN',
    emoji: '✨',
    description: 'Golden healing light adds +15 minutes to the timer.',
    price: 1,
  },
  shield: {
    id: 'shield',
    faction: 'good',
    title: 'Protective Shield',
    badge: 'BLOCK + 50% DR',
    emoji: '🛡️',
    description: 'Blocks the next Evil hit, then cuts damage in half for 5 min.',
    price: 1,
  },
  hat: {
    id: 'hat',
    faction: 'good',
    title: 'Custom Hat / Crown',
    badge: 'SHOW NAME',
    emoji: '👑',
    description: 'Equip a hat with your nickname floating proudly on screen.',
    price: 1,
  },
  volcano: {
    id: 'volcano',
    faction: 'evil',
    title: 'Volcano Strike',
    badge: '-10 MIN',
    emoji: '🌋',
    description: 'Shakes the whole screen for everyone and rains fire particles.',
    price: 1,
  },
  poison: {
    id: 'poison',
    faction: 'evil',
    title: 'Toxic Poison',
    badge: '-10 MIN',
    emoji: '☠️',
    description: 'Drains 10 minutes and turns the creature toxic green for 15s.',
    price: 1,
  },
};

export function formatMMSS(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatHHMMSS(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatHumanDuration(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const d = Math.floor(safe / 86400);
  const h = Math.floor((safe % 86400) / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  const parts = [];
  if (d > 0) parts.push(`${d}d`);
  if (h > 0 || d > 0) parts.push(`${h}h`);
  parts.push(`${m}m`);
  parts.push(`${s}s`);
  return parts.join(' ');
}

export function formatRelativeTime(timestamp) {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 5) return 'just now';
  if (diffSec < 60) return `${diffSec}s ago`;
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ago`;
}
