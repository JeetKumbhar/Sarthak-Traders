import PageHeader from '../../components/layout/PageHeader.jsx';
import { BusinessSection, InvoiceSection, PaymentSection, ProductSection, TaxNote } from './SettingsSections.jsx';

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" description="Shop details, invoice preferences and the options offered across the app." />
      <p className="demo-note">Prototype: settings are kept only until the page is reloaded. They are not saved to a server yet.</p>
      <div className="stack">
        <BusinessSection />
        <InvoiceSection />
        <ProductSection />
        <PaymentSection />
        <TaxNote />
      </div>
    </>
  );
}
