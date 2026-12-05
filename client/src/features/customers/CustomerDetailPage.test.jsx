import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import CustomerDetailPage from './CustomerDetailPage.jsx';
import { ToastProvider } from '../../app/providers/ToastProvider.jsx';
import { createCustomer, resetCustomers } from './customerService.js';

function setup(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <Routes>
          <Route path="/customers/:id" element={<CustomerDetailPage />} />
        </Routes>
      </ToastProvider>
    </MemoryRouter>,
  );
}
const card = (label) => screen.getByText(label).parentElement;

describe('CustomerDetailPage', () => {
  beforeEach(() => resetCustomers());

  it('shows the purchase summary that matches the customer’s bills', () => {
    setup('/customers/c1');
    expect(screen.getByRole('heading', { level: 1, name: 'Rahul Patil' })).toBeInTheDocument();
    expect(card('Total purchases')).toHaveTextContent('₹57,800');
    expect(card('Amount paid')).toHaveTextContent('₹45,300');
    expect(card('Outstanding balance')).toHaveTextContent('₹12,500');
    expect(card('Bills (last: 1 Dec 2026)')).toHaveTextContent('3');
  });

  it('lists bills with links to bill details', () => {
    setup('/customers/c1');
    const bills = within(screen.getByRole('table', { name: 'Bills for Rahul Patil' }));
    expect(bills.getByRole('link', { name: 'ST-0018' })).toHaveAttribute('href', '/billing/ST-0018');
    const row = bills.getByRole('link', { name: 'ST-0018' }).closest('tr');
    expect(row).toHaveTextContent('₹27,500');
    expect(row).toHaveTextContent('₹12,500');
    expect(row).toHaveTextContent('Partially Paid');
    expect(bills.getAllByRole('row')).toHaveLength(4); // header + 3 bills
  });

  it('lists the payment history', () => {
    setup('/customers/c1');
    const payments = within(screen.getByRole('table', { name: 'Payments from Rahul Patil' }));
    expect(payments.getAllByRole('row')).toHaveLength(6); // header + 5 payments
  });

  it('shows contact details and marks missing ones as not added', () => {
    setup('/customers/c1');
    const contact = within(screen.getByRole('region', { name: 'Contact information' }));
    expect(contact.getByText('90000 00001')).toBeInTheDocument();
    expect(contact.getByText('123, Demo Nagar')).toBeInTheDocument();
    expect(contact.getAllByText('Not added').length).toBeGreaterThan(0);
  });

  it('offers Create bill for this customer and Edit customer', async () => {
    setup('/customers/c1');
    expect(screen.getByRole('link', { name: 'Create bill' })).toHaveAttribute('href', '/billing/new?customerId=c1');
    await userEvent.click(screen.getByRole('button', { name: 'Edit customer' }));
    expect(screen.getByRole('dialog', { name: 'Edit customer' })).toBeInTheDocument();
  });

  it('shows empty states for a customer with no bills or payments', () => {
    const { id } = createCustomer({ name: 'New Customer' });
    setup(`/customers/${id}`);
    expect(card('Total purchases')).toHaveTextContent('₹0');
    expect(screen.getByText('No bills yet')).toBeInTheDocument();
    expect(screen.getByText('No payments yet')).toBeInTheDocument();
  });

  it('explains when the customer does not exist', () => {
    setup('/customers/nope');
    expect(screen.getByText('We could not find this customer')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to customers' })).toHaveAttribute('href', '/customers');
  });
});
