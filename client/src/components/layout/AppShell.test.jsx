import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import AppShell from './AppShell.jsx';

function setup(path = '/products') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppShell><p>content</p></AppShell>
    </MemoryRouter>,
  );
}

describe('AppShell', () => {
  it('lists the seven main navigation items', () => {
    setup();
    const nav = screen.getByRole('navigation', { name: 'Primary' });
    expect(within(nav).getAllByRole('link')).toHaveLength(7);
  });
  it('marks the active route', () => {
    setup('/products');
    expect(screen.getByRole('link', { name: 'Products' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Dashboard' })).not.toHaveAttribute('aria-current');
  });
  it('keeps Billing active on the create-bill route', () => {
    setup('/billing/new');
    expect(screen.getByRole('link', { name: 'Billing' })).toHaveAttribute('aria-current', 'page');
  });
  it('opens and closes the mobile drawer', async () => {
    setup();
    const opener = screen.getByRole('button', { name: 'Open navigation menu' });
    expect(opener).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(opener);
    expect(opener).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Escape}');
    expect(opener).toHaveAttribute('aria-expanded', 'false');
  });
  it('has a skip link to the main content', () => {
    setup();
    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveAttribute('href', '#main');
  });
});
