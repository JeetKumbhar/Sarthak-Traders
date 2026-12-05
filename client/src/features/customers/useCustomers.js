import { useSyncExternalStore } from 'react';
import { getCustomers, subscribe } from './customerService.js';

export function useCustomers() {
  return useSyncExternalStore(subscribe, getCustomers);
}
