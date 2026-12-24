import crypto from 'crypto';
import express from 'express';
import { ACTIONS, NETWORKS, config } from '../config.js';
import { sanitizeHatType, sanitizeNickname } from '../utils/sanitize.js';

export function createDevRouter({ gameEngine, store, io, getOnlineCount }) {
  const router = express.Router();

  // Strictly block all dev endpoints when ENABLE_DEV_MODE is false
  router.use((_req, res, next) => {
    if (!config.enableDevMode) {
      return res.status(403).json({
        ok: false,
        error: 'Dev Test Mode is disabled in this environment.',
      });
    }
    return next();
  });

  router.post('/simulate-payment', async (req, res) => {
    const { orderId } = req.body || {};

    let action;
    let nickname;
    let hatType;
    let network;
    let amountUsd = 1;
    let resolvedOrderId = orderId || null;

    if (orderId) {
      const existing = await store.getOrder(orderId);
      if (!existing) {
        return res.status(404).json({ ok: false, error: 'Order not found.' });
      }
      if (existing.status === 'processed') {
        return res.status(200).json({
          ok: true,
          idempotent: true,
          orderId,
          state: gameEngine.getClientState(getOnlineCount()),
        });
      }
      action = existing.action;
      nickname = existing.nickname;
      hatType = existing.hatType || 'crown';
      network = existing.network || 'TON';
      amountUsd = existing.amountUsd || 1;
    } else {
      action = String(req.body?.action || '').trim().toLowerCase();
      if (!ACTIONS[action]) {
        return res.status(400).json({ ok: false, error: 'Invalid action.' });
      }
      const rawNetwork = String(req.body?.network || 'TON').trim().toUpperCase();
      network = NETWORKS[rawNetwork] ? rawNetwork : 'TON';
      nickname = sanitizeNickname(req.body?.nickname || 'TestPlayer');
      hatType = action === 'hat' ? sanitizeHatType(req.body?.hatType) : 'crown';
      resolvedOrderId = `sim_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    }

    const result = gameEngine.applyPaidAction({
      action,
      nickname,
      hatType,
      amountUsd,
      network,
      orderId: resolvedOrderId,
      isSimulated: true,
    });

    if (!result.ok) {
      return res.status(result.status || 400).json({ ok: false, error: result.error });
    }

    await store.markOrderProcessed(resolvedOrderId, {
      provider: 'dev_simulator',
      applied: true,
    });

    const updatedState = gameEngine.getClientState(getOnlineCount());
    io.emit('action:performed', result.event);
    if (result.diedEvent) {
      io.emit('creature:died', result.diedEvent);
    }
    io.emit('order:confirmed', {
      orderId: resolvedOrderId,
      action,
      nickname,
      isSimulated: true,
      event: result.event,
    });
    io.emit('state:update', updatedState);

    return res.json({
      ok: true,
      orderId: resolvedOrderId,
      event: result.event,
      diedEvent: result.diedEvent || null,
      state: updatedState,
    });
  });

  router.post('/timer', (req, res) => {
    const { seconds } = req.body || {};
    const result = gameEngine.devSetTimer(seconds);
    if (!result.ok) {
      return res.status(400).json(result);
    }
    const updatedState = gameEngine.getClientState(getOnlineCount());
    if (result.diedEvent) {
      io.emit('creature:died', result.diedEvent);
    }
    io.emit('state:update', updatedState);
    return res.json({ ok: true, state: updatedState });
  });

  router.post('/kill', (req, res) => {
    const { nickname } = req.body || {};
    const result = gameEngine.devKill(nickname);
    if (!result.ok) {
      return res.status(400).json(result);
    }
    const updatedState = gameEngine.getClientState(getOnlineCount());
    io.emit('creature:died', result.diedEvent);
    io.emit('state:update', updatedState);
    return res.json({ ok: true, diedEvent: result.diedEvent, state: updatedState });
  });

  router.post('/next-season', (_req, res) => {
    const hatchedEvent = gameEngine.startNextSeason();
    const updatedState = gameEngine.getClientState(getOnlineCount());
    io.emit('season:hatched', hatchedEvent);
    io.emit('state:update', updatedState);
    return res.json({ ok: true, hatchedEvent, state: updatedState });
  });

  router.post('/reset-feed', (_req, res) => {
    gameEngine.devResetFeedCooldowns();
    return res.json({ ok: true, feedCooldownRemaining: 0 });
  });

  return router;
}
