import { PRODUCTS } from '../../data/mock/products.js';
import { normalizeName } from './productValidation.js';

// In-memory catalogue shared by the Products page and (from Phase 6) the Create bill page.
// Edits last until the page is reloaded. Replace the bodies of these functions with API calls later.
const seed = () => PRODUCTS.map((p) => ({ description: '', active: true, ...p }));
let products = seed();
let nextId = PRODUCTS.length + 1;
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

export const getProducts = () => products;

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** data: { name, category, unit, ratePaise, description, active } */
export function createProduct(data) {
  const product = { ...data, name: normalizeName(data.name), id: `p${nextId++}` };
  products = [...products, product];
  emit();
  return product;
}

export function updateProduct(id, data) {
  products = products.map((p) => (p.id === id ? { ...p, ...data, name: normalizeName(data.name ?? p.name), id } : p));
  emit();
  return products.find((p) => p.id === id);
}

// Products are never deleted, so old bills keep a valid reference.
export function setProductActive(id, active) {
  products = products.map((p) => (p.id === id ? { ...p, active } : p));
  emit();
}

export function resetProducts() {
  products = seed();
  nextId = PRODUCTS.length + 1;
  emit();
}
