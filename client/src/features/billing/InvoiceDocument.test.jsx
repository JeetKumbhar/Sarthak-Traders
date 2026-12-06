import { render, screen, within } from '@testing-library/react';
import InvoiceDocument from './InvoiceDocument.jsx';
import { BILLS } from '../../data/mock/bills.js';
import { CUSTOMERS } from '../../data/mock/customers.js';
import { BUSINESS } from '../../data/mock/business.js';
import { getBillDetail } from './billDetail.js';
import { summarizeBill } from '../../lib/billing.js';
import { formatINR } from '../../lib/money.js';

const detailOf = (id) => {
  const bill = BILLS.find((b) => b.id === id);
  return getBillDetail(bill, CUSTOMERS.find((c) => c.id === bill.customerId));
};
const renderInvoice = (detail, business = BUSINESS) => render(<InvoiceDocument detail={detail} business={business} />);

describe('InvoiceDocument (sample bill ST-0018)', () => {
  it('shows the title, invoice number, date and customer', () => {
    renderInvoice(detailOf('ST-0018'));
    const sheet = within(screen.getByRole('article', { name: 'Invoice ST-0018' }));
    expect(sheet.getByText('SALES INVOICE')).toBeInTheDocument();
    // 1 Dec 2026 is also the first payment date further down, so read the invoice date from its own Date field.
    expect(sheet.getByText('Date', { selector: 'dt' }).nextElementSibling).toHaveTextContent('1 Dec 2026');
    expect(sheet.getByText('Rahul Patil')).toBeInTheDocument();
    expect(sheet.getByText('Mobile: 90000 00001')).toBeInTheDocument();
  });

  it('lists numbered items with quantity, unit, rate and amount', () => {
    renderInvoice(detailOf('ST-0018'));
    const table = within(screen.getByRole('table', { name: 'Items on invoice ST-0018' }));
    ['Sr. No.', 'Product', 'Qty', 'Unit', 'Rate', 'Amount'].forEach((h) => expect(table.getByRole('columnheader', { name: h })).toBeInTheDocument());
    const first = table.getByText('UltraTech Cement PPC').closest('tr');
    expect(first).toHaveTextContent('1');
    expect(first).toHaveTextContent('₹380');
    expect(first).toHaveTextContent('₹19,000');
    expect(table.getByText('Roofing Sheets').closest('tr')).toHaveTextContent('₹8,500');
  });

  it('shows the totals and a prominent payment summary', () => {
    renderInvoice(detailOf('ST-0018'));
    const totals = within(screen.getByLabelText('Invoice totals'));
    expect(totals.getByText('Subtotal').parentElement).toHaveTextContent('₹27,500');
    expect(totals.getByText('Grand Total').parentElement).toHaveTextContent('₹27,500');
    const pay = within(screen.getByLabelText('Payment summary'));
    expect(pay.getByText('Amount Paid').parentElement).toHaveTextContent('₹15,000');
    expect(pay.getByText('Balance Due').parentElement).toHaveTextContent('₹12,500');
    expect(pay.getByText('PARTIALLY PAID')).toBeInTheDocument();
  });

  it('lists the payments received', () => {
    renderInvoice(detailOf('ST-0018'));
    const payments = within(screen.getByRole('table', { name: 'Payments received' }));
    expect(payments.getAllByRole('row')).toHaveLength(3);
    expect(payments.getByText('3 Dec 2026')).toBeInTheDocument();
  });

  it('has the footer: terms placeholder, signature area and thank-you', () => {
    renderInvoice(detailOf('ST-0018'));
    expect(screen.getByText(/Terms and conditions — to be confirmed/)).toBeInTheDocument();
    expect(screen.getByText('Authorized signatory')).toBeInTheDocument();
    expect(screen.getByText('Thank you for your business!')).toBeInTheDocument();
  });
});

describe('InvoiceDocument placeholders and honesty', () => {
  it('marks the missing shop details as placeholders and invents no logo', () => {
    renderInvoice(detailOf('ST-0018'));
    expect(screen.getByText('[Shop address — to be added]')).toBeInTheDocument();
    expect(screen.getByText('[Phone — to be added]')).toBeInTheDocument();
    expect(screen.getByText('LOGO')).toBeInTheDocument();
  });
  it('does not mention GST at all unless a GSTIN has been configured', () => {
    const { container } = renderInvoice(detailOf('ST-0018'));
    expect(container).not.toHaveTextContent(/GST/i);
  });
  it('shows the GSTIN only when the shop has one', () => {
    renderInvoice(detailOf('ST-0018'), { ...BUSINESS, gstin: '27ABCDE1234F1Z5' });
    expect(screen.getByText('GSTIN: 27ABCDE1234F1Z5')).toBeInTheDocument();
  });
});

describe('InvoiceDocument statuses and long content', () => {
  it('shows PAID for a settled bill and UNPAID with the full balance for an unpaid one', () => {
    const paid = renderInvoice(detailOf('ST-0003'));
    expect(within(screen.getByLabelText('Payment summary')).getByText('PAID')).toBeInTheDocument();
    paid.unmount();
    renderInvoice(detailOf('ST-0010'));
    const pay = within(screen.getByLabelText('Payment summary'));
    expect(pay.getByText('UNPAID')).toBeInTheDocument();
    expect(pay.getByText('Balance Due').parentElement).toHaveTextContent('₹34,000');
    expect(screen.queryByRole('table', { name: 'Payments received' })).not.toBeInTheDocument();
  });
  it('keeps very long product names and many items', () => {
    const long = 'UltraTech Super Cement PPC 53 Grade Premium Quality Bag 50 kg Special Weather Resistant Formula';
    const items = Array.from({ length: 40 }, (_, i) => ({ name: `${i + 1}. ${long}`, unit: 'Bag', qty: 1, ratePaise: 38000, amountPaise: 38000 }));
    renderInvoice({ id: 'ST-0099', date: '2026-12-05', customer: null, items, subtotal: 1520000, grandTotal: 1520000, paid: 0, balance: 1520000, status: 'unpaid' });
    const table = within(screen.getByRole('table', { name: 'Items on invoice ST-0099' }));
    expect(table.getAllByRole('row')).toHaveLength(41);
    expect(table.getByText(`40. ${long}`)).toBeInTheDocument();
    expect(screen.getByText('Customer details not available')).toBeInTheDocument();
  });
});

describe('InvoiceDocument matches the bill data for every demo bill', () => {
  it('shows the same total, paid and balance as the bill calculations', () => {
    BILLS.forEach((bill) => {
      const s = summarizeBill(bill);
      const view = renderInvoice(detailOf(bill.id));
      expect(within(screen.getByLabelText('Invoice totals')).getByText('Grand Total').parentElement).toHaveTextContent(formatINR(s.grandTotal));
      const pay = within(screen.getByLabelText('Payment summary'));
      expect(pay.getByText('Amount Paid').parentElement).toHaveTextContent(formatINR(s.paid));
      expect(pay.getByText('Balance Due').parentElement).toHaveTextContent(formatINR(s.balance));
      view.unmount();
    });
  });
});
