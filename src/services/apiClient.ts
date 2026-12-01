// ============================================================
// apiClient — Axios instance + WebSocket URL for CrudeFlow API
// ============================================================

import axios from 'axios';

export const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';
export const WS_URL = API_BASE.replace('http', 'ws') + '/ws';

export const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor — surface errors cleanly & reject unexpected HTML
apiClient.interceptors.response.use(
  (res) => {
    const contentType = String(res.headers?.['content-type'] ?? '');
    if (contentType.includes('text/html') || typeof res.data === 'string' && res.data.trimStart().startsWith('<!')) {
      return Promise.reject(new Error('Unexpected HTML response from API port'));
    }
    return res;
  },
  (err) => {
    console.warn('[apiClient] request failed:', err?.message ?? err);
    return Promise.reject(err);
  }
);
