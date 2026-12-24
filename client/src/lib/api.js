import { API_BASE, getClientId } from './socket';

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    'X-Client-Id': getClientId(),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.error || `Request failed (${response.status})`);
    err.status = response.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  getState: () => request('/api/state'),
  feed: (nickname) =>
    request('/api/feed', {
      method: 'POST',
      body: JSON.stringify({ nickname, clientId: getClientId() }),
    }),
  createPayment: ({ action, network, nickname, hatType }) =>
    request('/api/payments/create', {
      method: 'POST',
      body: JSON.stringify({ action, network, nickname, hatType }),
    }),
  devSimulatePayment: (payload) =>
    request('/api/dev/simulate-payment', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  devSetTimer: (seconds) =>
    request('/api/dev/timer', {
      method: 'POST',
      body: JSON.stringify({ seconds }),
    }),
  devKill: (nickname) =>
    request('/api/dev/kill', {
      method: 'POST',
      body: JSON.stringify({ nickname }),
    }),
  devNextSeason: () =>
    request('/api/dev/next-season', {
      method: 'POST',
    }),
  devResetFeed: () =>
    request('/api/dev/reset-feed', {
      method: 'POST',
    }),
};
