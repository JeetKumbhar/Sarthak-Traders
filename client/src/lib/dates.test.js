import { addDays, daysBetween, formatLong, formatShort, startOfMonth } from './dates.js';

describe('dates', () => {
  it('adds days across month and year ends', () => {
    expect(addDays('2026-12-05', -6)).toBe('2026-11-29');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });
  it('finds start of month and day gaps', () => {
    expect(startOfMonth('2026-12-05')).toBe('2026-12-01');
    expect(daysBetween('2026-11-30', '2026-12-05')).toBe(5);
  });
  it('formats short and long', () => {
    expect(formatShort('2026-12-05')).toBe('5 Dec');
    expect(formatLong('2026-12-05')).toBe('5 Dec 2026');
  });
});
