import { BILLS } from '../../data/mock/bills.js';
import { CUSTOMERS } from '../../data/mock/customers.js';
import { summarizeBill } from '../../lib/billing.js';
import {
  addProductToLines, buildBill, calculateTotals, hasErrors, lineAmount, nextBillNumber, nextPaymentId,
  paiseToInputText, parseAmount, parseQuantity, validateBillForm,
} from './createBill.js';

const line = (over = {}) => ({ key: 'k1', productId: 'p1', name: 'UltraTech Cement PPC', unit: 'Bag', qtyText: '50', rateText: '380', ...over });
const ctx = { customers: CUSTOMERS, billDate: '2026-12-05', today: '2026-12-05' };
const form = (over = {}) => ({ customerId: 'c1', lines: [line()], paidText: '', payDate: '2026-12-05', ...over });

describe('parseAmount', () => {
  it('accepts rupees, paise and commas', () => {
    expect(parseAmount('380')).toEqual({ paise: 38000 });
    expect(parseAmount('1,250.50')).toEqual({ paise: 125050 });
    expect(parseAmount('0')).toEqual({ paise: 0 });
  });
  it('rejects blank, negative, junk, NaN, Infinity, exponent and huge values', () => {
    expect(parseAmount('').error).toBe('empty');
    expect(parseAmount('-1').error).toBe('negative');
    ['abc', '1.234', 'NaN', 'Infinity', '1e5', '₹5'].forEach((v) => expect(parseAmount(v).error).toBe('invalid'));
    expect(parseAmount('99999999999').error).toBe('too-large');
  });
});

describe('parseQuantity', () => {
  it('accepts whole and decimal quantities above zero', () => {
    expect(parseQuantity('50')).toEqual({ qty: 50 });
    expect(parseQuantity('2.5')).toEqual({ qty: 2.5 });
    expect(parseQuantity('0.001')).toEqual({ qty: 0.001 });
  });
  it('rejects zero, negative, blank, junk and huge values', () => {
    expect(parseQuantity('0').error).toBe('zero');
    expect(parseQuantity('-2').error).toBe('zero');
    expect(parseQuantity('').error).toBe('empty');
    ['x', '1.2345', 'Infinity', '1e3'].forEach((v) => expect(parseQuantity(v).error).toBe('invalid'));
    expect(parseQuantity('2000000').error).toBe('too-large');
  });
});

describe('line amounts and totals (plan example)', () => {
  it('50 × ₹380 = ₹19,000 and 10 × ₹850 = ₹8,500', () => {
    expect(lineAmount(line())).toBe(1900000);
    expect(lineAmount(line({ qtyText: '10', rateText: '850' }))).toBe(850000);
  });
  it('subtotal ₹27,500, paid ₹15,000 → balance ₹12,500, Partially Paid', () => {
    const lines = [line(), line({ key: 'k2', qtyText: '10', rateText: '850' })];
    expect(calculateTotals(lines, '15000')).toEqual({ subtotal: 2750000, grandTotal: 2750000, paid: 1500000, balance: 1250000, status: 'partial' });
  });
  it('full payment is Paid, no payment is Unpaid', () => {
    expect(calculateTotals([line()], '19000').status).toBe('paid');
    expect(calculateTotals([line()], '').status).toBe('unpaid');
  });
  it('recalculates when quantity or rate changes', () => {
    expect(calculateTotals([line({ qtyText: '51' })], '').grandTotal).toBe(1938000);
    expect(calculateTotals([line({ rateText: '400' })], '').grandTotal).toBe(2000000);
  });
  it('handles fractional quantities in whole paise', () => {
    expect(lineAmount(line({ qtyText: '2.5', rateText: '2500' }))).toBe(625000);
    expect(Number.isInteger(lineAmount(line({ qtyText: '1.333', rateText: '33.33' })))).toBe(true);
  });
  it('never produces NaN or Infinity, even with invalid lines or payment', () => {
    const t = calculateTotals([line({ qtyText: 'abc' }), line({ key: 'k2', rateText: '' })], 'NaN');
    Object.values(t).forEach((v) => { if (typeof v === 'number') expect(Number.isFinite(v)).toBe(true); });
    expect(t.grandTotal).toBe(0);
  });
  it('ignores a payment larger than the total until it is fixed', () => {
    expect(calculateTotals([line()], '99999')).toMatchObject({ paid: 0, balance: 1900000 });
  });
});

