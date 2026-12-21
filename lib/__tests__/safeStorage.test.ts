import { describe, expect, it, vi } from 'vitest';
import { safeGetItem, safeRemoveItem, safeSetItem } from '../safeStorage';

describe('safeStorage', () => {
  it('falls back to in-memory storage when window.localStorage throws', () => {
    const origWindow = globalThis.window;
    const throwingWindow = {
      get localStorage() {
        throw new Error('SecurityError: blocked');
      },
      get sessionStorage() {
        throw new Error('SecurityError: blocked');
      },
    } as unknown as Window & typeof globalThis;

    vi.stubGlobal('window', throwingWindow);
    try {
      expect(() => safeSetItem('k1', 'v1')).not.toThrow();
      expect(safeGetItem('k1')).toBe('v1');
      safeRemoveItem('k1');
      expect(safeGetItem('k1')).toBeNull();
    } finally {
      vi.stubGlobal('window', origWindow);
    }
  });
});
