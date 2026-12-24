import express from 'express';
import { verifyWebhook } from '../payments/cryptoProviders.js';

export function createWebhookRouter({ gameEngine, store, io, getOnlineCount }) {
  const router = express.Router();

  /**
   * POST /api/webhooks/crypto?provider=oxapay|cryptomus
   * Verifies merchant HMAC/MD5 signature, guarantees idempotency per orderId,
   * applies the paid Team Good/Evil action, and broadcasts in real time.
   */
  router.post('/crypto', async (req, res) => {
    try {
      const provider = String(req.query.provider || req.body?.provider || '').toLowerCase() || undefined;
      const verification = verifyWebhook({
        provider,
        headers: req.headers,
        body: req.body,
        rawBody: req.rawBody,
      });

      if (!verification.valid) {
        console.warn('[Webhook] Rejected invalid webhook:', verification.reason);
        return res.status(401).json({ ok: false, error: verification.reason });
      }

      if (!verification.paid) {
        return res.status(200).json({
          ok: true,
          ignored: true,
          reason: verification.reason,
        });
      }

      const { orderId } = verification;
      if (!orderId) {
        return res.status(400).json({ ok: false, error: 'Missing orderId in webhook payload.' });
      }

      const order = await store.getOrder(orderId);
      if (!order) {
        return res.status(404).json({ ok: false, error: `Unknown orderId: ${orderId}` });
      }

      // Idempotency guard: never apply the same paid order twice
      if (order.status === 'processed') {
        return res.status(200).json({
          ok: true,
          idempotent: true,
          orderId,
          message: 'Order already processed.',
        });
      }

      const result = gameEngine.applyPaidAction({
        action: order.action,
        nickname: order.nickname,
        hatType: order.hatType || 'crown',
        amountUsd: order.amountUsd || 1,
        network: order.network || 'TON',
        orderId,
        isSimulated: false,
      });

      await store.markOrderProcessed(orderId, {
        provider: verification.provider,
        applied: result.ok,
        error: result.ok ? null : result.error,
      });

      const updatedState = gameEngine.getClientState(getOnlineCount());

      if (result.ok) {
        io.emit('action:performed', result.event);
        if (result.diedEvent) {
          io.emit('creature:died', result.diedEvent);
        }
        io.emit('order:confirmed', {
          orderId,
          action: order.action,
          nickname: order.nickname,
          event: result.event,
        });
        io.emit('state:update', updatedState);
      }

      return res.status(200).json({
        ok: true,
        orderId,
        applied: result.ok,
        event: result.event || null,
      });
    } catch (err) {
      console.error('[Webhook] Error processing crypto webhook:', err);
      return res.status(500).json({ ok: false, error: 'Webhook processing error.' });
    }
  });

  return router;
}
