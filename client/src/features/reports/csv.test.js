import { rupees, toCsv } from './csv.js';

describe('toCsv', () => {
  it('writes a header and rows with CRLF line ends and a BOM for Excel', () => {
    const text = toCsv(['Name', 'Amount (₹)'], [['Sand', '2500.00']]);
    expect(text.startsWith('\uFEFF')).toBe(true);
    expect(text).toBe('\uFEFFName,Amount (₹)\r\nSand,2500.00\r\n');
  });
  it('quotes commas, quotes and new lines', () => {
    const text = toCsv(['A'], [['Roofing, Sheets'], ['He said "hi"'], ['two\nlines']]);
    expect(text).toContain('"Roofing, Sheets"');
    expect(text).toContain('"He said ""hi"""');
    expect(text).toContain('"two\nlines"');
  });
  it('defuses spreadsheet formulas in text, but leaves numbers alone', () => {
    const text = toCsv(['A', 'B'], [['=HYPERLINK("x")', 5], ['+1', '-3'], ['@cmd', 0]]);
    expect(text).toContain("'=HYPERLINK");
    expect(text).toContain("'+1,'-3");
    expect(text).toContain("'@cmd,0");
    expect(text).toContain(',5\r\n');
  });
  it('formats rupees as plain two-decimal numbers', () => {
    expect(rupees(2750000)).toBe('27500.00');
    expect(rupees(45050)).toBe('450.50');
  });
});
