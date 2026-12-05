import { toPaise, formatINR, formatCompactINR } from './money.js';

describe('money', () => {
  it('converts rupees to integer paise without float drift', () => {
    expect(toPaise(380)).toBe(38000);
    expect(toPaise(4.5)).toBe(450);
    expect(toPaise(0.1 + 0.2)).toBe(30);
  });
  it('formats rupees, hiding paise when whole', () => {
    expect(formatINR(7650000)).toBe('₹76,500');
    expect(formatINR(45050)).toBe('₹450.50');
    expect(formatINR(0)).toBe('₹0');
  });
  it('never prints NaN or Infinity', () => {
    expect(formatINR(NaN)).toBe('₹0');
    expect(formatINR(Infinity)).toBe('₹0');
  });
  it('formats compact axis labels', () => {
    expect(formatCompactINR(0)).toBe('₹0');
    expect(formatCompactINR(2500000)).toBe('₹25k');
    expect(formatCompactINR(15000000)).toBe('₹1.5L');
  });
});
