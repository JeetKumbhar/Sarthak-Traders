import { calcLineAmount, getBalance, getPaymentStatus, summarizeBill } from './billing.js';
import { toPaise } from './money.js';

describe('billing maths (plan examples)', () => {
  it('50 x ₹380 = ₹19,000 and 10 x ₹850 = ₹8,500', () => {
    expect(calcLineAmount(50, toPaise(380))).toBe(toPaise(19000));
    expect(calcLineAmount(10, toPaise(850))).toBe(toPaise(8500));
  });
  it('subtotal ₹27,500, paid ₹15,000 -> balance ₹12,500, Partially Paid', () => {
    const bill = {
      items: [{ qty: 50, ratePaise: toPaise(380) }, { qty: 10, ratePaise: toPaise(850) }],
      payments: [{ amountPaise: toPaise(10000) }, { amountPaise: toPaise(5000) }],
    };
    expect(summarizeBill(bill)).toEqual({
      subtotal: toPaise(27500), grandTotal: toPaise(27500), paid: toPaise(15000), balance: toPaise(12500), status: 'partial',
    });
  });
  it('a later payment of ₹12,500 makes the bill Paid', () => {
    expect(getPaymentStatus(toPaise(27500), toPaise(27500))).toBe('paid');
    expect(getBalance(toPaise(27500), toPaise(27500))).toBe(0);
  });
  it('zero payment with a positive balance is Unpaid', () => {
    expect(getPaymentStatus(toPaise(27500), 0)).toBe('unpaid');
  });
  it('handles fractional quantities in whole paise', () => {
    expect(calcLineAmount(2.5, toPaise(2500))).toBe(toPaise(6250));
  });
});
