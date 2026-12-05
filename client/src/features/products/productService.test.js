import { createProduct, getProducts, resetProducts, setProductActive, updateProduct } from './productService.js';

describe('productService', () => {
  beforeEach(() => resetProducts());

  it('starts with the demo catalogue, all active, with no brand field', () => {
    expect(getProducts()).toHaveLength(10);
    getProducts().forEach((p) => { expect(p.active).toBe(true); expect(p).not.toHaveProperty('brand'); });
  });
  it('creates a product with a new unique id and a tidy name', () => {
    const p = createProduct({ name: '  Cement   Test ', category: 'Cement', unit: 'Bag', ratePaise: 39550, description: '', active: true });
    expect(p.name).toBe('Cement Test');
    expect(new Set(getProducts().map((x) => x.id)).size).toBe(11);
  });
  it('updates in place and toggles active without deleting', () => {
    updateProduct('p5', { name: 'Sand', category: 'Sand', unit: 'Truck', ratePaise: 260000, description: '', active: true });
    expect(getProducts().find((p) => p.id === 'p5').ratePaise).toBe(260000);
    setProductActive('p5', false);
    expect(getProducts().find((p) => p.id === 'p5').active).toBe(false);
    expect(getProducts()).toHaveLength(10);
  });
  it('gives a new array reference on every change so the UI re-renders', () => {
    const before = getProducts();
    setProductActive('p1', false);
    expect(getProducts()).not.toBe(before);
  });
});
