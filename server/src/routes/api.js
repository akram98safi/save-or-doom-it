import crypto from 'crypto';
import express from 'express';
import { ACTIONS, HAT_META, NETWORKS } from '../config.js';
import { createInvoice } from '../payments/cryptoProviders.js';
import { sanitizeHatType, sanitizeNickname } from '../utils/sanitize.js';

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

export function createApiRouter({ gameEngine, store, io, getOnlineCount }) {
  const router = express.Router();

  router.get('/health', (_req, res) => {
    const s = gameEngine.state;
    res.json({
      ok: true,
      storage: store.mode,
      season: s.season,
      creature: s.creature.name,
      status: s.status,
      remainingSeconds: s.remainingSeconds,
      onlineCount: getOnlineCount(),
    });
  });

  router.get('/meta', (_req, res) => {
    res.json({
      actions: ACTIONS,
      networks: NETWORKS,
      hats: HAT_META,
    });
  });

  router.get('/state', (req, res) => {
    const ip = getClientIp(req);
    const clientId = String(req.headers['x-client-id'] || '').slice(0, 80);
    const state = gameEngine.getClientState(getOnlineCount());
    res.json({
      ...state,
      feedCooldownRemaining: gameEngine.getFeedCooldownRemaining(ip, clientId),
    });
  });

  router.post('/feed', (req, res) => {
    const ip = getClientIp(req);
    const clientId = String(req.headers['x-client-id'] || req.body?.clientId || '').slice(0, 80);
    const nickname = req.body?.nickname || 'Kind Stranger';

    const result = gameEngine.applyFeed({ ip, clientId, nickname });
    if (!result.ok) {
      return res.status(result.status || 400).json({
        ok: false,
        error: result.error,
        retryAfterSeconds: result.retryAfterSeconds || 0,
      });
    }

    const updatedState = gameEngine.getClientState(getOnlineCount());
    io.emit('action:performed', result.event);
    io.emit('state:update', updatedState);

    return res.json({
      ok: true,
      deltaSeconds: result.deltaSeconds,
      feedCooldownRemaining: gameEngine.getFeedCooldownRemaining(ip, clientId),
      state: updatedState,
    });
  });

  router.post('/payments/create', async (req, res) => {
    try {
      if (gameEngine.state.status !== 'alive') {
        return res.status(400).json({
          ok: false,
          error: 'The creature is currently in the Cemetery. Wait for the next season!',
        });
      }

      const action = String(req.body?.action || '').trim().toLowerCase();
      if (!ACTIONS[action]) {
        return res.status(400).json({ ok: false, error: 'Invalid action selected.' });
      }

      const rawNetwork = String(req.body?.network || 'TON').trim().toUpperCase();
      const network = NETWORKS[rawNetwork] ? rawNetwork : 'TON';
      const nickname = sanitizeNickname(req.body?.nickname || 'Anonymous');
      const hatType = action === 'hat' ? sanitizeHatType(req.body?.hatType) : null;

      const orderId = `sodi_${gameEngine.state.season}_${Date.now()}_${crypto
        .randomBytes(4)
        .toString('hex')}`;

      const invoice = await createInvoice({
        orderId,
        action,
        network,
        nickname,
        hatType,
      });

      const order = {
        orderId,
        action,
        network,
        nickname,
        hatType,
        amountUsd: ACTIONS[action].priceUsd,
        status: 'pending',
        provider: invoice.provider,
        invoiceMeta: invoice,
        createdAtMs: Date.now(),
        processedAtMs: null,
      };

      await store.savePendingOrder(order);

      return res.json({
        ok: true,
        order: {
          orderId: order.orderId,
          action: order.action,
          network: order.network,
          nickname: order.nickname,
          hatType: order.hatType,
          amountUsd: order.amountUsd,
          status: order.status,
          provider: order.provider,
        },
        invoice,
      });
    } catch (err) {
      console.error('[Payments] Failed to create invoice:', err);
      return res.status(500).json({ ok: false, error: 'Could not create payment invoice.' });
    }
  });

  return router;
}
