import { findDuplicateMobile, formatMobile, normalizeMobile, validateCustomer } from './customerValidation.js';

describe('normalizeMobile', () => {
  it('accepts common ways of writing a 10-digit number', () => {
    expect(normalizeMobile('98765 43210')).toBe('9876543210');
    expect(normalizeMobile('+91 98765-43210')).toBe('9876543210');
    expect(normalizeMobile('09876543210')).toBe('9876543210');
    expect(normalizeMobile('919876543210')).toBe('9876543210');
  });
  it('treats blank as blank and rejects everything else that is not a mobile number', () => {
    expect(normalizeMobile('')).toBe('');
    expect(normalizeMobile('   ')).toBe('');
    expect(normalizeMobile('12345')).toBe(null);
    expect(normalizeMobile('1234567890')).toBe(null); // must start with 6-9
    expect(normalizeMobile('98765abcde')).toBe(null);
    expect(normalizeMobile('98765432101')).toBe(null);
  });
  it('formats for display', () => {
    expect(formatMobile('9876543210')).toBe('98765 43210');
    expect(formatMobile('')).toBe('');
  });
});

describe('validateCustomer', () => {
  it('needs only a name', () => {
    expect(validateCustomer({ name: 'Rahul Patil' })).toEqual({});
    expect(validateCustomer({ name: '  ' }).name).toBe('Enter the customer name.');
  });
  it('checks optional fields only when they are filled in', () => {
    const errors = validateCustomer({ name: 'A', mobile: '123', pin: '12', gstin: 'abc' });
    expect(Object.keys(errors).sort()).toEqual(['gstin', 'mobile', 'pin']);
    expect(validateCustomer({ name: 'A', mobile: '98765 43210', pin: '411018', gstin: '27abcde1234f1z5' })).toEqual({});
  });
});

describe('findDuplicateMobile', () => {
  const list = [{ id: 'c1', name: 'Rahul', mobile: '9876543210' }];
  it('matches regardless of formatting and ignores the customer being edited', () => {
    expect(findDuplicateMobile(list, '+91 98765 43210').id).toBe('c1');
    expect(findDuplicateMobile(list, '98765 43210', 'c1')).toBe(null);
    expect(findDuplicateMobile(list, '')).toBe(null);
  });
});
