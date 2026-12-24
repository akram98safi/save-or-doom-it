import crypto from 'crypto';
import { NETWORKS, config } from '../config.js';

function timingSafeHexEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a.toLowerCase(), 'utf8');
  const bufB = Buffer.from(b.toLowerCase(), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Creates a crypto invoice via OxaPay, Cryptomus, or falls back to a clean
 * sandbox invoice when live merchant keys are not configured.
 */
export async function createInvoice({ orderId, action, network, nickname, hatType }) {
  const networkMeta = NETWORKS[network] || NETWORKS.TON;
  const provider = config.cryptoProvider;

  // --- OxaPay Integration ---
  if (provider === 'oxapay' && config.oxapayApiKey) {
    try {
      const response = await fetch('https://api.oxapay.com/merchants/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          merchant: config.oxapayApiKey,
          amount: 1,
          currency: 'USD',
          lifeTime: 30,
          feePaidByPayer: 0,
          underPaidCover: 2,
          callbackUrl: `${config.publicBackendUrl}/api/webhooks/crypto?provider=oxapay`,
          returnUrl: `${config.publicFrontendUrl}/?order=${encodeURIComponent(orderId)}`,
          description: `Save or Doom It — ${action} by ${nickname}${hatType ? ` (${hatType})` : ''}`,
          orderId,
          email: '',
        }),
      });
      const data = await response.json();
      if (data && Number(data.result) === 100 && data.payLink) {
        return {
          provider: 'oxapay',
          live: true,
          payUrl: data.payLink,
          trackId: String(data.trackId || ''),
          network: networkMeta.id,
          amountUsd: 1,
        };
      }
      console.warn('[Crypto] OxaPay returned non-100 response:', data);
    } catch (err) {
      console.warn('[Crypto] OxaPay invoice creation failed:', err.message);
    }
  }

  // --- Cryptomus Integration ---
  if (provider === 'cryptomus' && config.cryptomusMerchantId && config.cryptomusPaymentKey) {
    try {
      const payload = {
        amount: '1.00',
        currency: 'USD',
        order_id: orderId,
        network: networkMeta.id === 'SOL' ? 'sol' : networkMeta.id.toLowerCase(),
        to_currency: 'USDT',
        url_return: `${config.publicFrontendUrl}/?order=${encodeURIComponent(orderId)}`,
        url_callback: `${config.publicBackendUrl}/api/webhooks/crypto?provider=cryptomus`,
        lifetime: 1800,
      };
      const encoded = Buffer.from(JSON.stringify(payload)).toString('base64');
      const sign = crypto
        .createHash('md5')
        .update(encoded + config.cryptomusPaymentKey)
        .digest('hex');

      const response = await fetch('https://api.cryptomus.com/v1/payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          merchant: config.cryptomusMerchantId,
          sign,
        },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (data?.result?.url) {
        return {
          provider: 'cryptomus',
          live: true,
          payUrl: data.result.url,
          uuid: data.result.uuid,
          network: networkMeta.id,
          amountUsd: 1,
        };
      }
      console.warn('[Crypto] Cryptomus returned unexpected response:', data);
    } catch (err) {
      console.warn('[Crypto] Cryptomus invoice creation failed:', err.message);
    }
  }

  // --- Sandbox / Free-Tier Demo Fallback ---
  return {
    provider: 'sandbox',
    live: false,
    payUrl: null,
    network: networkMeta.id,
    networkLabel: networkMeta.label,
    depositAddress: networkMeta.demoAddress,
    amountUsd: 1,
    amountUsdt: '1.00',
    qrPayload: `${networkMeta.id.toLowerCase()}:${networkMeta.demoAddress}?amount=1.00&memo=${orderId}`,
    message:
      'Live crypto gateway keys are not set yet. Use Dev Test Mode below to simulate instant confirmation, or configure OXAPAY_MERCHANT_API_KEY / CRYPTOMUS keys in server/.env.',
  };
}

/**
 * Verifies inbound webhook signatures from OxaPay (HMAC-SHA512) or Cryptomus (MD5).
 */
export function verifyWebhook({ provider, headers, body, rawBody }) {
  const normalized = (provider || config.cryptoProvider || '').toLowerCase();

  if (normalized === 'oxapay') {
    const apiKey = process.env.OXAPAY_MERCHANT_API_KEY || config.oxapayApiKey;
    if (!apiKey) {
      return { valid: false, paid: false, reason: 'OxaPay merchant key not configured on server' };
    }
    const receivedHmac = headers['hmac'] || headers['x-oxapay-hmac'] || '';
    const expectedHmac = crypto
      .createHmac('sha512', apiKey)
      .update(rawBody || JSON.stringify(body))
      .digest('hex');

    if (!timingSafeHexEqual(receivedHmac, expectedHmac)) {
      return { valid: false, paid: false, reason: 'Invalid OxaPay HMAC signature' };
    }

    const paid = String(body?.status || '').toLowerCase() === 'paid' && Number(body?.amount || 0) >= 0.99;
    return {
      valid: true,
      paid,
      orderId: body?.orderId || body?.order_id || null,
      status: body?.status,
      provider: 'oxapay',
      reason: paid ? null : `Payment status is ${body?.status || 'unknown'}`,
    };
  }

  if (normalized === 'cryptomus') {
    const paymentKey = process.env.CRYPTOMUS_PAYMENT_KEY || config.cryptomusPaymentKey;
    if (!paymentKey) {
      return { valid: false, paid: false, reason: 'Cryptomus payment key not configured on server' };
    }
    if (!body || typeof body !== 'object' || !body.sign) {
      return { valid: false, paid: false, reason: 'Missing Cryptomus sign field' };
    }
    const { sign, ...rest } = body;
    const encoded = Buffer.from(JSON.stringify(rest)).toString('base64');
    const expectedSign = crypto
      .createHash('md5')
      .update(encoded + paymentKey)
      .digest('hex');

    if (!timingSafeHexEqual(String(sign), expectedSign)) {
      return { valid: false, paid: false, reason: 'Invalid Cryptomus MD5 signature' };
    }

    const status = String(body.status || '').toLowerCase();
    const paid = status === 'paid' || status === 'paid_over';
    return {
      valid: true,
      paid,
      orderId: body.order_id || null,
      status: body.status,
      provider: 'cryptomus',
      reason: paid ? null : `Payment status is ${body.status || 'unknown'}`,
    };
  }

  return { valid: false, paid: false, reason: `Unsupported webhook provider: ${normalized}` };
}
