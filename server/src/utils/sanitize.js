import { HAT_TYPES } from '../config.js';

const URL_PATTERN = /(https?:\/\/|www\.|\.(com|net|org|io|gg|xyz|co|me|ly|ru|cn|info|app|dev|site|shop|link)\b|t\.me\/|discord\.gg)/i;

const PROFANITY_LIST = [
  'fuck',
  'fucker',
  'fucking',
  'shit',
  'bullshit',
  'bitch',
  'asshole',
  'bastard',
  'cunt',
  'dick',
  'pussy',
  'nigger',
  'nigga',
  'faggot',
  'retard',
  'whore',
  'slut',
  'motherfucker',
  'kys',
];

const PROFANITY_REGEX = new RegExp(`\\b(${PROFANITY_LIST.join('|')})\\b`, 'gi');

/**
 * Sanitizes user-supplied nicknames by removing HTML, control characters,
 * URLs/domains, and basic profanity. Always returns a safe display name.
 */
export function sanitizeNickname(raw) {
  if (typeof raw !== 'string') return 'Anonymous';

  let clean = raw
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!clean) return 'Anonymous';

  // Reject names containing links or domain spam
  if (URL_PATTERN.test(clean)) return 'Anonymous';

  // Strip potentially disruptive characters while keeping letters, digits, basic punctuation (and * so repeated calls are idempotent)
  clean = clean.replace(/[^\p{L}\p{N}\s_\-.'!*]/gu, '').trim();

  // Mask profanity
  clean = clean.replace(PROFANITY_REGEX, '***');

  // Truncate cleanly
  if (clean.length > 20) {
    clean = clean.slice(0, 20).trim();
  }

  // Fallback if empty or only censored stars
  if (!clean || /^[\s*._\-!']+$/.test(clean)) {
    return 'Anonymous';
  }

  return clean;
}

export function sanitizeHatType(hatType) {
  if (typeof hatType !== 'string') return 'crown';
  const normalized = hatType.trim().toLowerCase();
  return HAT_TYPES.includes(normalized) ? normalized : 'crown';
}
