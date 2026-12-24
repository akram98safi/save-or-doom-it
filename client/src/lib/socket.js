import { io } from 'socket.io-client';

export const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/+$/, '');

export function getClientId() {
  try {
    let id = localStorage.getItem('sodi_client_id');
    if (!id) {
      id = typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `cid_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem('sodi_client_id', id);
    }
    return id;
  } catch {
    return 'anonymous_client';
  }
}

let socketInstance = null;

export function getSocket() {
  if (!socketInstance) {
    socketInstance = io(API_BASE, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });
  }
  return socketInstance;
}
