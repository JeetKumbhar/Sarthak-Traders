import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import App from '../App.jsx';
import { ToastProvider } from './providers/ToastProvider.jsx';
import { resetBills } from '../features/billing/billService.js';
import { resetCustomers } from '../features/customers/customerService.js';
import { resetProducts } from '../features/products/productService.js';
import { resetSettings } from '../features/settings/settingsService.js';

const card = (label) => screen.getByText(label).parentElement;
const link = (name) => screen.getByRole('link', { name });
const press = (name) => userEvent.click(screen.getByRole('button', { name }));
const fill = (label, value, scope = screen) => fireEvent.change(scope.getByLabelText(label), { target: { value } });

describe('the client journey, start to finish, in the real app', () => {
  beforeEach(() => { resetBills(); resetCustomers(); resetProducts(); resetSettings(); });

  // One long test on purpose: it is a single user story across seven pages, so splitting it would need shared state.
  // Text is entered with fireEvent (one event per field) to keep it quick; it still needs more than the default 5 s.
  it('adds a product and a customer, bills them, takes two payments, and every page agrees', async () => {
    const router = createMemoryRouter([{ path: '*', element: <ToastProvider><App /></ToastProvider> }], { initialEntries: ['/'] });
    render(<RouterProvider router={router} />);
    await screen.findByText("Today's sales");
    expect(card("Today's sales")).toHaveTextContent('₹45,640');

    // product
    await userEvent.click(link('Products'));
    await press('Add product');
    let dialog = within(await screen.findByRole('dialog', { name: 'Add product' }));
    fill(/Product name/, 'Journey Cement', dialog);
    await userEvent.selectOptions(dialog.getByLabelText(/Category/), 'Cement');
    await userEvent.selectOptions(dialog.getByLabelText(/^Unit/), 'Bag');
    fill(/Selling rate/, '400', dialog);
    await userEvent.click(dialog.getByRole('button', { name: 'Save product' }));
    expect(await screen.findByText('Product added')).toBeInTheDocument();

    // customer
    await userEvent.click(link('Customers'));
    await press('Add customer');
    dialog = within(await screen.findByRole('dialog', { name: 'Add customer' }));
    fill(/Customer name/, 'Journey Customer', dialog);
    fill('Mobile number', '91111 11111', dialog);
    await userEvent.click(dialog.getByRole('button', { name: 'Save customer' }));
    expect(await screen.findByText('Customer added')).toBeInTheDocument();

    // bill: ₹4,000 with ₹1,500 paid now
    await userEvent.click(link('Billing'));
    await userEvent.click(link('Create new bill'));
    await press('Select Journey Customer');
    fill('Search products', 'Journey Cement');
    await userEvent.click(await screen.findByRole('button', { name: 'Add Journey Cement' }));
    fill('Quantity for Journey Cement', '10');
    fill('Amount paid now', '1500');
    expect(within(screen.getByRole('region', { name: '3. Payment and totals' })).getByLabelText('Payment result')).toHaveTextContent('₹2,500');
    await press('Generate bill');
    expect(await screen.findByRole('heading', { level: 1, name: 'Bill ST-0026' })).toBeInTheDocument();

    // invoice
    await userEvent.click(link('Invoice / PDF'));
    const invoice = within(await screen.findByRole('article', { name: 'Invoice ST-0026' }));
    expect(invoice.getByText('PARTIALLY PAID')).toBeInTheDocument();
    expect(within(screen.getByLabelText('Payment summary')).getByText('Balance Due').parentElement).toHaveTextContent('₹2,500');
    await userEvent.click(link('← Bill ST-0026'));

    // two payments
    await press('Record payment');
    dialog = within(await screen.findByRole('dialog', { name: 'Record payment' }));
    fill(/Payment amount/, '1000', dialog);
    await userEvent.click(dialog.getByRole('button', { name: 'Confirm payment' }));
    expect(await screen.findByText('₹1,500 is still due.')).toBeInTheDocument();
    await press('Record payment');
    dialog = within(await screen.findByRole('dialog', { name: 'Record payment' }));
    await userEvent.click(dialog.getByRole('button', { name: 'Pay full balance' }));
    await userEvent.click(dialog.getByRole('button', { name: 'Confirm payment' }));
    expect(await screen.findByText('This bill is fully paid.')).toBeInTheDocument();
    expect(within(screen.getByRole('table', { name: 'Payments for bill ST-0026' })).getAllByRole('row')).toHaveLength(4);

    // the other pages agree
    await userEvent.click(link('Payments'));
    expect(card('Total outstanding')).toHaveTextContent('₹1,00,700'); // the new bill is fully paid, so nothing new is owed
    await userEvent.click(link('Customers'));
    await userEvent.click(screen.getByRole('link', { name: 'Journey Customer' }));
    expect(card('Total purchases')).toHaveTextContent('₹4,000');
    expect(card('Outstanding balance')).toHaveTextContent('₹0');
    await userEvent.click(link('Reports'));
    expect(card('Total sales')).toHaveTextContent('₹1,23,290');
    await userEvent.click(screen.getByRole('tab', { name: 'Payment collection' }));
    expect(card('Payments received')).toHaveTextContent('₹94,340');
    await userEvent.click(link('Dashboard'));
    await screen.findByText("Today's sales");
    expect(card("Today's sales")).toHaveTextContent('₹49,640');
  }, 30000);
});
