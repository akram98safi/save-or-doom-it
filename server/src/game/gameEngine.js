import crypto from 'crypto';
import {
  ACTIONS,
  GAME_CONSTANTS,
  HAT_META,
  config,
  getCreatureForSeason,
} from '../config.js';
import { sanitizeHatType, sanitizeNickname } from '../utils/sanitize.js';

function createInitialState(season = 1, seasonHistory = []) {
  const now = Date.now();
  const creature = getCreatureForSeason(season);

  return {
    season,
    creature: {
      name: creature.name,
      species: creature.species,
      epitaph: creature.epitaph,
      palette: creature.palette,
    },
    status: 'alive', // 'alive' | 'dead'
    remainingSeconds: GAME_CONSTANTS.INITIAL_LIFE_SECONDS,
    bornAt: now,
    diedAt: null,
    nextSeasonAt: null,
    totalLifespanSeconds: 0,
    hat: null, // { type, owner, equippedAt }
    shield: {
      active: false,
      fullBlockAvailable: false,
      expiresAt: null,
      activatedBy: null,
    },
    poisonUntil: null,
    tugOfWar: {
      goodUsd: 0,
      evilUsd: 0,
    },
    heroes: {},
    killers: {},
    lastDamageDealer: null,
    finalBlowKiller: null,
    battleFeed: [
      {
        id: crypto.randomUUID(),
        type: 'hatch',
        faction: 'system',
        nickname: 'World',
        message: `Season #${season} began! ${creature.name} hatched with 60:00 on the clock. Save or Doom it!`,
        deltaSeconds: 0,
        timestamp: now,
        meta: {},
      },
    ],
    seasonHistory,
  };
}

function makePlayerKey(nickname) {
  return nickname.toLowerCase();
}

function sortLeaderboard(mapObj, metricKey) {
  return Object.values(mapObj || {})
    .sort((a, b) => {
      if (b.totalSpentUsd !== a.totalSpentUsd) return b.totalSpentUsd - a.totalSpentUsd;
      if ((b[metricKey] || 0) !== (a[metricKey] || 0)) return (b[metricKey] || 0) - (a[metricKey] || 0);
      return b.actionsCount - a.actionsCount;
    })
    .slice(0, 10);
}

export class GameEngine {
  constructor(store) {
    this.store = store;
    this.state = createInitialState(1, []);
    // Anti-spam cooldowns keyed by `ip:<ip>` and `cid:<clientId>`
    this.feedCooldowns = new Map();
    this.lastPersistTick = 0;
  }

  async init() {
    const saved = await this.store.loadState();
    const archive = await this.store.getSeasonHistory(GAME_CONSTANTS.SEASON_HISTORY_MAX);

    if (saved && typeof saved.season === 'number') {
      const mergedHistory = archive.length > 0 ? archive : saved.seasonHistory || [];
      this.state = {
        ...createInitialState(saved.season, mergedHistory),
        ...saved,
        seasonHistory: mergedHistory,
      };
      console.log(
        `[GameEngine] Restored Season #${this.state.season} (${this.state.creature.name}) — ${this.state.status}, ${this.state.remainingSeconds}s left.`
      );
    } else {
      this.state = createInitialState(1, archive);
      await this.store.saveStateImmediate(this.serializeForStorage());
      console.log(`[GameEngine] Started fresh Season #1 (${this.state.creature.name}).`);
    }
  }

  serializeForStorage() {
    return {
      ...this.state,
      battleFeed: this.state.battleFeed.slice(0, GAME_CONSTANTS.BATTLE_FEED_MAX),
      seasonHistory: this.state.seasonHistory.slice(0, GAME_CONSTANTS.SEASON_HISTORY_MAX),
    };
  }

  persistSoon() {
    this.store.scheduleSaveState(this.serializeForStorage());
  }

  persistNow() {
    return this.store.saveStateImmediate(this.serializeForStorage());
  }

