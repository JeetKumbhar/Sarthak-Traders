import { Link, useParams } from 'react-router-dom';
import PageHeader from '../../components/layout/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import ButtonLink from '../../components/common/ButtonLink.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import FitToWidth from '../../components/common/FitToWidth.jsx';
import InvoiceDocument from './InvoiceDocument.jsx';
import { useBills } from './useBills.js';
import { useCustomers } from '../customers/useCustomers.js';
import { getBillDetail } from './billDetail.js';
import { useSettings } from '../settings/useSettings.js';

export default function InvoicePreviewPage() {
  const { id } = useParams();
  const bills = useBills();
  const customers = useCustomers();
  const settings = useSettings();
  const bill = bills.find((b) => b.id === id);

  if (!bill) {
    return (
      <>
        <PageHeader title="Invoice not found" />
        <div className="panel">
          <EmptyState icon="billing" title="We could not find this bill" description="Check the bill number, or open it from the bill list." action={<ButtonLink to="/billing">Back to bills</ButtonLink>} />
        </div>
      </>
    );
  }

  const detail = getBillDetail(bill, customers.find((c) => c.id === bill.customerId));

  return (
    <div className="invoice-preview">
      <Link to={`/billing/${bill.id}`} className="back-link no-print">← Bill {bill.id}</Link>
      <PageHeader
        title={`Invoice ${bill.id}`}
        description="A4 invoice preview. Print it, or save it as a PDF from the print window."
        actions={<Button variant="accent" onClick={() => window.print()}>Print or save as PDF</Button>}
      />
      <p className="invoice-banner no-print">
        Layout preview for review, using demo data. In the print window choose “Save as PDF” as the printer to get a file.
        Shop address, phone, tax details, terms and the signature area are placeholders until the shop confirms them.
      </p>
      <div className="invoice-stage">
        <FitToWidth>
          <InvoiceDocument detail={detail} business={settings.business} terms={settings.invoice.terms} />
        </FitToWidth>
      </div>
    </div>
  );
}
