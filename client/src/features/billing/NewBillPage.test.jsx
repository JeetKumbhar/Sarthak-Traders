import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import NewBillPage from './NewBillPage.jsx';
import { ToastProvider } from '../../app/providers/ToastProvider.jsx';
import { getBills, getDrafts, resetBills, saveDraft } from './billService.js';
import { resetCustomers } from '../customers/customerService.js';
import { resetProducts, setProductActive } from '../products/productService.js';
import { summarizeBill } from '../../lib/billing.js';

// Create bill needs a data router (it warns before leaving with unsaved changes).
function setup(path = '/billing/new') {
  const router = createMemoryRouter(
    [
      { path: '/billing/new', element: <ToastProvider><NewBillPage /></ToastProvider> },
      { path: '/billing', element: <p>Billing list page</p> },
      { path: '/billing/:id', element: <p>Bill page</p> },
    ],
    { initialEntries: [path] },
  );
  render(<RouterProvider router={router} />);
  return router;
}

const click = (name) => userEvent.click(screen.getByRole('button', { name }));
const pickCustomer = (name) => click(`Select ${name}`);
// The picker shows only the first 6 products, so search for the product first, as a user would.
// The name goes in as a single input event: typing ~20 characters one at a time through userEvent made this
// file's longest test run past the 5 s limit. Per-keystroke search is still covered by the "sand{Enter}" test below.
async function addProduct(name) {
  fireEvent.change(screen.getByLabelText('Search products'), { target: { value: name } });
  await userEvent.click(await screen.findByRole('button', { name: `Add ${name}` }));
}
async function setField(label, value) {
  const el = screen.getByLabelText(label);
  await userEvent.clear(el);
  if (value !== '') await userEvent.type(el, value);
}
const summary = () => within(screen.getByRole('region', { name: '3. Payment and totals' }));
const navigateAway = (router) => act(async () => { await router.navigate('/billing'); });

