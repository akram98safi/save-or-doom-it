import dotenv from 'dotenv';

dotenv.config();

const parseOrigins = (raw) => {
  if (!raw) return ['http://localhost:5173'];
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
};

export const config = {
  port: Number(process.env.PORT) || 3001,
  corsOrigins: parseOrigins(process.env.CORS_ORIGIN),
  mongodbUri: (process.env.MONGODB_URI || '').trim(),
  enableDevMode: process.env.ENABLE_DEV_MODE === 'true' || process.env.NODE_ENV !== 'production',
  seasonCooldownSeconds: Number(process.env.SEASON_COOLDOWN_SECONDS) || 86400,
  cryptoProvider: (process.env.CRYPTO_PROVIDER || 'oxapay').toLowerCase(),
  oxapayApiKey: (process.env.OXAPAY_MERCHANT_API_KEY || '').trim(),
  cryptomusMerchantId: (process.env.CRYPTOMUS_MERCHANT_ID || '').trim(),
  cryptomusPaymentKey: (process.env.CRYPTOMUS_PAYMENT_KEY || '').trim(),
  publicBackendUrl: (process.env.PUBLIC_BACKEND_URL || 'http://localhost:3001').replace(/\/+$/, ''),
  publicFrontendUrl: (process.env.PUBLIC_FRONTEND_URL || 'http://localhost:5173').replace(/\/+$/, ''),
};

export const GAME_CONSTANTS = {
  INITIAL_LIFE_SECONDS: 3600, // 60 minutes
  MAX_LIFE_SECONDS: 7200, // 120 minutes
  FEED_ADD_SECONDS: 60, // +1 minute
  FEED_COOLDOWN_MS: 3600 * 1000, // 1 hour
  ELIXIR_ADD_SECONDS: 900, // +15 minutes
  SHIELD_DURATION_MS: 300 * 1000, // 5 minutes
  ATTACK_DAMAGE_SECONDS: 600, // -10 minutes
  ATTACK_REDUCED_DAMAGE_SECONDS: 300, // -5 minutes (50% reduction under shield)
  POISON_DURATION_MS: 15 * 1000, // 15 seconds
  BATTLE_FEED_MAX: 60,
  SEASON_HISTORY_MAX: 20,
};

export const SEASON_CREATURES = [
  {
    name: 'Mochi',
    species: 'Cloud Puff',
    epitaph: 'Loved apples, feared volcanoes.',
    palette: {
      body: '#FFD5C2',
      bodyLight: '#FFF0E8',
      bodyShade: '#F5B097',
      cheek: '#FF8FA3',
      earInner: '#FFB5A7',
      outline: '#5B3A33',
      accent: '#FF758F',
      aura: 'rgba(255, 190, 152, 0.32)',
    },
  },
  {
    name: 'Bloop',
    species: 'Mint Sprout',
    epitaph: 'Born of pixels and seafoam dreams.',
    palette: {
      body: '#A8E6CF',
      bodyLight: '#E8FFF5',
      bodyShade: '#76C9AD',
      cheek: '#FF9EAA',
      earInner: '#84DCC6',
      outline: '#264653',
      accent: '#2EC4B6',
      aura: 'rgba(118, 201, 173, 0.32)',
    },
  },
  {
    name: 'Puff',
    species: 'Starlight Blob',
    epitaph: 'A soft soul in a harsh internet.',
    palette: {
      body: '#D8BBFF',
      bodyLight: '#F3EAFF',
      bodyShade: '#B68CE8',
      cheek: '#FF99C8',
      earInner: '#E0C3FC',
      outline: '#3C2A57',
      accent: '#A855F7',
      aura: 'rgba(182, 140, 232, 0.34)',
    },
  },
  {
    name: 'Yuzu',
    species: 'Sunbeam Chonk',
    epitaph: 'Radiated warmth until the very last second.',
    palette: {
      body: '#FFE680',
      bodyLight: '#FFF9D6',
      bodyShade: '#F4C430',
      cheek: '#FF8C69',
      earInner: '#FFD166',
      outline: '#5C4018',
      accent: '#F59E0B',
      aura: 'rgba(255, 214, 102, 0.34)',
    },
  },
  {
    name: 'Pip',
    species: 'Berry Mite',
    epitaph: 'Small in size, giant in courage.',
    palette: {
      body: '#FFB3C6',
      bodyLight: '#FFE5EC',
      bodyShade: '#FF758F',
      cheek: '#FB6F92',
      earInner: '#FFC2D1',
      outline: '#592334',
      accent: '#F43F5E',
      aura: 'rgba(255, 117, 143, 0.32)',
    },
  },
];

export const HAT_TYPES = ['crown', 'wizard', 'halo', 'viking', 'party', 'frog'];

export const HAT_META = {
  crown: { label: 'Royal Crown', emoji: '👑' },
  wizard: { label: 'Wizard Hat', emoji: '🧙' },
  halo: { label: 'Angel Halo', emoji: '😇' },
  viking: { label: 'Viking Helm', emoji: '🛡️' },
  party: { label: 'Party Hat', emoji: '🎉' },
  frog: { label: 'Froggy Hat', emoji: '🐸' },
};

export const NETWORKS = {
  TON: {
    id: 'TON',
    label: 'TON (USDT)',
    shortLabel: 'TON',
    fee: '~$0.01 fee',
    speed: '~5 sec',
    demoAddress: 'EQC_DEMO_TON_USDT_SAVEORDOOM_0000000000000000',
  },
  SOL: {
    id: 'SOL',
    label: 'Solana (USDT)',
    shortLabel: 'Solana',
    fee: '~$0.002 fee',
    speed: '~2 sec',
    demoAddress: 'DemoSoL1111SaveOrDoomUsdtWallet11111111111111',
  },
  POLYGON: {
    id: 'POLYGON',
    label: 'Polygon (USDT)',
    shortLabel: 'Polygon',
    fee: '~$0.01 fee',
    speed: '~10 sec',
    demoAddress: '0xDeMo0000000000005a7e04d00317000000002026',
  },
};

export const ACTIONS = {
  elixir: {
    id: 'elixir',
    faction: 'good',
    priceUsd: 1,
    label: 'Elixir of Life',
    effect: '+15 min & golden heal light',
    emoji: '✨',
  },
  shield: {
    id: 'shield',
    faction: 'good',
    priceUsd: 1,
    label: 'Protective Shield',
    effect: 'Blocks next hit, then 50% DR (5m)',
    emoji: '🛡️',
  },
  hat: {
    id: 'hat',
    faction: 'good',
    priceUsd: 1,
    label: 'Custom Hat / Crown',
    effect: 'Dress the pet & show your name',
    emoji: '👑',
  },
  volcano: {
    id: 'volcano',
    faction: 'evil',
    priceUsd: 1,
    label: 'Volcano Strike',
    effect: '-10 min, screen shake & fire rain',
    emoji: '🌋',
  },
  poison: {
    id: 'poison',
    faction: 'evil',
    priceUsd: 1,
    label: 'Toxic Poison',
    effect: '-10 min & turns pet green (15s)',
    emoji: '☠️',
  },
};

export function getCreatureForSeason(seasonNumber) {
  const idx = Math.max(0, (seasonNumber - 1) % SEASON_CREATURES.length);
  return SEASON_CREATURES[idx];
}
