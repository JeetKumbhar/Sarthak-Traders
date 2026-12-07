import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ReportsPage from './ReportsPage.jsx';
import { ToastProvider } from '../../app/providers/ToastProvider.jsx';
import { resetBills } from '../billing/billService.js';
import { resetCustomers } from '../customers/customerService.js';

function setup() {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <ReportsPage />
      </ToastProvider>
    </MemoryRouter>,
  );
}
const card = (label) => screen.getByText(label).parentElement;
const table = (name) => within(screen.getByRole('table', { name }));
const openTab = (name) => userEvent.click(screen.getByRole('tab', { name }));

describe('ReportsPage', () => {
  beforeEach(() => { resetBills(); resetCustomers(); });

  it('labels the period and says the figures are demo data', () => {
    setup();
    expect(screen.getByText(/these figures are examples for the prototype/)).toBeInTheDocument();
    expect(screen.getByText(/Showing/).textContent).toBe('Showing Sales summary for 1 Dec – 5 Dec 2026');
  });

  it('shows the sales summary for this month, with a chart and a table', () => {
    setup();
    expect(card('Total sales')).toHaveTextContent('₹1,19,290');
    expect(card('Bills issued')).toHaveTextContent('8');
    expect(card('Average bill')).toHaveTextContent('₹14,911.25');
    expect(screen.getByRole('img', { name: /Daily sales, 1 Dec – 5 Dec 2026/ })).toBeInTheDocument();
    expect(table('Sales by day').getAllByRole('row')).toHaveLength(6); // header + 5 days
  });

  it('changes the figures and the label when the period changes', async () => {
    setup();
    await userEvent.selectOptions(screen.getByLabelText('Period'), 'Today');
    expect(card('Total sales')).toHaveTextContent('₹45,640');
    expect(screen.getByText(/Showing/).textContent).toBe('Showing Sales summary for 5 Dec 2026');
    await userEvent.selectOptions(screen.getByLabelText('Period'), 'This week');
    expect(screen.getByText(/Showing/).textContent).toContain('30 Nov – 5 Dec 2026');
  });

  it('supports a custom range and explains invalid ranges', async () => {
    setup();
    await userEvent.selectOptions(screen.getByLabelText('Period'), 'Custom range');
    expect(screen.getByRole('alert')).toHaveTextContent('Choose both a From date and a To date.');
    expect(screen.getByRole('button', { name: 'Export CSV' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('From'), { target: { value: '2026-12-05' } });
    fireEvent.change(screen.getByLabelText('To'), { target: { value: '2026-12-01' } });
    expect(screen.getByRole('alert')).toHaveTextContent('The From date must be on or before the To date.');
    fireEvent.change(screen.getByLabelText('From'), { target: { value: '2026-11-06' } });
    fireEvent.change(screen.getByLabelText('To'), { target: { value: '2026-12-05' } });
    expect(card('Total sales')).toHaveTextContent('₹4,40,740');
    expect(screen.getByText(/Showing/).textContent).toBe('Showing Sales summary for 6 Nov – 5 Dec 2026');
  });

  it('product-wise sales lists the best seller first with quantity and share', async () => {
    setup();
    await openTab('Product-wise sales');
    const first = table('Product-wise sales').getAllByRole('row')[1];
    expect(first).toHaveTextContent('UltraTech Cement PPC');
    expect(first).toHaveTextContent('130 Bag');
    expect(first).toHaveTextContent('₹49,400');
    expect(table('Product-wise sales').getAllByRole('row')).toHaveLength(9); // header + 8 products
  });

  it('customer-wise sales lists each customer who bought this month', async () => {
    setup();
    await openTab('Customer-wise sales');
    expect(table('Customer-wise sales').getAllByRole('row')).toHaveLength(9);
  });

  it('payment collection shows what was received in the period', async () => {
    setup();
    await openTab('Payment collection');
    expect(card('Payments received')).toHaveTextContent('₹90,340');
    expect(card('Number of payments')).toHaveTextContent('9');
    expect(table('Payment list').getAllByRole('row')).toHaveLength(10);
  });

  it('outstanding balances lists this month’s bills that still have a balance', async () => {
    setup();
    await openTab('Outstanding balances');
    expect(card('Outstanding on these bills')).toHaveTextContent('₹33,950');
    expect(card('Bills with a balance')).toHaveTextContent('4');
    expect(table('Outstanding balances').getAllByRole('row')).toHaveLength(5);
  });

  it('links each tab to its panel', async () => {
    setup();
    await openTab('Payment collection');
    const panel = screen.getByRole('tabpanel');
    expect(panel).toHaveAttribute('aria-labelledby', 'report-collection');
    expect(screen.getByRole('tab', { name: 'Payment collection' })).toHaveAttribute('aria-selected', 'true');
  });

  it('exports the current table as CSV', async () => {
    const created = [];
    URL.createObjectURL = vi.fn((blob) => { created.push(blob); return 'blob:test'; });
    URL.revokeObjectURL = vi.fn();
    let filename = '';
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function click() { filename = this.download; });
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Export CSV' }));
    expect(created).toHaveLength(1);
    expect(created[0].type).toBe('text/csv;charset=utf-8');
    expect(filename).toBe('sarthak-traders-sales-2026-12-01-to-2026-12-05.csv');
    expect(screen.getByText('CSV exported')).toBeInTheDocument();
    vi.restoreAllMocks();
  });
});
