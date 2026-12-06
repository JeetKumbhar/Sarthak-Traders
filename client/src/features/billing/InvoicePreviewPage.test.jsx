import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import InvoicePreviewPage from './InvoicePreviewPage.jsx';
import { resetBills } from './billService.js';
import { resetCustomers } from '../customers/customerService.js';

function setup(id) {
  return render(
    <MemoryRouter initialEntries={[`/billing/${id}/invoice`]}>
      <Routes>
        <Route path="/billing/:id/invoice" element={<InvoicePreviewPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('InvoicePreviewPage', () => {
  beforeEach(() => { resetBills(); resetCustomers(); });

  it('shows the invoice for the bill, with the same figures as the bill page', () => {
    setup('ST-0018');
    expect(screen.getByRole('heading', { level: 1, name: 'Invoice ST-0018' })).toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'Invoice ST-0018' })).toBeInTheDocument();
    expect(screen.getByLabelText('Payment summary')).toHaveTextContent('₹12,500');
  });

  it('explains that this is a demo layout with placeholders', () => {
    setup('ST-0018');
    expect(screen.getByText(/Layout preview for review, using demo data/)).toBeInTheDocument();
  });

  it('prints through the browser print dialog, where it can be saved as PDF', async () => {
    const print = vi.fn();
    window.print = print;
    setup('ST-0018');
    await userEvent.click(screen.getByRole('button', { name: 'Print or save as PDF' }));
    expect(print).toHaveBeenCalledTimes(1);
  });

  it('links back to the bill', () => {
    setup('ST-0018');
    expect(screen.getByRole('link', { name: '← Bill ST-0018' })).toHaveAttribute('href', '/billing/ST-0018');
  });

  it('explains when the bill does not exist', () => {
    setup('ST-9999');
    expect(screen.getByText('We could not find this bill')).toBeInTheDocument();
  });
});
