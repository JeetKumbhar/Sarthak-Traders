import { countUsing, normalizePrefix, validateBusiness, validateInvoiceSettings, validateListItem, validateLogoFile } from './settingsValidation.js';

describe('validateBusiness', () => {
  it('needs only a name; address, phone and tagline are optional', () => {
    expect(validateBusiness({ name: 'Sarthak Traders' })).toEqual({});
    expect(validateBusiness({ name: '  ' }).name).toBe('Enter the business name.');
  });
  it('checks the phone number only when filled in', () => {
    expect(validateBusiness({ name: 'A', phone: '+91 98765 43210' })).toEqual({});
    expect(validateBusiness({ name: 'A', phone: '020-2345 6789' })).toEqual({});
    expect(validateBusiness({ name: 'A', phone: '123' }).phone).toMatch(/8 to 13 digits/);
    expect(validateBusiness({ name: 'A', phone: 'call me' }).phone).toMatch(/8 to 13 digits/);
  });
  it('limits lengths', () => {
    expect(validateBusiness({ name: 'x'.repeat(81) }).name).toMatch(/too long/);
    expect(validateBusiness({ name: 'A', address: 'x'.repeat(201) }).address).toMatch(/too long/);
  });
});

describe('validateInvoiceSettings', () => {
  it('accepts letters, numbers and hyphens up to 6 characters, any case', () => {
    ['ST-', 'inv-', 'A1', 'SARTH-'].forEach((p) => expect(validateInvoiceSettings({ prefix: p })).toEqual({}));
    expect(normalizePrefix(' inv- ')).toBe('INV-');
  });
  it('rejects empty, too long, and unsafe prefixes', () => {
    expect(validateInvoiceSettings({ prefix: '' }).prefix).toBe('Enter a prefix, like ST-.');
    ['TOOLONG1', '-ST', 'ST/', 'S T', '=SUM'].forEach((p) => expect(validateInvoiceSettings({ prefix: p }).prefix).toMatch(/1 to 6/));
  });
  it('limits the terms length', () => {
    expect(validateInvoiceSettings({ prefix: 'ST-', terms: 'x'.repeat(501) }).terms).toMatch(/too long/);
  });
});

describe('validateListItem', () => {
  const list = ['Cement', 'Steel'];
  it('accepts a new name', () => expect(validateListItem('Paint', list, 'category')).toBe(''));
  it('rejects blank, duplicate (any case) and very long names', () => {
    expect(validateListItem(' ', list, 'category')).toBe('Enter a category name.');
    expect(validateListItem('cement', list, 'category')).toBe('“cement” is already in the list.');
    expect(validateListItem('x'.repeat(31), list, 'unit')).toMatch(/too long/);
  });
  it('treats "Other" as built in for units', () => {
    expect(validateListItem('other', list, 'unit')).toMatch(/always available/);
  });
});

describe('validateLogoFile and countUsing', () => {
  it('accepts small PNG, JPG, WebP; rejects other types and big files', () => {
    expect(validateLogoFile({ type: 'image/png', size: 1000 })).toBe('');
    expect(validateLogoFile({ type: 'image/gif', size: 1000 })).toMatch(/PNG, JPG or WebP/);
    expect(validateLogoFile({ type: 'text/plain', size: 10 })).toMatch(/PNG, JPG or WebP/);
    expect(validateLogoFile({ type: 'image/png', size: 600 * 1024 })).toMatch(/under 500 KB/);
  });
  it('counts how many products use a category or unit', () => {
    const products = [{ category: 'Cement', unit: 'Bag' }, { category: 'Cement', unit: 'Bag' }, { category: 'Steel', unit: 'Kg' }];
    expect(countUsing(products, 'category', 'Cement')).toBe(2);
    expect(countUsing(products, 'unit', 'Truck')).toBe(0);
  });
});
