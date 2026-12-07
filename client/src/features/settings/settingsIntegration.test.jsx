import { render, screen, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, RouterProvider, createMemoryRouter } from 'react-router-dom';
import { ToastProvider } from '../../app/providers/ToastProvider.jsx';
import ProductsPage from '../products/ProductsPage.jsx';
import RecordPaymentModal from '../billing/RecordPaymentModal.jsx';
import NewBillPage from '../billing/NewBillPage.jsx';
import InvoiceDocument from '../billing/InvoiceDocument.jsx';
import { getBills, resetBills } from '../billing/billService.js';
import { getBillDetail } from '../billing/billDetail.js';
import { resetCustomers } from '../customers/customerService.js';
import { resetProducts } from '../products/productService.js';
import { getSettings, resetSettings, updateSettings } from './settingsService.js';
import { CUSTOMERS } from '../../data/mock/customers.js';

beforeEach(() => { resetSettings(); resetBills(); resetCustomers(); resetProducts(); });

describe('settings are used by the rest of the app', () => {
  it('a category added in Settings is offered on the product form and filter', async () => {
    updateSettings({ categories: [...getSettings().categories, 'Paint'] });
    render(<MemoryRouter><ToastProvider><ProductsPage /></ToastProvider></MemoryRouter>);
    expect(within(screen.getByLabelText('Category')).getByRole('option', { name: 'Paint' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Add product' }));
    const dialog = screen.getByRole('dialog', { name: 'Add product' });
    expect(within(within(dialog).getByLabelText(/Category/)).getByRole('option', { name: 'Paint' })).toBeInTheDocument();
  });

  it('the payment dialog asks for a method only when methods are enabled, and stores the choice', async () => {
    const bill = getBills().find((b) => b.id === 'ST-0018');
    const renderModal = () => render(<RecordPaymentModal bill={bill} customer={CUSTOMERS[0]} onClose={() => {}} onRecorded={() => {}} />);

    const first = renderModal();
    expect(screen.queryByLabelText(/Payment method/)).not.toBeInTheDocument();
    first.unmount();

    updateSettings({ paymentMethods: ['Cash', 'UPI'] });
    renderModal();
    await userEvent.selectOptions(screen.getByLabelText('Payment method (optional)'), 'UPI');
    await userEvent.type(screen.getByLabelText(/Payment amount/), '1000');
    await userEvent.click(screen.getByRole('button', { name: 'Confirm payment' }));
    expect(getBills().find((b) => b.id === 'ST-0018').payments.at(-1)).toMatchObject({ amountPaise: 100000, method: 'UPI' });
  });

  it('a new prefix is used for the next bill number', async () => {
    updateSettings({ invoice: { prefix: 'INV-', terms: '' } });
    const router = createMemoryRouter(
      [
        { path: '/billing/new', element: <ToastProvider><NewBillPage /></ToastProvider> },
        { path: '/billing/:id', element: <p>Bill page</p> },
      ],
      { initialEntries: ['/billing/new?customerId=c1'] },
    );
    render(<RouterProvider router={router} />);
    expect(screen.getByText(/Next bill number INV-0026/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Search products'), { target: { value: 'Sand' } });
    await userEvent.click(await screen.findByRole('button', { name: 'Add Sand' }));
    await userEvent.click(screen.getByRole('button', { name: 'Generate bill' }));
    expect(router.state.location.pathname).toBe('/billing/INV-0026');
    expect(getBills().at(-1).id).toBe('INV-0026');
    expect(getBills().find((b) => b.id === 'ST-0025')).toBeTruthy();
  });

  it('the invoice shows the saved logo, terms and payment method', () => {
    const bill = getBills().find((b) => b.id === 'ST-0018');
    const detail = getBillDetail({ ...bill, payments: [{ ...bill.payments[0], method: 'UPI', note: 'ref 9' }, bill.payments[1]] }, CUSTOMERS[0]);
    render(
      <InvoiceDocument
        detail={detail}
        business={{ name: 'Sarthak Traders Pune', tagline: 'Cement', address: '12 Demo Road', phone: '98765 43210', logoDataUrl: 'data:image/png;base64,AAAA' }}
        terms={'Goods once sold are not returnable.\nPayment due in 15 days.'}
      />,
    );
    expect(screen.getByAltText('Sarthak Traders Pune logo')).toHaveAttribute('src', 'data:image/png;base64,AAAA');
    expect(screen.getByText('12 Demo Road')).toBeInTheDocument();
    expect(screen.getByText(/Goods once sold are not returnable/)).toBeInTheDocument();
    expect(screen.queryByText(/Terms and conditions — to be confirmed/)).not.toBeInTheDocument();
    expect(screen.getByText('UPI · ref 9')).toBeInTheDocument();
    expect(screen.queryByText('LOGO')).not.toBeInTheDocument();
  });
});
