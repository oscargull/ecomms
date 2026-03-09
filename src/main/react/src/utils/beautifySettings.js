// Global toggle for the "Data Beautifying" feature.
// This is intentionally implemented as a module-level setting so that
// any part of the app can check whether the feature is enabled.

import { apiClient } from '../services/api/baseApi';

const STORAGE_KEY = 'locallyapp:dataBeautifyingEnabled';

const safeReadFlag = () => {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return false;
    return raw === 'true';
  } catch {
    return false;
  }
};

const safeWriteFlag = (value) => {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, value ? 'true' : 'false');
  } catch {
    // non‑critical, ignore
  }
};

// Module‑level variable acts as an app‑wide "constant" while the app is running.
let DATA_BEAUTIFYING_ENABLED = safeReadFlag();

export const isDataBeautifyingEnabled = () => DATA_BEAUTIFYING_ENABLED;

const syncBackendFlag = async (enabled) => {
  try {
    await apiClient.post('/admin/ai/features/data-beautifying', {
      enabled: Boolean(enabled),
    });
  } catch (error) {
    // Non-critical for UI; just log the problem.
    // eslint-disable-next-line no-console
    console.warn(
      'Failed to sync backend data beautifying flag',
      error?.status || error?.message || error
    );
  }
};

export const setDataBeautifyingEnabled = (enabled) => {
  DATA_BEAUTIFYING_ENABLED = Boolean(enabled);
  safeWriteFlag(DATA_BEAUTIFYING_ENABLED);
  // Fire-and-forget backend sync
  if (typeof window !== 'undefined' && window.fetch) {
    syncBackendFlag(DATA_BEAUTIFYING_ENABLED);
  }
};

// Helper that callers can use around any beautifying service/passing call.
// Example usage:
//   const pretty = await maybeBeautifyData(rawData, beautifyFn);
export const maybeBeautifyData = async (data, beautifyFn) => {
  if (!isDataBeautifyingEnabled() || typeof beautifyFn !== 'function') {
    return data;
  }
  try {
    const result = await beautifyFn(data);
    return result ?? data;
  } catch {
    // On failure, fall back to original data.
    return data;
  }
};


