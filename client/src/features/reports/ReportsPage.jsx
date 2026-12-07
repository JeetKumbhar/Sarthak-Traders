import { useMemo, useState } from 'react';
import PageHeader from '../../components/layout/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Tabs from '../../components/common/Tabs.jsx';
import Select from '../../components/forms/Select.jsx';
import DateInput from '../../components/forms/DateInput.jsx';
import { CollectionPanel, CustomerPanel, OutstandingPanel, ProductPanel, SalesPanel } from './ReportPanels.jsx';
import {
  REPORT_RANGES, getCollectionReport, getCustomerReport, getOutstandingReport, getProductReport, getSalesReport, resolveRange,
} from './reportStats.js';
import { downloadCsv, rupees, toCsv } from './csv.js';
import { useBills } from '../billing/useBills.js';
import { useCustomers } from '../customers/useCustomers.js';
import { useToast } from '../../app/providers/ToastProvider.jsx';
import { DEMO_TODAY } from '../../data/mock/demo.js';

const TABS = [
  { id: 'sales', label: 'Sales summary' },
  { id: 'products', label: 'Product-wise sales' },
  { id: 'customers', label: 'Customer-wise sales' },
  { id: 'collection', label: 'Payment collection' },
  { id: 'outstanding', label: 'Outstanding balances' },
];

/** The table shown on the current tab, as CSV headers and rows. */
function csvFor(tab, r) {
  if (tab === 'sales') return [['Date', 'Bills', 'Sales (₹)'], r.sales.daily.map((d) => [d.date, d.bills, rupees(d.value)])];
  if (tab === 'products') return [['Product', 'Unit', 'Quantity sold', 'Bills', 'Sales (₹)', 'Share of sales (%)'], r.products.rows.map((x) => [x.name, x.unit, x.qty, x.billCount, rupees(x.sales), x.share])];
  if (tab === 'customers') return [['Customer', 'Bills', 'Purchases (₹)', 'Paid (₹)', 'Balance due (₹)'], r.customers.rows.map((x) => [x.name, x.billCount, rupees(x.purchases), rupees(x.paid), rupees(x.balance)])];
  if (tab === 'collection') return [['Date', 'Customer', 'Bill', 'Amount (₹)', 'Method', 'Note'], r.collection.payments.map((p) => [p.date, p.customerName, p.billId, rupees(p.amountPaise), p.method ?? '', p.note ?? ''])];
  return [['Customer', 'Bill', 'Bill date', 'Grand total (₹)', 'Paid (₹)', 'Balance due (₹)', 'Status'], r.outstanding.rows.map((x) => [x.customerName, x.billId, x.date, rupees(x.total), rupees(x.paid), rupees(x.balance), x.status])];
}

export default function ReportsPage() {
  const bills = useBills();
  const customers = useCustomers();
  const toast = useToast();
  const [tab, setTab] = useState('sales');
  const [preset, setPreset] = useState('month');
  const [custom, setCustom] = useState({ from: '', to: '' });

  const range = useMemo(() => resolveRange(preset, DEMO_TODAY, custom), [preset, custom]);
  const reports = useMemo(() => {
    if (range.error) return null;
    return {
      sales: getSalesReport(bills, range),
      products: getProductReport(bills, range),
      customers: getCustomerReport(bills, customers, range),
      collection: getCollectionReport(bills, customers, range),
      outstanding: getOutstandingReport(bills, customers, range),
    };
  }, [bills, customers, range]);

  function exportCsv() {
    const [headers, rows] = csvFor(tab, reports);
    downloadCsv(`sarthak-traders-${tab}-${range.start}-to-${range.end}.csv`, toCsv(headers, rows));
    toast.show({ title: 'CSV exported', message: `${TABS.find((t) => t.id === tab).label}, ${range.label}`, variant: 'success' });
  }

  return (
    <>
      <PageHeader
        title="Reports"
        description="How the shop is doing, for the period you choose."
        actions={<Button variant="secondary" disabled={!reports} onClick={exportCsv}>Export CSV</Button>}
      />
      <p className="demo-note">Demo data: these figures are examples for the prototype, not the shop’s real records.</p>

      <div className="report-filters">
        <Select label="Period" options={REPORT_RANGES} value={preset} onChange={(e) => setPreset(e.target.value)} />
        {preset === 'custom' && (
          <>
            <DateInput label="From" value={custom.from} max={DEMO_TODAY} onChange={(e) => setCustom((c) => ({ ...c, from: e.target.value }))} />
            <DateInput label="To" value={custom.to} max={DEMO_TODAY} onChange={(e) => setCustom((c) => ({ ...c, to: e.target.value }))} />
          </>
        )}
      </div>

      {range.error ? (
        <p className="form-note form-note--error" role="alert">{range.error}</p>
      ) : (
        <p className="report-range">Showing <strong>{TABS.find((t) => t.id === tab).label}</strong> for <strong>{range.label}</strong></p>
      )}

      <Tabs tabs={TABS} value={tab} onChange={setTab} label="Reports" idPrefix="report" />
      <div role="tabpanel" id={`report-panel-${tab}`} aria-labelledby={`report-${tab}`} className="report-panel">
        {!reports ? (
          <div className="panel"><EmptyState icon="reports" title="Choose a valid period" description="Fix the dates above to see this report." /></div>
        ) : tab === 'sales' ? (
          <SalesPanel report={reports.sales} rangeLabel={range.label} />
        ) : tab === 'products' ? (
          <ProductPanel report={reports.products} />
        ) : tab === 'customers' ? (
          <CustomerPanel report={reports.customers} />
        ) : tab === 'collection' ? (
          <CollectionPanel report={reports.collection} rangeLabel={range.label} />
        ) : (
          <OutstandingPanel report={reports.outstanding} />
        )}
      </div>
    </>
  );
}
