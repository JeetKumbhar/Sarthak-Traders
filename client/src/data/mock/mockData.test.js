import { BILLS } from './bills.js';
import { CUSTOMERS } from './customers.js';
import { PRODUCTS } from './products.js';
import { summarizeBill } from '../../lib/billing.js';

describe('mock data integrity', () => {
  it('has unique bill and payment ids', () => {
    const bills = new Set(BILLS.map((b) => b.id));
    const pays = BILLS.flatMap((b) => b.payments.map((p) => p.id));
    expect(bills.size).toBe(BILLS.length);
    expect(new Set(pays).size).toBe(pays.length);
  });
  it('every bill points at a real customer and product', () => {
    BILLS.forEach((b) => {
      expect(CUSTOMERS.some((c) => c.id === b.customerId)).toBe(true);
      b.items.forEach((i) => expect(PRODUCTS.some((p) => p.id === i.productId)).toBe(true));
    });
  });
  it('no bill is overpaid and every amount is a whole number of paise', () => {
    BILLS.forEach((b) => {
      const s = summarizeBill(b);
      expect(s.balance).toBeGreaterThanOrEqual(0);
      expect(Number.isInteger(s.grandTotal)).toBe(true);
    });
  });
  it('every payment is a positive amount and never exceeds what was still owed on the bill', () => {
    BILLS.forEach((b) => {
      let owed = summarizeBill(b).grandTotal;
      b.payments.forEach((p) => {
        expect(p.amountPaise).toBeGreaterThan(0);
        expect(p.amountPaise).toBeLessThanOrEqual(owed);
        owed -= p.amountPaise;
      });
    });
  });
  it('has no Brand field on products', () => {
    PRODUCTS.forEach((p) => expect(p).not.toHaveProperty('brand'));
  });
});