  pushFeedItem(item) {
    const entry = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      meta: {},
      ...item,
    };
    this.state.battleFeed.unshift(entry);
    if (this.state.battleFeed.length > GAME_CONSTANTS.BATTLE_FEED_MAX) {
      this.state.battleFeed.length = GAME_CONSTANTS.BATTLE_FEED_MAX;
    }
    return entry;
  }

  cleanupExpiredStatuses(now = Date.now()) {
    let changed = false;
    if (this.state.shield.active && this.state.shield.expiresAt && now >= this.state.shield.expiresAt) {
      this.state.shield = {
        active: false,
        fullBlockAvailable: false,
        expiresAt: null,
        activatedBy: null,
      };
      changed = true;
    }
    if (this.state.poisonUntil && now >= this.state.poisonUntil) {
      this.state.poisonUntil = null;
      changed = true;
    }
    return changed;
  }

  getFeedCooldownRemaining(ip, clientId) {
    const now = Date.now();
    let maxRemainingMs = 0;

    if (ip) {
      const ipLast = this.feedCooldowns.get(`ip:${ip}`);
      if (ipLast) {
        maxRemainingMs = Math.max(maxRemainingMs, GAME_CONSTANTS.FEED_COOLDOWN_MS - (now - ipLast));
      }
    }
    if (clientId) {
      const cidLast = this.feedCooldowns.get(`cid:${clientId}`);
      if (cidLast) {
        maxRemainingMs = Math.max(maxRemainingMs, GAME_CONSTANTS.FEED_COOLDOWN_MS - (now - cidLast));
      }
    }

    return Math.max(0, Math.ceil(maxRemainingMs / 1000));
  }

  applyFeed({ ip, clientId, nickname }) {
    if (this.state.status !== 'alive') {
      return {
        ok: false,
        status: 400,
        error: 'The creature has already fallen. Wait for the next season!',
      };
    }

    const retryAfterSeconds = this.getFeedCooldownRemaining(ip, clientId);
    if (retryAfterSeconds > 0) {
      return {
        ok: false,
        status: 429,
        error: 'You already fed the creature this hour! Come back soon.',
        retryAfterSeconds,
      };
    }

    const now = Date.now();
    if (ip) this.feedCooldowns.set(`ip:${ip}`, now);
    if (clientId) this.feedCooldowns.set(`cid:${clientId}`, now);

    // Opportunistic cleanup of stale cooldown records
    if (this.feedCooldowns.size > 5000) {
      for (const [k, ts] of this.feedCooldowns.entries()) {
        if (now - ts > GAME_CONSTANTS.FEED_COOLDOWN_MS) this.feedCooldowns.delete(k);
      }
    }

    const cleanName = sanitizeNickname(nickname);
    const prev = this.state.remainingSeconds;
    this.state.remainingSeconds = Math.min(
      GAME_CONSTANTS.MAX_LIFE_SECONDS,
      prev + GAME_CONSTANTS.FEED_ADD_SECONDS
    );
    const actualAdded = this.state.remainingSeconds - prev;

    const msg =
      actualAdded > 0
        ? `🍎 ${cleanName} fed ${this.state.creature.name} (+1m)!`
        : `🍎 ${cleanName} tried to feed ${this.state.creature.name} (already full at 120:00!).`;

    const feedItem = this.pushFeedItem({
      type: 'feed',
      faction: 'good',
      nickname: cleanName,
      message: msg,
      deltaSeconds: actualAdded,
      meta: { free: true },
    });

    this.persistSoon();

    return {
      ok: true,
      deltaSeconds: actualAdded,
      event: {
        effect: 'feed',
        faction: 'good',
        nickname: cleanName,
        deltaSeconds: actualAdded,
        shieldOutcome: 'none',
        feedItem,
      },
    };
  }

  recordHero(nickname, amountUsd, secondsAdded) {
    const key = makePlayerKey(nickname);
    const prev = this.state.heroes[key] || {
      nickname,
      totalSpentUsd: 0,
      actionsCount: 0,
      totalSecondsAdded: 0,
    };
    this.state.heroes[key] = {
      nickname,
      totalSpentUsd: Number((prev.totalSpentUsd + amountUsd).toFixed(2)),
      actionsCount: prev.actionsCount + 1,
      totalSecondsAdded: prev.totalSecondsAdded + secondsAdded,
    };
  }

  recordKiller(nickname, amountUsd, secondsRemoved) {
    const key = makePlayerKey(nickname);
    const prev = this.state.killers[key] || {
      nickname,
      totalSpentUsd: 0,
      actionsCount: 0,
      totalSecondsRemoved: 0,
    };
    this.state.killers[key] = {
      nickname,
      totalSpentUsd: Number((prev.totalSpentUsd + amountUsd).toFixed(2)),
      actionsCount: prev.actionsCount + 1,
      totalSecondsRemoved: prev.totalSecondsRemoved + secondsRemoved,
    };
  }

  applyPaidAction({
    action,
    nickname,
    hatType = 'crown',
    amountUsd = 1,
    network = 'TON',
    orderId = null,
    isSimulated = false,
  }) {
    if (this.state.status !== 'alive') {
      return {
        ok: false,
        status: 400,
        error: 'The creature is currently in the Cemetery. Wait for the next season!',
      };
    }

    const actionMeta = ACTIONS[action];
    if (!actionMeta) {
      return { ok: false, status: 400, error: `Unknown action: ${action}` };
    }

    const now = Date.now();
    this.cleanupExpiredStatuses(now);

    const cleanName = sanitizeNickname(nickname);
    const cleanHat = sanitizeHatType(hatType);
    const price = Number(amountUsd) > 0 ? Number(amountUsd) : actionMeta.priceUsd;
    const simTag = isSimulated ? ' [TEST]' : '';

    let deltaSeconds = 0;
    let shieldOutcome = 'none';
    let feedItem = null;
    let diedEvent = null;

    if (action === 'elixir') {
      const prev = this.state.remainingSeconds;
      this.state.remainingSeconds = Math.min(
        GAME_CONSTANTS.MAX_LIFE_SECONDS,
        prev + GAME_CONSTANTS.ELIXIR_ADD_SECONDS
      );
      deltaSeconds = this.state.remainingSeconds - prev;
      this.state.tugOfWar.goodUsd = Number((this.state.tugOfWar.goodUsd + price).toFixed(2));
      this.recordHero(cleanName, price, deltaSeconds);

      feedItem = this.pushFeedItem({
        type: 'elixir',
        faction: 'good',
        nickname: cleanName,
        message: `✨ ${cleanName} paid $${price} for Elixir of Life (+${Math.round(deltaSeconds / 60)}m)${simTag}!`,
        deltaSeconds,
        meta: { network, orderId, isSimulated },
      });
    } else if (action === 'shield') {
      this.state.shield = {
        active: true,
        fullBlockAvailable: true,
        expiresAt: now + GAME_CONSTANTS.SHIELD_DURATION_MS,
        activatedBy: cleanName,
      };
      this.state.tugOfWar.goodUsd = Number((this.state.tugOfWar.goodUsd + price).toFixed(2));
      this.recordHero(cleanName, price, 0);

      feedItem = this.pushFeedItem({
        type: 'shield',
        faction: 'good',
        nickname: cleanName,
        message: `🛡️ ${cleanName} paid $${price} to activate a Protective Shield (5m)${simTag}!`,
        deltaSeconds: 0,
        meta: { network, orderId, isSimulated },
      });
    } else if (action === 'hat') {
      const hatInfo = HAT_META[cleanHat] || HAT_META.crown;
      this.state.hat = {
        type: cleanHat,
        owner: cleanName,
        equippedAt: now,
      };
      this.state.tugOfWar.goodUsd = Number((this.state.tugOfWar.goodUsd + price).toFixed(2));
      this.recordHero(cleanName, price, 0);

      feedItem = this.pushFeedItem({
        type: 'hat',
        faction: 'good',
        nickname: cleanName,
        message: `${hatInfo.emoji} ${cleanName} paid $${price} to dress ${this.state.creature.name} in a ${hatInfo.label}${simTag}!`,
        deltaSeconds: 0,
        meta: { hatType: cleanHat, network, orderId, isSimulated },
      });
    } else if (action === 'volcano' || action === 'poison') {
      this.state.tugOfWar.evilUsd = Number((this.state.tugOfWar.evilUsd + price).toFixed(2));

      let damage = GAME_CONSTANTS.ATTACK_DAMAGE_SECONDS;
      const shieldActive = this.state.shield.active && this.state.shield.expiresAt > now;

      if (shieldActive) {
        if (this.state.shield.fullBlockAvailable) {
          damage = 0;
          this.state.shield.fullBlockAvailable = false;
          shieldOutcome = 'blocked';
        } else {
          damage = GAME_CONSTANTS.ATTACK_REDUCED_DAMAGE_SECONDS;
          shieldOutcome = 'reduced';
        }
      }

      const prev = this.state.remainingSeconds;
      this.state.remainingSeconds = Math.max(0, prev - damage);
      const actualDamage = prev - this.state.remainingSeconds;
      deltaSeconds = -actualDamage;

      if (action === 'poison' && shieldOutcome !== 'blocked') {
        this.state.poisonUntil = now + GAME_CONSTANTS.POISON_DURATION_MS;
      }

      this.recordKiller(cleanName, price, actualDamage);

      if (actualDamage > 0) {
        this.state.lastDamageDealer = {
          nickname: cleanName,
          action,
          at: now,
        };
      }

      const emoji = action === 'volcano' ? '🔥' : '☠️';
      const label = action === 'volcano' ? 'drop a Volcano' : 'splash Toxic Poison';
      let outcomeText = `(-${Math.round(actualDamage / 60)}m)`;
      if (shieldOutcome === 'blocked') {
        outcomeText = '(BLOCKED by Shield!)';
      } else if (shieldOutcome === 'reduced') {
        outcomeText = `(-${Math.round(actualDamage / 60)}m • 50% blocked by Shield)`;
      }

      feedItem = this.pushFeedItem({
        type: action,
        faction: 'evil',
        nickname: cleanName,
        message: `${emoji} ${cleanName} paid $${price} to ${label} ${outcomeText}${simTag}!`,
        deltaSeconds,
        meta: { shieldOutcome, network, orderId, isSimulated },
      });

      if (this.state.remainingSeconds <= 0) {
        diedEvent = this.triggerDeath({
          nickname: cleanName,
          action,
          cause: 'direct_kill',
          at: now,
        });
      }
    }

    this.persistSoon();

    return {
      ok: true,
      diedEvent,
      event: {
        effect: action,
        faction: actionMeta.faction,
        nickname: cleanName,
        hatType: action === 'hat' ? cleanHat : null,
        deltaSeconds,
        shieldOutcome,
        isSimulated,
        feedItem,
      },
    };
  }

  tick() {
    const now = Date.now();

    if (this.state.status === 'alive') {
      this.cleanupExpiredStatuses(now);
      this.state.remainingSeconds = Math.max(0, this.state.remainingSeconds - 1);
      this.state.totalLifespanSeconds += 1;

      if (this.state.remainingSeconds <= 0) {
        const killerInfo = this.state.lastDamageDealer
          ? { ...this.state.lastDamageDealer, cause: 'bled_out', at: now }
          : { nickname: 'Time Itself', action: 'neglect', cause: 'neglect', at: now };
        const diedEvent = this.triggerDeath(killerInfo);
        return { type: 'died', diedEvent };
      }

      // Periodically persist every 15 seconds while alive
      if (now - this.lastPersistTick > 15000) {
        this.lastPersistTick = now;
        this.persistSoon();
      }

      return { type: 'tick' };
    }

    // Cemetery mode: check if countdown elapsed to hatch next Season
    if (this.state.status === 'dead' && this.state.nextSeasonAt && now >= this.state.nextSeasonAt) {
      const hatchedEvent = this.startNextSeason();
      return { type: 'hatched', hatchedEvent };
    }

    return { type: 'cemetery_tick' };
  }

  triggerDeath(killerInfo) {
    const now = Date.now();
    this.state.status = 'dead';
    this.state.remainingSeconds = 0;
    this.state.diedAt = now;
    this.state.nextSeasonAt = now + config.seasonCooldownSeconds * 1000;
    this.state.poisonUntil = null;
    this.state.shield = {
      active: false,
      fullBlockAvailable: false,
      expiresAt: null,
      activatedBy: null,
    };
    this.state.finalBlowKiller = {
      nickname: killerInfo?.nickname || 'Time Itself',
      action: killerInfo?.action || 'neglect',
      cause: killerInfo?.cause || 'neglect',
      at: now,
    };

    const feedItem = this.pushFeedItem({
      type: 'death',
      faction: 'system',
      nickname: this.state.finalBlowKiller.nickname,
      message: `🪦 ${this.state.creature.name} (Season #${this.state.season}) has perished! Final blow by ${this.state.finalBlowKiller.nickname}.`,
      deltaSeconds: 0,
      meta: { finalBlowKiller: this.state.finalBlowKiller },
    });

    const archive = {
      season: this.state.season,
      creatureName: this.state.creature.name,
      species: this.state.creature.species,
      epitaph: this.state.creature.epitaph,
      palette: this.state.creature.palette,
      bornAt: this.state.bornAt,
      diedAt: now,
      totalLifespanSeconds: this.state.totalLifespanSeconds,
      tugOfWar: { ...this.state.tugOfWar },
      finalBlowKiller: { ...this.state.finalBlowKiller },
      topHero: sortLeaderboard(this.state.heroes, 'totalSecondsAdded')[0] || null,
      topKiller: sortLeaderboard(this.state.killers, 'totalSecondsRemoved')[0] || null,
    };

    this.state.seasonHistory = [
      archive,
      ...this.state.seasonHistory.filter((s) => s.season !== archive.season),
    ].slice(0, GAME_CONSTANTS.SEASON_HISTORY_MAX);

    this.store.saveSeasonArchive(archive);
    this.persistNow();

    return {
      season: this.state.season,
      creatureName: this.state.creature.name,
      finalBlowKiller: this.state.finalBlowKiller,
      totalLifespanSeconds: this.state.totalLifespanSeconds,
      feedItem,
    };
  }

  startNextSeason() {
    const nextSeasonNumber = this.state.season + 1;
    const history = this.state.seasonHistory;
    this.state = createInitialState(nextSeasonNumber, history);
    this.persistNow();
    return {
      season: this.state.season,
      creature: this.state.creature,
      feedItem: this.state.battleFeed[0],
    };
  }

  devSetTimer(seconds) {
    if (this.state.status !== 'alive') {
      return { ok: false, error: 'Creature is dead. Hatch next season first.' };
    }
    const clamped = Math.max(0, Math.min(GAME_CONSTANTS.MAX_LIFE_SECONDS, Math.floor(Number(seconds) || 0)));
    this.state.remainingSeconds = clamped;
    this.pushFeedItem({
      type: 'system',
      faction: 'system',
      nickname: 'DEV',
      message: `🛠️ [DEV] Timer set to ${Math.floor(clamped / 60)}:${String(clamped % 60).padStart(2, '0')}.`,
      deltaSeconds: 0,
    });
    if (clamped === 0) {
      const diedEvent = this.triggerDeath({
        nickname: this.state.lastDamageDealer?.nickname || 'Dev Grim Reaper',
        action: this.state.lastDamageDealer?.action || 'volcano',
        cause: 'dev_test',
      });
      return { ok: true, diedEvent };
    }
    this.persistSoon();
    return { ok: true };
  }

  devKill(killerNickname) {
    if (this.state.status !== 'alive') {
      return { ok: false, error: 'Creature is already in the Cemetery.' };
    }
    const cleanName = sanitizeNickname(killerNickname || 'DevKiller666');
    this.recordKiller(cleanName, 1, this.state.remainingSeconds);
    this.state.tugOfWar.evilUsd = Number((this.state.tugOfWar.evilUsd + 1).toFixed(2));
    this.state.remainingSeconds = 0;
    const diedEvent = this.triggerDeath({
      nickname: cleanName,
      action: 'volcano',
      cause: 'dev_kill',
    });
    return { ok: true, diedEvent };
  }

  devResetFeedCooldowns() {
    this.feedCooldowns.clear();
    return { ok: true };
  }

  getClientState(onlineCount = 1) {
    const now = Date.now();
    this.cleanupExpiredStatuses(now);

    const shieldRemainingSeconds =
      this.state.shield.active && this.state.shield.expiresAt
        ? Math.max(0, Math.ceil((this.state.shield.expiresAt - now) / 1000))
        : 0;

    const poisonRemainingSeconds = this.state.poisonUntil
      ? Math.max(0, Math.ceil((this.state.poisonUntil - now) / 1000))
      : 0;

    const nextSeasonRemainingSeconds =
      this.state.status === 'dead' && this.state.nextSeasonAt
        ? Math.max(0, Math.ceil((this.state.nextSeasonAt - now) / 1000))
        : 0;

    return {
      season: this.state.season,
      creature: this.state.creature,
      status: this.state.status,
      remainingSeconds: this.state.remainingSeconds,
      maxLifeSeconds: GAME_CONSTANTS.MAX_LIFE_SECONDS,
      bornAt: this.state.bornAt,
      diedAt: this.state.diedAt,
      nextSeasonAt: this.state.nextSeasonAt,
      nextSeasonRemainingSeconds,
      totalLifespanSeconds: this.state.totalLifespanSeconds,
      hat: this.state.hat,
      shield: {
        active: shieldRemainingSeconds > 0,
        fullBlockAvailable: shieldRemainingSeconds > 0 && this.state.shield.fullBlockAvailable,
        remainingSeconds: shieldRemainingSeconds,
        activatedBy: shieldRemainingSeconds > 0 ? this.state.shield.activatedBy : null,
      },
      poisoned: poisonRemainingSeconds > 0,
      poisonRemainingSeconds,
      tugOfWar: this.state.tugOfWar,
      hallOfHeroes: sortLeaderboard(this.state.heroes, 'totalSecondsAdded'),
      mostWantedKillers: sortLeaderboard(this.state.killers, 'totalSecondsRemoved'),
      finalBlowKiller: this.state.finalBlowKiller,
      battleFeed: this.state.battleFeed,
      seasonHistory: this.state.seasonHistory,
      onlineCount,
      serverTime: now,
      devModeEnabled: config.enableDevMode,
      storageMode: this.store.mode,
    };
  }
}
