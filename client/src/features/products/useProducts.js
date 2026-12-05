import { useSyncExternalStore } from 'react';
import { getProducts, subscribe } from './productService.js';

export function useProducts() {
  return useSyncExternalStore(subscribe, getProducts);
}