describe('validateBillForm', () => {
  it('passes a complete bill', () => {
    expect(hasErrors(validateBillForm(form(), ctx))).toBe(false);
    expect(hasErrors(validateBillForm(form({ paidText: '5000' }), ctx))).toBe(false);
  });
  it('needs a customer and at least one item', () => {
    const e = validateBillForm(form({ customerId: null, lines: [] }), ctx);
    expect(e.customer).toBe('Choose a customer.');
    expect(e.items).toBe('Add at least one product to the bill.');
  });
  it('flags a customer that no longer exists', () => {
    expect(validateBillForm(form({ customerId: 'gone' }), ctx).customer).toMatch(/no longer exists/);
  });
  it('quantity must be more than zero; rate cannot be negative', () => {
    expect(validateBillForm(form({ lines: [line({ qtyText: '0' })] }), ctx).lines.k1.qty).toBe('Quantity must be more than zero.');
    expect(validateBillForm(form({ lines: [line({ rateText: '-5' })] }), ctx).lines.k1.rate).toBe('Rate cannot be negative.');
    expect(validateBillForm(form({ lines: [line({ qtyText: '' })] }), ctx).lines.k1.qty).toBe('Enter a quantity.');
  });
  it('a zero rate is allowed', () => {
    expect(hasErrors(validateBillForm(form({ lines: [line({ rateText: '0' })] }), ctx))).toBe(false);
  });
  it('amount paid cannot be negative, invalid, or more than the grand total', () => {
    expect(validateBillForm(form({ paidText: '-1' }), ctx).paid).toBe('Amount paid cannot be negative.');
    expect(validateBillForm(form({ paidText: 'abc' }), ctx).paid).toMatch(/valid amount/);
    expect(validateBillForm(form({ paidText: '19000.01' }), ctx).paid).toBe('Amount paid cannot be more than the grand total (₹19,000).');
    expect(validateBillForm(form({ paidText: '19000' }), ctx).paid).toBe(undefined);
  });
  it('checks the payment date only when something is paid', () => {
    expect(validateBillForm(form({ payDate: '' }), ctx).payDate).toBe(undefined);
    expect(validateBillForm(form({ paidText: '100', payDate: '' }), ctx).payDate).toBe('Choose the payment date.');
    expect(validateBillForm(form({ paidText: '100', payDate: '2026-12-04' }), ctx).payDate).toBe('Payment date cannot be before the bill date.');
    expect(validateBillForm(form({ paidText: '100', payDate: '2026-12-06' }), ctx).payDate).toBe('Payment date cannot be in the future.');
  });
});

describe('addProductToLines', () => {
  const product = { id: 'p3', name: 'Roofing Sheets', unit: 'Sheet', ratePaise: 85000 };
  it('adds a new row with quantity 1 and the catalogue rate', () => {
    const r = addProductToLines([], product, 'k9');
    expect(r.action).toBe('added');
    expect(r.lines).toEqual([{ key: 'k9', productId: 'p3', name: 'Roofing Sheets', unit: 'Sheet', qtyText: '1', rateText: '850' }]);
  });
  it('raises the quantity instead of adding a duplicate row', () => {
    const first = addProductToLines([], product, 'k9').lines;
    const r = addProductToLines(first, product, 'k10');
    expect(r.action).toBe('increased');
    expect(r.lines).toHaveLength(1);
    expect(r.lines[0].qtyText).toBe('2');
    expect(r.key).toBe('k9');
  });
  it('recovers when the existing quantity is invalid, and handles decimals', () => {
    expect(addProductToLines([line({ productId: 'p3', qtyText: 'x' })], product, 'k').lines[0].qtyText).toBe('1');
    expect(addProductToLines([line({ productId: 'p3', qtyText: '2.5' })], product, 'k').lines[0].qtyText).toBe('3.5');
  });
});

describe('numbering', () => {
  it('continues the bill and payment sequences', () => {
    expect(nextBillNumber(BILLS)).toBe('ST-0026');
    expect(nextBillNumber([])).toBe('ST-0001');
    expect(nextPaymentId(BILLS)).toBe(`PAY-${String(BILLS.flatMap((b) => b.payments).length + 1).padStart(4, '0')}`);
  });
  it('formats paise for an input box', () => {
    expect(paiseToInputText(38000)).toBe('380');
    expect(paiseToInputText(39550)).toBe('395.50');
  });
});

describe('nextBillNumber with a custom prefix', () => {
  it('continues the sequence under the new prefix without clashing with old numbers', () => {
    expect(nextBillNumber(BILLS, 'INV-')).toBe('INV-0026');
    expect(nextBillNumber([...BILLS, { id: 'INV-0026', payments: [] }], 'INV-')).toBe('INV-0027');
    expect(nextBillNumber([...BILLS, { id: 'INV-0026', payments: [] }], 'ST-')).toBe('ST-0027');
  });
});

describe('buildBill', () => {
  const base = { id: 'ST-0026', date: '2026-12-05', customerId: 'c1', payDate: '2026-12-05', note: '', paymentId: 'PAY-0099' };
  it('creates a bill whose totals match the form totals', () => {
    const lines = [line(), line({ key: 'k2', productId: 'p3', name: 'Roofing Sheets', unit: 'Sheet', qtyText: '10', rateText: '850' })];
    const bill = buildBill({ ...base, lines, paidText: '15000', note: ' UPI ref 123 ' });
    expect(summarizeBill(bill)).toEqual({ subtotal: 2750000, grandTotal: 2750000, paid: 1500000, balance: 1250000, status: 'partial' });
    expect(bill.items[0]).toEqual({ productId: 'p1', name: 'UltraTech Cement PPC', unit: 'Bag', qty: 50, ratePaise: 38000 });
    expect(bill.payments).toEqual([{ id: 'PAY-0099', billId: 'ST-0026', date: '2026-12-05', amountPaise: 1500000, note: 'UPI ref 123' }]);
  });
  it('stores the payment method only when one was chosen', () => {
    const lines = [line()];
    expect(buildBill({ ...base, lines, paidText: '100', method: 'UPI' }).payments[0].method).toBe('UPI');
    expect(buildBill({ ...base, lines, paidText: '100' }).payments[0]).not.toHaveProperty('method');
  });
  it('records no payment when nothing is paid', () => {
    expect(buildBill({ ...base, lines: [line()], paidText: '' }).payments).toEqual([]);
    expect(buildBill({ ...base, lines: [line()], paidText: '0' }).payments).toEqual([]);
  });
});
