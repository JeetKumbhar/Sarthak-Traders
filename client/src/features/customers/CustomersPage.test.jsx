import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import CustomersPage from './CustomersPage.jsx';
import { ToastProvider } from '../../app/providers/ToastProvider.jsx';
import { resetCustomers } from './customerService.js';

function setup() {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <CustomersPage />
      </ToastProvider>
    </MemoryRouter>,
  );
}
const table = () => within(screen.getByRole('table'));
const rowFor = (name) => table().getByRole('link', { name }).closest('tr');

describe('CustomersPage', () => {
  beforeEach(() => resetCustomers());

  it('lists customers with the planned columns and their totals', () => {
    setup();
    ['Customer name', 'Mobile number', 'Total purchases', 'Amount paid', 'Outstanding', 'Last purchase', 'Actions'].forEach((h) =>
      expect(table().getByRole('columnheader', { name: h })).toBeInTheDocument(),
    );
    expect(screen.getByText('Showing 1–8 of 8')).toBeInTheDocument();
    const rahul = rowFor('Rahul Patil');
    expect(rahul.querySelector('[data-label="Total purchases"]')).toHaveTextContent('₹57,800');
    expect(rahul.querySelector('[data-label="Amount paid"]')).toHaveTextContent('₹45,300');
    expect(rahul.querySelector('[data-label="Outstanding"]')).toHaveTextContent('₹12,500');
    expect(rahul.querySelector('[data-label="Last purchase"]')).toHaveTextContent('1 Dec 2026');
  });

  it('links each customer to their detail page', () => {
    setup();
    expect(table().getByRole('link', { name: 'Rahul Patil' })).toHaveAttribute('href', '/customers/c1');
  });

  it('searches by name and by mobile number', async () => {
    setup();
    const search = screen.getByRole('searchbox', { name: 'Search customers' });
    await userEvent.type(search, 'sneha');
    expect(table().getByText('Sneha More')).toBeInTheDocument();
    expect(table().queryByText('Rahul Patil')).not.toBeInTheDocument();
    await userEvent.clear(search);
    await userEvent.type(search, '9000000003');
    expect(table().getByText('Vijay Kale')).toBeInTheDocument();
    expect(table().queryByText('Sneha More')).not.toBeInTheDocument();
  });

  it('filters customers with no balance due', async () => {
    setup();
    await userEvent.selectOptions(screen.getByLabelText('Show'), 'clear');
    expect(table().getByText('Pooja Deshmukh')).toBeInTheDocument();
    expect(table().queryByText('Rahul Patil')).not.toBeInTheDocument();
  });

  it('shows a helpful empty state when nothing matches', async () => {
    setup();
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search customers' }), 'zzzz');
    expect(screen.getByText('No customers match')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(table().getByText('Rahul Patil')).toBeInTheDocument();
  });

  it('requires only the name, and explains problems in optional fields', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Add customer' }));
    const dialog = screen.getByRole('dialog', { name: 'Add customer' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save customer' }));
    expect(within(dialog).getByText('Enter the customer name.')).toBeInTheDocument();
    expect(within(dialog).queryByText('Enter a 10-digit mobile number, like 98765 43210, or leave it blank.')).not.toBeInTheDocument();

    await userEvent.type(within(dialog).getByLabelText(/Customer name/), 'Test Customer');
    await userEvent.type(within(dialog).getByLabelText('Mobile number'), '123');
    await userEvent.type(within(dialog).getByLabelText('PIN code'), '12');
    await userEvent.type(within(dialog).getByLabelText('GSTIN (optional)'), 'abc');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save customer' }));
    expect(within(dialog).getByText(/Enter a 10-digit mobile number/)).toBeInTheDocument();
    expect(within(dialog).getByText('PIN code must be 6 digits.')).toBeInTheDocument();
    expect(within(dialog).getByText(/GSTIN should be 15 characters/)).toBeInTheDocument();
  });

  it('adds a customer with just a name', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Add customer' }));
    const dialog = screen.getByRole('dialog', { name: 'Add customer' });
    await userEvent.type(within(dialog).getByLabelText(/Customer name/), 'Test Customer');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save customer' }));
    expect(screen.queryByRole('dialog', { name: 'Add customer' })).not.toBeInTheDocument();
    expect(screen.getByText('Customer added')).toBeInTheDocument();
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search customers' }), 'Test Customer');
    const row = rowFor('Test Customer');
    expect(row.querySelector('[data-label="Total purchases"]')).toHaveTextContent('₹0');
    expect(row).toHaveTextContent('No purchases yet');
  });

  it('warns when the mobile number already belongs to another customer', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Add customer' }));
    const dialog = screen.getByRole('dialog', { name: 'Add customer' });
    await userEvent.type(within(dialog).getByLabelText('Mobile number'), '90000 00001');
    expect(within(dialog).getByRole('status')).toHaveTextContent('Rahul Patil');
  });

  it('edits a customer and the new name shows in the list', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Edit Rahul Patil' }));
    const dialog = screen.getByRole('dialog', { name: 'Edit customer' });
    const name = within(dialog).getByLabelText(/Customer name/);
    expect(name).toHaveValue('Rahul Patil');
    expect(within(dialog).getByLabelText('Mobile number')).toHaveValue('90000 00001');
    await userEvent.clear(name);
    await userEvent.type(name, 'Rahul P. Patil');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save changes' }));
    expect(screen.getByText('Customer updated')).toBeInTheDocument();
    expect(table().getByText('Rahul P. Patil')).toBeInTheDocument();
  });
});
