// CSV export for the reports. Opens correctly in Excel, including the ₹ sign and Marathi/Hindi names.
const BOM = '\uFEFF';

/** Spreadsheet programs run text that starts with = + - @ as a formula, so such text gets a leading apostrophe. */
function cell(value) {
  let text = value === null || value === undefined ? '' : String(value);
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(headers, rows) {
  return BOM + [headers, ...rows].map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
}

/** Rupees as a plain number with two decimals, for spreadsheets. */
export const rupees = (paise) => (paise / 100).toFixed(2);

export function downloadCsv(filename, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
