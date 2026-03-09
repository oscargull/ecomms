const STORAGE_KEY = 'storePreferences';

const safeRead = () => {
  if (typeof window === 'undefined' || !window.localStorage) {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (error) {
    console.warn('Failed to parse store preferences:', error);
    return {};
  }
};

const safeWrite = (data) => {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.warn('Failed to persist store preferences:', error);
  }
};

export const deriveProductKey = (source) => {
  if (!source || typeof source !== 'object') {
    return null;
  }
  const code =
    source.codigo ??
    source.code ??
    source.barcode ??
    source.productoCodigo ??
    source.producto?.codigo ??
    null;
  if (code) {
    return `code:${code}`;
  }
  const id =
    source.productoId ??
    source.producto_id ??
    source.id ??
    source.producto?.productoId ??
    source.producto?.id ??
    null;
  if (id !== null && id !== undefined && id !== '') {
    return `id:${id}`;
  }
  return null;
};

export const resolveProductCode = (source) => {
  if (!source || typeof source !== 'object') {
    return null;
  }
  return (
    source.codigo ??
    source.code ??
    source.barcode ??
    source.productoCodigo ??
    source.producto?.codigo ??
    null
  );
};

export const storePreferences = {
  getAll() {
    return { ...safeRead() };
  },

  get(key) {
    if (!key) return null;
    const data = safeRead();
    return data[key] || null;
  },

  set(key, value) {
    if (!key || !value || value.negocioId === undefined || value.negocioId === null) {
      return;
    }
    const data = safeRead();
    data[key] = {
      ...value,
      updatedAt: new Date().toISOString()
    };
    safeWrite(data);
  },

  remove(key) {
    if (!key) return;
    const data = safeRead();
    if (data[key] !== undefined) {
      delete data[key];
      safeWrite(data);
    }
  },

  prune(validKeys = []) {
    const data = safeRead();
    const allowed = new Set(validKeys.filter(Boolean));
    const keys = Object.keys(data);
    const shouldUpdate = keys.some((key) => !allowed.has(key));
    if (!shouldUpdate) {
      return data;
    }
    const next = {};
    keys.forEach((key) => {
      if (allowed.has(key)) {
        next[key] = data[key];
      }
    });
    safeWrite(next);
    return next;
  }
};

