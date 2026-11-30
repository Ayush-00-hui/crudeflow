// ============================================================
// useWebSocket — Shared WebSocket connection with auto-reconnect
// and typed message dispatch
// ============================================================

import { useEffect, useCallback, useState } from 'react';
import { WS_URL } from '../services/apiClient';

export type WSStatus = 'connecting' | 'connected' | 'disconnected';

export type WSMessageHandler = (payload: unknown) => void;

interface WSMessage {
  type: string;
  payload: unknown;
  timestamp?: string;
  seq_id?: number;
}

// Module-level singleton so all hooks share one socket
let _socket: WebSocket | null = null;
let _status: WSStatus = 'disconnected';
let _reconnectTimer: ReturnType<typeof setTimeout> | null = null;
let _reconnectDelay = 1000; // start at 1s, exponential up to 30s
const MAX_RECONNECT_DELAY = 30_000;

type StatusListener = (s: WSStatus) => void;
const _statusListeners = new Set<StatusListener>();
const _handlers = new Map<string, Set<WSMessageHandler>>();

function _notifyStatus(s: WSStatus) {
  _status = s;
  _statusListeners.forEach((fn) => fn(s));
}

function _connect() {
  if (_socket && (_socket.readyState === WebSocket.OPEN || _socket.readyState === WebSocket.CONNECTING)) {
    return;
  }

  _notifyStatus('connecting');
  const ws = new WebSocket(WS_URL);
  _socket = ws;

  ws.onopen = () => {
    _reconnectDelay = 1000; // reset backoff on success
    _notifyStatus('connected');
  };

  ws.onmessage = (event) => {
    try {
      const msg: WSMessage = JSON.parse(event.data as string);
      const { type, payload } = msg;
      const handlers = _handlers.get(type);
      if (handlers) {
        handlers.forEach((h) => h(payload));
      }
    } catch {
      // ignore malformed messages
    }
  };

  ws.onclose = () => {
    _socket = null;
    _notifyStatus('disconnected');
    _scheduleReconnect();
  };

  ws.onerror = () => {
    // onclose will fire after onerror, so just log
    console.warn('[useWebSocket] WebSocket error — will reconnect');
  };
}

function _scheduleReconnect() {
  if (_reconnectTimer) return;
  _reconnectTimer = setTimeout(() => {
    _reconnectTimer = null;
    _reconnectDelay = Math.min(_reconnectDelay * 2, MAX_RECONNECT_DELAY);
    _connect();
  }, _reconnectDelay);
}

// Kick off the initial connection once
_connect();

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useWebSocket() {
  const [status, setStatus] = useState<WSStatus>(_status);

  useEffect(() => {
    const listener: StatusListener = (s) => setStatus(s);
    _statusListeners.add(listener);
    // Sync immediately in case status changed before mount
    setStatus(_status);
    return () => {
      _statusListeners.delete(listener);
    };
  }, []);

  const subscribe = useCallback((type: string, handler: WSMessageHandler) => {
    if (!_handlers.has(type)) {
      _handlers.set(type, new Set());
    }
    _handlers.get(type)!.add(handler);
  }, []);

  const unsubscribe = useCallback((type: string, handler: WSMessageHandler) => {
    _handlers.get(type)?.delete(handler);
  }, []);

  const sendMessage = useCallback((type: string, payload?: unknown) => {
    if (_socket && _socket.readyState === WebSocket.OPEN) {
      _socket.send(JSON.stringify({ type, payload }));
    }
  }, []);

  return {
    isConnected: status === 'connected',
    status,
    subscribe,
    unsubscribe,
    sendMessage,
  };
}