describe('Create bill', () => {
  beforeEach(() => { resetBills(); resetCustomers(); resetProducts(); });

  it('creates a complete bill from customer and product selection', async () => {
    const router = setup();
    await pickCustomer('Rahul Patil');
    expect(screen.getByText('Already owes ₹12,500')).toBeInTheDocument();
    await addProduct('UltraTech Cement PPC');
    await setField('Quantity for UltraTech Cement PPC', '50');
    await addProduct('Roofing Sheets');
    await setField('Quantity for Roofing Sheets', '10');
    expect(summary().getByLabelText('Bill totals')).toHaveTextContent('₹27,500');

    await setField('Amount paid now', '15000');
    expect(summary().getByLabelText('Payment result')).toHaveTextContent('₹12,500');
    expect(summary().getByText('Partially Paid')).toBeInTheDocument();

    await click('Generate bill');
    expect(router.state.location.pathname).toBe('/billing/ST-0026');
    const bill = getBills().at(-1);
    expect(getBills()).toHaveLength(26);
    expect(bill).toMatchObject({ id: 'ST-0026', customerId: 'c1' });
    expect(summarizeBill(bill)).toMatchObject({ grandTotal: 2750000, paid: 1500000, balance: 1250000, status: 'partial' });
  });

  it('recalculates totals as quantity and rate change', async () => {
    setup();
    await addProduct('UltraTech Cement PPC');
    expect(summary().getByLabelText('Bill totals')).toHaveTextContent('₹380');
    await setField('Quantity for UltraTech Cement PPC', '3');
    expect(summary().getByLabelText('Bill totals')).toHaveTextContent('₹1,140');
    await setField('Rate for UltraTech Cement PPC', '400');
    expect(summary().getByLabelText('Bill totals')).toHaveTextContent('₹1,200');
  });

  it('raises the quantity instead of adding a duplicate row', async () => {
    setup();
    await addProduct('Sand');
    await addProduct('Sand');
    expect(screen.getAllByLabelText('Quantity for Sand')).toHaveLength(1);
    expect(screen.getByLabelText('Quantity for Sand')).toHaveValue('2');
    expect(screen.getByText(/already on the bill/)).toBeInTheDocument();
  });

  it('removes a row', async () => {
    setup();
    await addProduct('Sand');
    await click('Remove Sand');
    expect(screen.queryByLabelText('Quantity for Sand')).not.toBeInTheDocument();
    expect(screen.getByText('No items yet')).toBeInTheDocument();
  });

  it('does not offer inactive products', () => {
    setProductActive('p5', false);
    setup();
    expect(screen.queryByRole('button', { name: 'Add Sand' })).not.toBeInTheDocument();
  });

  it('asks for a customer and at least one item', async () => {
    setup();
    await click('Generate bill');
    expect(screen.getByText('Choose a customer.')).toBeInTheDocument();
    expect(screen.getByText('Add at least one product to the bill.')).toBeInTheDocument();
    expect(getBills()).toHaveLength(25);
  });

  it('rejects zero quantity and negative rate', async () => {
    setup();
    await pickCustomer('Rahul Patil');
    await addProduct('Sand');
    await setField('Quantity for Sand', '0');
    await setField('Rate for Sand', '-5');
    await click('Generate bill');
    expect(screen.getByText('Quantity must be more than zero.')).toBeInTheDocument();
    expect(screen.getByText('Rate cannot be negative.')).toBeInTheDocument();
    expect(getBills()).toHaveLength(25);
  });

  it('rejects an amount paid above the grand total', async () => {
    setup();
    await pickCustomer('Rahul Patil');
    await addProduct('UltraTech Cement PPC');
    await setField('Amount paid now', '500');
    await click('Generate bill');
    expect(screen.getByText('Amount paid cannot be more than the grand total (₹380).')).toBeInTheDocument();
    expect(getBills()).toHaveLength(25);
  });

  it('shows no payment status until the bill has items', () => {
    setup();
    expect(summary().queryByText('Paid')).not.toBeInTheDocument();
    expect(summary().queryByText('Unpaid')).not.toBeInTheDocument();
    expect(summary().getByText('Add items to see the payment status.')).toBeInTheDocument();
  });

  it('Mark fully paid fills the grand total and settles the balance', async () => {
    setup();
    await addProduct('UltraTech Cement PPC');
    await setField('Quantity for UltraTech Cement PPC', '2');
    await click('Mark fully paid');
    expect(screen.getByLabelText('Amount paid now')).toHaveValue('760');
    expect(summary().getByLabelText('Payment result')).toHaveTextContent('₹0');
    expect(summary().getByText('Paid')).toBeInTheDocument();
  });

  it('supports fast keyboard entry: Enter adds the first match and moves to quantity, Enter returns to search', async () => {
    setup();
    await userEvent.type(screen.getByLabelText('Search products'), 'sand{Enter}');
    expect(screen.getByLabelText('Quantity for Sand')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByLabelText('Search products')).toHaveFocus();
  });

  it('previews the bill before generating, without saving it', async () => {
    setup();
    await pickCustomer('Rahul Patil');
    await addProduct('Sand');
    await click('Preview bill');
    const dialog = screen.getByRole('dialog', { name: 'Preview bill' });
    expect(within(dialog).getByRole('article', { name: 'Invoice ST-0026' })).toBeInTheDocument();
    expect(within(dialog).getByText('Rahul Patil')).toBeInTheDocument();
    expect(getBills()).toHaveLength(25);
  });

  it('will not preview an incomplete bill', async () => {
    setup();
    await click('Preview bill');
    expect(screen.queryByRole('dialog', { name: 'Preview bill' })).not.toBeInTheDocument();
    expect(screen.getByText('Choose a customer.')).toBeInTheDocument();
  });

  it('saves a draft, which does not trigger the leave warning', async () => {
    const router = setup();
    await pickCustomer('Amit Sharma');
    await addProduct('Sand');
    await click('Save draft');
    expect(getDrafts()).toHaveLength(1);
    expect(getDrafts()[0]).toMatchObject({ id: 'D1', customerId: 'c2' });
    expect(screen.getByText('Draft saved')).toBeInTheDocument();
    await navigateAway(router);
    expect(router.state.location.pathname).toBe('/billing');
  });

  it('says so when there is nothing to save', async () => {
    setup();
    await click('Save draft');
    expect(screen.getByText('Nothing to save yet')).toBeInTheDocument();
    expect(getDrafts()).toHaveLength(0);
  });

  it('warns before leaving with unsaved changes, and lets you stay or leave', async () => {
    const router = setup();
    await pickCustomer('Rahul Patil');
    await navigateAway(router);
    expect(screen.getByRole('dialog', { name: 'Leave without saving?' })).toBeInTheDocument();
    await click('Stay on this page');
    expect(router.state.location.pathname).toBe('/billing/new');
    await navigateAway(router);
    await click('Leave page');
    expect(router.state.location.pathname).toBe('/billing');
  });

  it('does not warn when nothing was entered', async () => {
    const router = setup();
    await navigateAway(router);
    expect(router.state.location.pathname).toBe('/billing');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('asks before discarding', async () => {
    const router = setup();
    await pickCustomer('Rahul Patil');
    await click('Discard');
    expect(screen.getByRole('dialog', { name: 'Discard this bill?' })).toBeInTheDocument();
    await click('Discard bill');
    expect(router.state.location.pathname).toBe('/billing');
    expect(getBills()).toHaveLength(25);
  });

  it('preselects the customer from the link on the customer page', () => {
    setup('/billing/new?customerId=c1');
    expect(screen.getByText('Rahul Patil')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Change customer' })).toBeInTheDocument();
  });

  it('continues a saved draft', () => {
    saveDraft({ customerId: 'c2', lines: [{ key: 'l1', productId: 'p5', name: 'Sand', unit: 'Truck', qtyText: '3', rateText: '2500' }], paidText: '', payDate: '2026-12-05', note: '' });
    setup('/billing/new?draft=D1');
    expect(screen.getByText('Amit Sharma')).toBeInTheDocument();
    expect(screen.getByLabelText('Quantity for Sand')).toHaveValue('3');
    expect(summary().getByLabelText('Bill totals')).toHaveTextContent('₹7,500');
  });

  it('adds a new customer on the spot and selects them', async () => {
    setup();
    await click('Add new customer');
    const dialog = screen.getByRole('dialog', { name: 'Add customer' });
    await userEvent.type(within(dialog).getByLabelText(/Customer name/), 'Quick Customer');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save customer' }));
    expect(screen.getByRole('button', { name: 'Change customer' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Select Quick Customer' })).not.toBeInTheDocument();
  });
});
