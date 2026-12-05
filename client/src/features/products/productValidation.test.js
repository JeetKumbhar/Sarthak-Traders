import { findDuplicate, normalizeName, parseRate, validateProduct } from './productValidation.js';

describe('parseRate', () => {
  it('accepts whole rupees, paise and commas', () => {
    expect(parseRate('380')).toEqual({ paise: 38000 });
    expect(parseRate('380.50')).toEqual({ paise: 38050 });
    expect(parseRate('1,250')).toEqual({ paise: 125000 });
    expect(parseRate('0')).toEqual({ paise: 0 });
  });
  it('rejects empty, negative, non-numeric and 3-decimal input', () => {
    expect(parseRate('').error).toBe('Enter the selling rate.');
    expect(parseRate('-5').error).toBe('Rate cannot be negative.');
    expect(parseRate('abc').error).toBe('Enter a valid amount, like 380 or 380.50.');
    expect(parseRate('1.234').error).toBe('Enter a valid amount, like 380 or 380.50.');
    expect(parseRate('NaN').error).toBe('Enter a valid amount, like 380 or 380.50.');
    expect(parseRate('Infinity').error).toBe('Enter a valid amount, like 380 or 380.50.');
  });
  it('rejects absurdly large rates', () => {
    expect(parseRate('99999999999').error).toBe('Rate is too large.');
  });
});

describe('validateProduct', () => {
  const good = { name: 'Sand', category: 'Sand', unit: 'Truck', customUnit: '', rate: '2500' };
  it('passes a valid product', () => {
    expect(validateProduct(good)).toEqual({});
  });
  it('requires name, category, unit and rate', () => {
    const errors = validateProduct({ name: '  ', category: '', unit: '', customUnit: '', rate: '' });
    expect(Object.keys(errors).sort()).toEqual(['category', 'name', 'rate', 'unit']);
  });
  it('requires a custom unit name when unit is Other', () => {
    expect(validateProduct({ ...good, unit: 'Other', customUnit: ' ' }).customUnit).toBe('Enter the unit name.');
    expect(validateProduct({ ...good, unit: 'Other', customUnit: 'Roll' })).toEqual({});
  });
});

describe('duplicates', () => {
  const list = [{ id: 'p1', name: 'UltraTech Cement PPC' }, { id: 'p2', name: 'Sand' }];
  it('ignores case and extra spaces', () => {
    expect(normalizeName('  Ultra   Tech ')).toBe('Ultra Tech');
    expect(findDuplicate(list, 'ultratech  cement ppc').id).toBe('p1');
  });
  it('does not flag the product being edited, or blank names', () => {
    expect(findDuplicate(list, 'Sand', 'p2')).toBe(null);
    expect(findDuplicate(list, '  ')).toBe(null);
  });
});
