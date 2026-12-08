import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import App from '../App.jsx';
import { ToastProvider } from './providers/ToastProvider.jsx';
import { NAV_ITEMS } from './routes/navItems.js';
import { resetBills } from '../features/billing/billService.js';
import { resetCustomers } from '../features/customers/customerService.js';
import { resetProducts } from '../features/products/productService.js';
import { resetSettings } from '../features/settings/settingsService.js';

// Mirrors main.jsx: the whole app under one data router.
function setup(path) {
  const router = createMemoryRouter([{ path: '*', element: <ToastProvider><App /></ToastProvider> }], { initialEntries: [path] });
  const view = render(<RouterProvider router={router} />);
  return { router, ...view };
}

const KNOWN_ROUTES = [
  /^\/$/, /^\/billing$/, /^\/billing\/new(\?.*)?$/, /^\/billing\/[^/]+$/, /^\/billing\/[^/]+\/invoice$/,
  /^\/products$/, /^\/customers$/, /^\/customers\/[^/]+$/, /^\/payments$/, /^\/reports$/, /^\/settings$/,
];

const PAGES = [
  ['/', 'Dashboard'], ['/billing', 'Billing'], ['/billing/new', 'Create new bill'], ['/billing/ST-0018', 'Bill ST-0018'],
  ['/billing/ST-0018/invoice', 'Invoice ST-0018'], ['/products', 'Products'], ['/customers', 'Customers'],
  ['/customers/c1', 'Rahul Patil'], ['/payments', 'Payments'], ['/reports', 'Reports'], ['/settings', 'Settings'],
];

describe('every page opens, and every link on it goes somewhere real', () => {
  beforeEach(() => { resetBills(); resetCustomers(); resetProducts(); resetSettings(); });

  it.each(PAGES)('%s shows "%s"', async (path, title) => {
    const { container } = setup(path);
    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument();
    if (path === '/') await screen.findByText("Today's sales"); // the dashboard loads its figures a moment later
    const links = [...container.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')).filter((h) => h !== '#main');
    expect(links.length).toBeGreaterThan(0);
    links.forEach((href) => expect(KNOWN_ROUTES.some((re) => re.test(href)), `${path} links to unknown route ${href}`).toBe(true));
  });

  it('an unknown address shows a helpful page, not a blank screen', async () => {
    setup('/no-such-page');
    expect(await screen.findByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to dashboard' })).toHaveAttribute('href', '/');
  });

  it('each sidebar item opens its page and is marked as the current page', async () => {
    setup('/settings');
    for (const item of NAV_ITEMS) {
      await userEvent.click(screen.getByRole('link', { name: item.label }));
      expect(await screen.findByRole('heading', { level: 1, name: item.label })).toBeInTheDocument();
      expect(screen.getByRole('link', { name: item.label })).toHaveAttribute('aria-current', 'page');
    }
  });
});
