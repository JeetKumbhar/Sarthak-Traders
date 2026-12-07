import { useSyncExternalStore } from 'react';
import { getSettings, subscribe } from './settingsService.js';

export function useSettings() {
  return useSyncExternalStore(subscribe, getSettings);
}
