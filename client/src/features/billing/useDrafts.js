import { useSyncExternalStore } from 'react';
import { getDrafts, subscribe } from './billService.js';

export function useDrafts() {
  return useSyncExternalStore(subscribe, getDrafts);
}
