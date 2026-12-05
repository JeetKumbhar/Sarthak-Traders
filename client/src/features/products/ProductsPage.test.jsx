import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ProductsPage from './ProductsPage.jsx';
import { ToastProvider } from '../../app/providers/ToastProvider.jsx';
import { resetProducts } from './productService.js';

function setup() {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <ProductsPage />
      </ToastProvider>
    </MemoryRouter>,
  );
}
const table = () => within(screen.getByRole('table'));

describe('ProductsPage', () => {
  beforeEach(() => resetProducts());

  it('lists products with the required columns and paginates', () => {
    setup();
    ['Product name', 'Category', 'Unit', 'Selling rate', 'Status', 'Actions'].forEach((h) =>
      expect(table().getByRole('columnheader', { name: h })).toBeInTheDocument(),
    );
    expect(screen.getByText('Showing 1–8 of 10')).toBeInTheDocument();
  });

  it('searches by name and filters by category', async () => {
    setup();
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search products' }), 'cement');
    expect(table().getByText('UltraTech Cement PPC')).toBeInTheDocument();
    expect(table().queryByText('Sand')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'Steel');
    expect(table().getByText('Binding Wire')).toBeInTheDocument();
    expect(table().queryByText('Sand')).not.toBeInTheDocument();
  });

  it('sorts by rate, highest first', async () => {
    setup();
    await userEvent.selectOptions(screen.getByLabelText('Sort by'), 'rate-desc');
    const firstDataRow = table().getAllByRole('row')[1];
    expect(firstDataRow.querySelector('[data-label="Product name"]')).toHaveTextContent('Sand');
    expect(firstDataRow.querySelector('[data-label="Selling rate"]')).toHaveTextContent('₹2,500');
  });

  it('shows validation messages and has no Brand field', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Add product' }));
    const dialog = screen.getByRole('dialog', { name: 'Add product' });
    expect(within(dialog).queryByLabelText(/brand/i)).not.toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save product' }));
    expect(within(dialog).getByText('Enter the product name.')).toBeInTheDocument();
    expect(within(dialog).getByText('Choose a category.')).toBeInTheDocument();
    expect(within(dialog).getByText('Choose a unit.')).toBeInTheDocument();
    expect(within(dialog).getByText('Enter the selling rate.')).toBeInTheDocument();
  });

  it('adds a product', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Add product' }));
    const dialog = screen.getByRole('dialog', { name: 'Add product' });
    await userEvent.type(within(dialog).getByLabelText(/Product name/), 'Test Cement 53');
    await userEvent.selectOptions(within(dialog).getByLabelText(/Category/), 'Cement');
    await userEvent.selectOptions(within(dialog).getByLabelText(/^Unit/), 'Bag');
    await userEvent.type(within(dialog).getByLabelText(/Selling rate/), '395.50');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save product' }));
    expect(screen.queryByRole('dialog', { name: 'Add product' })).not.toBeInTheDocument();
    expect(screen.getByText('Product added')).toBeInTheDocument();
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search products' }), 'Test Cement');
    expect(table().getByText('₹395.50')).toBeInTheDocument();
  });

  it('warns about a duplicate name', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Add product' }));
    const dialog = screen.getByRole('dialog', { name: 'Add product' });
    await userEvent.type(within(dialog).getByLabelText(/Product name/), 'ultratech cement ppc');
    expect(within(dialog).getByRole('status')).toHaveTextContent('already exists');
  });

  it('edits a product rate', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Edit Sand' }));
    const dialog = screen.getByRole('dialog', { name: 'Edit product' });
    expect(within(dialog).getByLabelText(/Product name/)).toHaveValue('Sand');
    const rate = within(dialog).getByLabelText(/Selling rate/);
    await userEvent.clear(rate);
    await userEvent.type(rate, '2600');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save changes' }));
    expect(table().getByText('₹2,600')).toBeInTheDocument();
  });

  it('deactivates after confirmation and can reactivate', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Deactivate Sand' }));
    await userEvent.click(screen.getByRole('button', { name: 'Deactivate product' }));
    expect(screen.getByRole('button', { name: 'Activate Sand' })).toBeInTheDocument();
    expect(table().getByText('Inactive')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Activate Sand' }));
    expect(screen.getByRole('button', { name: 'Deactivate Sand' })).toBeInTheDocument();
  });
});
