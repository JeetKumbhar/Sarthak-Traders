import { useSyncExternalStore } from 'react';
import { getBills, subscribe } from './billService.js';

export function useBills() {
  return useSyncExternalStore(subscribe, getBills);
}
