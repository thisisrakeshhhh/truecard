const memoryFallback = new Map<string, string>();

function resolveStorage(kind: 'localStorage' | 'sessionStorage'): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window[kind];
  } catch {
    return null;
  }
}

export function safeGetItem(
  key: string,
  kind: 'localStorage' | 'sessionStorage' = 'localStorage',
): string | null {
  const storage = resolveStorage(kind);
  if (storage) {
    try {
      return storage.getItem(key);
    } catch {
      // Fall through to in-memory store
    }
  }
  return memoryFallback.get(`${kind}:${key}`) ?? null;
}

export function safeSetItem(
  key: string,
  value: string,
  kind: 'localStorage' | 'sessionStorage' = 'localStorage',
): void {
  memoryFallback.set(`${kind}:${key}`, value);
  const storage = resolveStorage(kind);
  if (storage) {
    try {
      storage.setItem(key, value);
    } catch {
      // Ignore SecurityError / QuotaExceededError
    }
  }
}

export function safeRemoveItem(
  key: string,
  kind: 'localStorage' | 'sessionStorage' = 'localStorage',
): void {
  memoryFallback.delete(`${kind}:${key}`);
  const storage = resolveStorage(kind);
  if (storage) {
    try {
      storage.removeItem(key);
    } catch {
      // Ignore
    }
  }
}
