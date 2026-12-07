import { getSettings, resetSettings, updateSettings } from './settingsService.js';

describe('settingsService', () => {
  beforeEach(() => resetSettings());

  it('starts with the shop name, the ST- prefix, default categories and units, and no payment methods', () => {
    const s = getSettings();
    expect(s.business.name).toBe('Sarthak Traders');
    expect(s.invoice.prefix).toBe('ST-');
    expect(s.categories).toContain('Cement');
    expect(s.units).toContain('Bag');
    expect(s.units).not.toContain('Other');
    expect(s.paymentMethods).toEqual([]);
  });
  it('has no tax settings (not confirmed with the client)', () => {
    const s = getSettings();
    ['gst', 'gstin', 'tax', 'taxRate'].forEach((k) => expect(s).not.toHaveProperty(k));
    expect(s.business).not.toHaveProperty('gstin');
  });
  it('updates a section and gives a new object so the UI re-renders', () => {
    const before = getSettings();
    updateSettings({ invoice: { prefix: 'INV-', terms: 'Goods once sold are not returnable.' } });
    expect(getSettings()).not.toBe(before);
    expect(getSettings().invoice.prefix).toBe('INV-');
    expect(getSettings().business.name).toBe('Sarthak Traders');
  });
  it('reset restores the defaults', () => {
    updateSettings({ paymentMethods: ['UPI'] });
    resetSettings();
    expect(getSettings().paymentMethods).toEqual([]);
  });
});
