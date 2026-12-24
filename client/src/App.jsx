import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ActionDeck from './components/ActionDeck';
import BattleFeed from './components/BattleFeed';
import CemeteryView from './components/CemeteryView';
import CountdownTimer from './components/CountdownTimer';
import CreatureStage from './components/CreatureStage';
import DevToolbar from './components/DevToolbar';
import PaymentModal from './components/PaymentModal';
import TopHud from './components/TopHud';
import TugOfWarBar from './components/TugOfWarBar';
import { api } from './lib/api';
import { getSocket } from './lib/socket';
import { soundEngine } from './lib/soundEngine';

const FIRE_PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${4 + (i * 5.2) % 92}%`,
  delay: `${(i % 6) * 0.14}s`,
  duration: `${1.05 + (i % 4) * 0.22}s`,
  emoji: i % 3 === 0 ? '🔥' : i % 3 === 1 ? '☄️' : '🌋',
}));

export default function App() {
  const [gameState, setGameState] = useState(null);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [nickname, setNickname] = useState(() => {
    try {
      return localStorage.getItem('sodi_nickname') || '';
    } catch {
      return '';
    }
  });
  const [muted, setMuted] = useState(() => soundEngine.isMuted());
  const [devPanelOpen, setDevPanelOpen] = useState(true);

  const [feedCooldownRemaining, setFeedCooldownRemaining] = useState(0);
  const [feeding, setFeeding] = useState(false);
  const [hatching, setHatching] = useState(false);

  const [selectedAction, setSelectedAction] = useState(null);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [toast, setToast] = useState(null);

  // Live visual FX triggers
  const [shakeKey, setShakeKey] = useState(0);
  const [fireRainKey, setFireRainKey] = useState(0);
  const [activeEffects, setActiveEffects] = useState({});
  const [floatingDeltas, setFloatingDeltas] = useState([]);
  const [isDying, setIsDying] = useState(false);

  const deathTimeoutRef = useRef(null);

  const showToast = useCallback((message, tone = 'info') => {
    const id = Date.now();
    setToast({ id, message, tone });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  }, []);

  const pushFloatingDelta = useCallback((text, className) => {
    const id = `${Date.now()}_${Math.random()}`;
    setFloatingDeltas((prev) => [...prev.slice(-4), { id, text, className }]);
    setTimeout(() => {
      setFloatingDeltas((prev) => prev.filter((item) => item.id !== id));
    }, 2000);
  }, []);

  const triggerEffect = useCallback((effectName, durationMs = 2000) => {
    const stamp = Date.now();
    setActiveEffects((prev) => ({ ...prev, [effectName]: stamp }));
    setTimeout(() => {
      setActiveEffects((prev) => {
        if (prev[effectName] !== stamp) return prev;
        const copy = { ...prev };
        delete copy[effectName];
        return copy;
      });
    }, durationMs);
  }, []);

  // Persist nickname
  useEffect(() => {
    try {
      localStorage.setItem('sodi_nickname', nickname);
    } catch {
      // ignore
    }
  }, [nickname]);

  // Initial REST fetch (for feed cooldown + immediate state)
  const fetchInitialState = useCallback(async () => {
    try {
      const data = await api.getState();
      setGameState(data);
      setFeedCooldownRemaining(data.feedCooldownRemaining || 0);
      setLoadError('');
    } catch (err) {
      setLoadError(err.message || 'Unable to connect to the Save or Doom It server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInitialState();
  }, [fetchInitialState]);

  // Local countdown for the free feed button cooldown
  useEffect(() => {
    if (feedCooldownRemaining <= 0) return undefined;
    const id = setInterval(() => {
      setFeedCooldownRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [feedCooldownRemaining > 0]);

  // Socket.io real-time sync
  useEffect(() => {
    const socket = getSocket();

    const onConnect = () => {
      setConnected(true);
      fetchInitialState();
    };
    const onDisconnect = () => setConnected(false);

    const onStateSync = (state) => {
      setGameState(state);
      setLoading(false);
      setLoadError('');
    };

    const onStateUpdate = (state) => {
      setGameState((prev) => {
        // Hold brief death transition animation before revealing Cemetery
        if (prev?.status === 'alive' && state.status === 'dead') {
          setIsDying(true);
          if (deathTimeoutRef.current) clearTimeout(deathTimeoutRef.current);
          deathTimeoutRef.current = setTimeout(() => {
            setIsDying(false);
            setGameState(state);
          }, 1900);
          return prev;
        }
        return state;
      });
    };

    const onTimerTick = (tick) => {
      setGameState((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          status: tick.status,
          remainingSeconds: tick.remainingSeconds,
          totalLifespanSeconds: tick.totalLifespanSeconds,
          nextSeasonRemainingSeconds: tick.nextSeasonRemainingSeconds,
          shield: tick.shield,
          poisoned: tick.poisoned,
          poisonRemainingSeconds: tick.poisonRemainingSeconds,
          onlineCount: tick.onlineCount,
        };
      });
    };

    const onPresence = ({ onlineCount }) => {
      setGameState((prev) => (prev ? { ...prev, onlineCount } : prev));
    };

    const onActionPerformed = (evt) => {
      const { effect, deltaSeconds, shieldOutcome } = evt || {};

      if (effect === 'feed') {
        soundEngine.playFeed();
        triggerEffect('feed', 1800);
        pushFloatingDelta(
          deltaSeconds > 0 ? '+1:00' : 'FULL!',
          'border-emerald-300/60 bg-emerald-500/25 text-emerald-200'
        );
      } else if (effect === 'elixir') {
        soundEngine.playElixir();
        triggerEffect('elixir', 2000);
        pushFloatingDelta(
          `+${Math.round(deltaSeconds / 60)}:00`,
          'border-amber-300/70 bg-amber-500/30 text-amber-100'
        );
      } else if (effect === 'shield') {
        soundEngine.playShield();
        pushFloatingDelta(
          'SHIELD UP!',
          'border-cyan-300/70 bg-cyan-500/30 text-cyan-100'
        );
      } else if (effect === 'hat') {
        soundEngine.playHat();
        pushFloatingDelta(
          'NEW DRIP!',
          'border-fuchsia-300/70 bg-fuchsia-500/30 text-fuchsia-100'
        );
      } else if (effect === 'volcano') {
        if (shieldOutcome === 'blocked') {
          soundEngine.playShieldBlock();
          triggerEffect('shieldBlock', 900);
          pushFloatingDelta(
            'BLOCKED!',
            'border-cyan-300/80 bg-cyan-500/35 text-cyan-100'
          );
        } else {
          soundEngine.playVolcano();
          setShakeKey((k) => k + 1);
          setFireRainKey((k) => k + 1);
          if (shieldOutcome === 'reduced') {
            triggerEffect('shieldBlock', 900);
          }
          pushFloatingDelta(
            `${Math.round(deltaSeconds / 60)}:00${shieldOutcome === 'reduced' ? ' (50%)' : ''}`,
            'border-orange-300/70 bg-rose-600/40 text-orange-100'
          );
        }
      } else if (effect === 'poison') {
        if (shieldOutcome === 'blocked') {
          soundEngine.playShieldBlock();
          triggerEffect('shieldBlock', 900);
          pushFloatingDelta(
            'BLOCKED!',
            'border-cyan-300/80 bg-cyan-500/35 text-cyan-100'
          );
        } else {
          soundEngine.playPoison();
          if (shieldOutcome === 'reduced') {
            triggerEffect('shieldBlock', 900);
          }
          pushFloatingDelta(
            `${Math.round(deltaSeconds / 60)}:00 ☠️`,
            'border-lime-300/70 bg-lime-600/40 text-lime-100'
          );
        }
      }
    };

    const onCreatureDied = () => {
      soundEngine.playDeath();
      setSelectedAction(null);
    };

    const onSeasonHatched = (evt) => {
      soundEngine.playHatch();
      setIsDying(false);
      showToast(`🐣 Season #${evt.season} hatched! Meet ${evt.creature?.name}!`, 'good');
    };

    const onOrderConfirmed = (payload) => {
      setConfirmedOrder(payload);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('state:sync', onStateSync);
    socket.on('state:update', onStateUpdate);
    socket.on('timer:tick', onTimerTick);
    socket.on('presence:update', onPresence);
    socket.on('action:performed', onActionPerformed);
    socket.on('creature:died', onCreatureDied);
    socket.on('season:hatched', onSeasonHatched);
    socket.on('order:confirmed', onOrderConfirmed);

    if (socket.connected) setConnected(true);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('state:sync', onStateSync);
      socket.off('state:update', onStateUpdate);
      socket.off('timer:tick', onTimerTick);
      socket.off('presence:update', onPresence);
      socket.off('action:performed', onActionPerformed);
      socket.off('creature:died', onCreatureDied);
      socket.off('season:hatched', onSeasonHatched);
      socket.off('order:confirmed', onOrderConfirmed);
      if (deathTimeoutRef.current) clearTimeout(deathTimeoutRef.current);
    };
  }, [fetchInitialState, pushFloatingDelta, showToast, triggerEffect]);

  // Subtle heartbeat sound when creature is in critical (< 10m) state
  const isCritical =
    gameState?.status === 'alive' && gameState.remainingSeconds > 0 && gameState.remainingSeconds <= 600;

  useEffect(() => {
    if (!isCritical || muted) return undefined;
    const id = setInterval(() => {
      soundEngine.playHeartbeat();
    }, 2400);
    return () => clearInterval(id);
  }, [isCritical, muted]);

  // Clear fire rain particles after animation finishes
  const showFireRain = useMemo(() => fireRainKey > 0, [fireRainKey]);
  useEffect(() => {
    if (!fireRainKey) return undefined;
    const id = setTimeout(() => setFireRainKey(0), 2100);
    return () => clearTimeout(id);
  }, [fireRainKey]);

  // Clear screen shake class after animation completes
  const isShaking = shakeKey > 0;
  useEffect(() => {
    if (!shakeKey) return undefined;
    const id = setTimeout(() => setShakeKey(0), 750);
    return () => clearTimeout(id);
  }, [shakeKey]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
    if (!next) soundEngine.unlock();
  };

  const handleFeed = async () => {
    soundEngine.unlock();
    setFeeding(true);
    try {
      const res = await api.feed(nickname.trim() || 'Kind Stranger');
      setFeedCooldownRemaining(res.feedCooldownRemaining || 3600);
      showToast('🍎 You fed the creature (+1m)! Thank you, hero.', 'good');
    } catch (err) {
      if (err.data?.retryAfterSeconds) {
        setFeedCooldownRemaining(err.data.retryAfterSeconds);
      }
      showToast(err.message || 'Could not feed right now.', 'error');
    } finally {
      setFeeding(false);
    }
  };

  const handleDevSetTimer = async (seconds) => {
    try {
      await api.devSetTimer(seconds);
      showToast(`Dev timer set to ${Math.floor(seconds / 60)}m ${seconds % 60}s`, 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDevKill = async () => {
    try {
      await api.devKill(nickname.trim() || 'DevKiller666');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleHatchNextSeason = async () => {
    setHatching(true);
    try {
      await api.devNextSeason();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setHatching(false);
    }
  };

  const handleDevResetFeed = async () => {
    try {
      await api.devResetFeed();
      setFeedCooldownRemaining(0);
      showToast('Feed cooldown cleared!', 'good');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div
      key={isShaking ? `shake-${shakeKey}` : 'steady'}
      className={`relative min-h-screen overflow-x-hidden ${isShaking ? 'anim-screen-shake' : ''}`}
    >
      {/* Pulsing Red Heartbeat Vignette in Critical (<10m) state */}
      {isCritical && (
        <div className="anim-heartbeat-vignette pointer-events-none fixed inset-0 z-40" />
      )}

      {/* Global Volcano Fire Rain Overlay */}
      {showFireRain && (
        <div key={`fire-${fireRainKey}`} className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
          {FIRE_PARTICLES.map((p) => (
            <span
              key={p.id}
              className="absolute -top-8 text-2xl sm:text-3xl"
              style={{
                left: p.left,
                animation: `fire-rain ${p.duration} linear forwards`,
                animationDelay: p.delay,
              }}
            >
              {p.emoji}
            </span>
          ))}
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="pointer-events-none fixed bottom-5 left-1/2 z-50 -translate-x-1/2 px-4">
          <div
            className={`rounded-full border px-4 py-2 text-xs font-bold shadow-2xl backdrop-blur-md ${
              toast.tone === 'good'
                ? 'border-emerald-400/50 bg-emerald-950/90 text-emerald-100'
                : toast.tone === 'error'
                ? 'border-rose-400/50 bg-rose-950/90 text-rose-100'
                : 'border-sky-400/40 bg-slate-900/90 text-slate-100'
            }`}
          >
            {toast.message}
          </div>
        </div>
      )}

      <TopHud
        state={gameState}
        connected={connected}
        muted={muted}
        onToggleMute={handleToggleMute}
        devPanelOpen={devPanelOpen}
        onToggleDevPanel={() => setDevPanelOpen((v) => !v)}
      />

      {gameState?.devModeEnabled && devPanelOpen && (
        <DevToolbar
          status={gameState.status}
          onSetTimer={handleDevSetTimer}
          onKill={handleDevKill}
          onNextSeason={handleHatchNextSeason}
          onResetFeed={handleDevResetFeed}
        />
      )}

      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        {loading ? (
          <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-slate-300">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-400/25 border-t-emerald-400" />
            <p className="text-sm font-medium">Connecting to the world&apos;s only digital pet...</p>
          </div>
        ) : loadError && !gameState ? (
          <div className="mx-auto mt-16 max-w-md rounded-3xl border border-rose-500/35 bg-rose-950/30 p-6 text-center">
            <h2 className="text-lg font-bold text-rose-200">Server Offline</h2>
            <p className="mt-2 text-xs text-slate-300">{loadError}</p>
            <button
              type="button"
              onClick={fetchInitialState}
              className="mt-4 rounded-xl bg-white/15 px-4 py-2 text-xs font-bold text-white hover:bg-white/25"
            >
              Retry Connection
            </button>
          </div>
        ) : gameState.status === 'dead' && !isDying ? (
          <CemeteryView
            state={gameState}
            onHatchNextSeason={handleHatchNextSeason}
            hatching={hatching}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left / Centerpiece Arena */}
            <div className="space-y-5 lg:col-span-8">
              <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.05] to-black/30 px-4 pb-6 pt-6 shadow-2xl backdrop-blur-sm sm:px-8">
                <div className="mb-1 text-center text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
                  {gameState.creature?.name} • {gameState.creature?.species}
                </div>

                <CountdownTimer
                  remainingSeconds={gameState.remainingSeconds}
                  maxLifeSeconds={gameState.maxLifeSeconds}
                  shield={gameState.shield}
                  poisoned={gameState.poisoned}
                  poisonRemainingSeconds={gameState.poisonRemainingSeconds}
                  floatingDeltas={floatingDeltas}
                />

                <CreatureStage
                  creature={gameState.creature}
                  remainingSeconds={gameState.remainingSeconds}
                  hat={gameState.hat}
                  shield={gameState.shield}
                  poisoned={gameState.poisoned}
                  activeEffects={activeEffects}
                  isDying={isDying}
                />
              </div>

              <TugOfWarBar tugOfWar={gameState.tugOfWar} />

              <ActionDeck
                onFeed={handleFeed}
                feeding={feeding}
                feedCooldownRemaining={feedCooldownRemaining}
                isAtMaxLife={gameState.remainingSeconds >= gameState.maxLifeSeconds}
                onSelectAction={(actionId) => {
                  soundEngine.unlock();
                  setConfirmedOrder(null);
                  setSelectedAction(actionId);
                }}
                disabled={isDying}
              />
            </div>

            {/* Right Column: Live Battle Feed */}
            <div className="lg:col-span-4">
              <BattleFeed items={gameState.battleFeed} />
            </div>
          </div>
        )}
      </main>

      {/* $1 Crypto Payment Modal */}
      {selectedAction && (
        <PaymentModal
          actionId={selectedAction}
          nickname={nickname}
          onNicknameChange={setNickname}
          devModeEnabled={Boolean(gameState?.devModeEnabled)}
          confirmedOrder={confirmedOrder}
          onClose={() => {
            setSelectedAction(null);
            setConfirmedOrder(null);
          }}
        />
      )}
    </div>
  );
}
