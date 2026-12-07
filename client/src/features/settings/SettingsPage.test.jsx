import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import SettingsPage from './SettingsPage.jsx';
import { ToastProvider } from '../../app/providers/ToastProvider.jsx';
import { getSettings, resetSettings } from './settingsService.js';
import { resetBills } from '../billing/billService.js';
import { resetProducts } from '../products/productService.js';

function setup() {
  return render(
    <MemoryRouter>
      <ToastProvider>
        <SettingsPage />
      </ToastProvider>
    </MemoryRouter>,
  );
}
const section = (name) => within(screen.getByRole('region', { name }));

describe('SettingsPage', () => {
  beforeEach(() => { resetSettings(); resetBills(); resetProducts(); });

  it('shows the five sections and says settings are prototype-only', () => {
    setup();
    ['Business profile', 'Invoice preferences', 'Product preferences', 'Payment preferences', 'Tax preferences'].forEach((n) =>
      expect(screen.getByRole('region', { name: n })).toBeInTheDocument(),
    );
    expect(screen.getByText(/kept only until the page is reloaded/)).toBeInTheDocument();
  });

  it('has no tax controls: tax is explained as not available yet', () => {
    setup();
    expect(screen.queryByLabelText(/GST/i)).not.toBeInTheDocument();
    expect(section('Tax preferences').getByText(/not available yet/)).toBeInTheDocument();
  });

  it('saves the business profile and shows it everywhere it is used', async () => {
    setup();
    const s = section('Business profile');
    const name = s.getByLabelText(/Business name/);
    await userEvent.clear(name);
    await userEvent.type(name, 'Sarthak Traders Pune');
    await userEvent.type(s.getByLabelText('Contact number'), '98765 43210');
    await userEvent.click(s.getByRole('button', { name: 'Save business profile' }));
    expect(screen.getByText('Business profile saved')).toBeInTheDocument();
    expect(getSettings().business).toMatchObject({ name: 'Sarthak Traders Pune', phone: '98765 43210' });
  });

  it('validates the business profile', async () => {
    setup();
    const s = section('Business profile');
    await userEvent.clear(s.getByLabelText(/Business name/));
    await userEvent.type(s.getByLabelText('Contact number'), '123');
    await userEvent.click(s.getByRole('button', { name: 'Save business profile' }));
    expect(s.getByText('Enter the business name.')).toBeInTheDocument();
    expect(s.getByText(/8 to 13 digits/)).toBeInTheDocument();
    expect(getSettings().business.name).toBe('Sarthak Traders');
  });

  it('accepts a PNG logo, previews it, and saves it', async () => {
    setup();
    const s = section('Business profile');
    await userEvent.upload(s.getByLabelText(/Logo/), new File(['x'], 'logo.png', { type: 'image/png' }));
    expect(await s.findByAltText('Logo preview')).toBeInTheDocument();
    await userEvent.click(s.getByRole('button', { name: 'Save business profile' }));
    expect(getSettings().business.logoDataUrl).toMatch(/^data:image\/png/);
  });

  it('rejects a logo that is not PNG, JPG or WebP', async () => {
    setup();
    const s = section('Business profile');
    const user = userEvent.setup({ applyAccept: false });
    await user.upload(s.getByLabelText(/Logo/), new File(['x'], 'logo.gif', { type: 'image/gif' }));
    expect(await s.findByText('Choose a PNG, JPG or WebP image.')).toBeInTheDocument();
    expect(s.queryByAltText('Logo preview')).not.toBeInTheDocument();
  });

  it('previews the next bill number and saves a new prefix', async () => {
    setup();
    const s = section('Invoice preferences');
    expect(s.getByText(/Next bill number: ST-0026/)).toBeInTheDocument();
    const prefix = s.getByLabelText(/Bill number prefix/);
    await userEvent.clear(prefix);
    await userEvent.type(prefix, 'inv-');
    expect(s.getByText(/Next bill number: INV-0026/)).toBeInTheDocument();
    await userEvent.click(s.getByRole('button', { name: 'Save invoice preferences' }));
    expect(getSettings().invoice.prefix).toBe('INV-');
  });

  it('rejects an unsafe prefix', async () => {
    setup();
    const s = section('Invoice preferences');
    const prefix = s.getByLabelText(/Bill number prefix/);
    await userEvent.clear(prefix);
    await userEvent.type(prefix, '=SUM');
    await userEvent.click(s.getByRole('button', { name: 'Save invoice preferences' }));
    expect(s.getByText(/1 to 6 letters, numbers or hyphens/)).toBeInTheDocument();
    expect(getSettings().invoice.prefix).toBe('ST-');
  });

  it('adds and removes a category, and refuses duplicates', async () => {
    setup();
    const s = section('Product preferences');
    await userEvent.type(s.getByLabelText('New category'), 'Paint');
    await userEvent.click(s.getByRole('button', { name: 'Add category' }));
    expect(getSettings().categories).toContain('Paint');
    await userEvent.type(s.getByLabelText('New category'), 'cement');
    await userEvent.click(s.getByRole('button', { name: 'Add category' }));
    expect(s.getByText('“cement” is already in the list.')).toBeInTheDocument();
    await userEvent.click(s.getByRole('button', { name: 'Remove Paint' }));
    expect(getSettings().categories).not.toContain('Paint');
  });

  it('will not remove a category or unit that products use, but can remove an unused unit', async () => {
    setup();
    const s = section('Product preferences');
    expect(s.getByRole('button', { name: 'Remove Cement' })).toBeDisabled();
    expect(s.getByRole('button', { name: 'Remove Bag' })).toBeDisabled();
    await userEvent.click(s.getByRole('button', { name: 'Remove Ton' }));
    expect(getSettings().units).not.toContain('Ton');
  });

  it('saves accepted payment methods', async () => {
    setup();
    const s = section('Payment preferences');
    await userEvent.click(s.getByLabelText('UPI'));
    await userEvent.click(s.getByLabelText('Cash'));
    await userEvent.click(s.getByRole('button', { name: 'Save payment preferences' }));
    expect(getSettings().paymentMethods).toEqual(['Cash', 'UPI']);
  });
});
