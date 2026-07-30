import { useState, useEffect, useCallback } from 'react';
import { loadStore, saveStore } from '@/lib/storage';
import type { FinanceStore } from '@/types/finance';

// Simple reactive store using event-based pattern
let globalStore: FinanceStore = loadStore();
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach(fn => fn());
}

export function useFinanceStore() {
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    const handler = () => forceUpdate(n => n + 1);
    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  }, []);

  return { store: globalStore };
}

export function getStore(): FinanceStore {
  return globalStore;
}

export function dispatchUpdate(updater: (store: FinanceStore) => FinanceStore) {
  globalStore = updater(globalStore);
  saveStore(globalStore);
  notifyListeners();
}
