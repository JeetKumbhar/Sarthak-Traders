import { useState } from 'react';
import PageHeader from '../../components/layout/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import IconButton from '../../components/common/IconButton.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import Modal from '../../components/common/Modal.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import TextInput from '../../components/forms/TextInput.jsx';
import SearchInput from '../../components/forms/SearchInput.jsx';
import Select from '../../components/forms/Select.jsx';
import DateInput from '../../components/forms/DateInput.jsx';
import Table from '../../components/tables/Table.jsx';
import { useToast } from '../../app/providers/ToastProvider.jsx';

// Demo-only sample rows for showing the table component. Real mock data arrives in Phase 3.
const DEMO_ROWS = [
  { id: 1, name: 'UltraTech Cement PPC', unit: 'Bag', rate: '₹380', status: 'paid' },
  { id: 2, name: 'Roofing Sheets', unit: 'Sheet', rate: '₹850', status: 'partial' },
  { id: 3, name: 'TMT Steel 12mm', unit: 'Kg', rate: '₹65', status: 'unpaid' },
];

export default function DesignSystemPage() {
  const toast = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showEmpty, setShowEmpty] = useState(false);
  const [name, setName] = useState('');

  const rows = DEMO_ROWS.filter((r) => r.name.toLowerCase().includes(query.trim().toLowerCase()));
  const columns = [
    { key: 'name', header: 'Product name' },
    { key: 'unit', header: 'Unit' },
    { key: 'rate', header: 'Rate', align: 'right' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions', header: 'Actions', actions: true,
      render: (r) => <Button size="sm" variant="secondary" onClick={() => toast.show({ title: 'Row action', message: r.name, variant: 'info' })}>Select</Button>,
    },
  ];

  return (
    <>
      <PageHeader title="Design system" description="Developer reference for shared components. Not part of the client navigation; demo data only." />
      <div className="stack">
        <section className="panel" aria-labelledby="ds-buttons">
          <h2 className="panel__title" id="ds-buttons">Buttons</h2>
          <div className="row-wrap">
            <Button>Primary</Button>
            <Button variant="accent" icon="plus">Add product</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="tertiary">Tertiary</Button>
            <Button variant="danger">Delete</Button>
            <Button loading>Saving</Button>
            <Button disabled>Disabled</Button>
            <IconButton icon="search" label="Search" outline />
          </div>
        </section>

        <section className="panel" aria-labelledby="ds-badges">
          <h2 className="panel__title" id="ds-badges">Status badges and stat cards</h2>
          <div className="row-wrap" style={{ marginBottom: 16 }}>
            <StatusBadge status="paid" /><StatusBadge status="partial" /><StatusBadge status="unpaid" />
            <StatusBadge tone="neutral">Inactive</StatusBadge><StatusBadge tone="info">Draft</StatusBadge>
          </div>
          <div className="grid-stats">
            <StatCard icon="trending" label="Today's sales" value="₹76,500" trend="↑ 12% (demo)" />
            <StatCard icon="billing" label="Bills generated" value="12" tone="success" />
            <StatCard icon="payments" label="Outstanding" value="₹18,500" tone="danger" />
            <StatCard icon="customers" label="Partly paid" value="4" tone="warning" />
          </div>
        </section>

        <section className="panel" aria-labelledby="ds-forms">
          <h2 className="panel__title" id="ds-forms">Form controls</h2>
          <div className="form-grid">
            <TextInput label="Customer name" required value={name} onChange={(e) => setName(e.target.value)} error={name.length > 0 && name.trim().length < 3 ? 'Enter at least 3 letters.' : undefined} hint="As it should appear on the bill." />
            <TextInput label="Selling rate" type="number" inputMode="decimal" prefix="₹" min="0" />
            <Select label="Category" placeholder="Choose a category" options={[{ value: 'cement', label: 'Cement' }, { value: 'roofing', label: 'Roofing' }, { value: 'steel', label: 'Steel' }]} />
            <DateInput label="Payment date" />
          </div>
        </section>

        <section className="panel" aria-labelledby="ds-table">
          <h2 className="panel__title" id="ds-table">Table, search, pagination, states</h2>
          <div className="row-wrap" style={{ marginBottom: 12 }}>
            <div style={{ flex: '1 1 240px' }}><SearchInput label="Search products" value={query} onChange={setQuery} placeholder="Search products…" /></div>
            <Button variant="secondary" size="sm" onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1500); }}>Show loading</Button>
            <Button variant="secondary" size="sm" onClick={() => setShowEmpty((v) => !v)}>{showEmpty ? 'Show rows' : 'Show empty state'}</Button>
          </div>
          <Table
            columns={columns}
            rows={showEmpty ? [] : rows}
            loading={loading}
            caption="Demo products"
            empty={<EmptyState icon="products" title="No products found" description="Try a different search, or add a new product." />}
          />
          <Pagination page={page} pageCount={5} onPageChange={setPage} total={50} pageSize={10} />
        </section>

        <section className="panel" aria-labelledby="ds-dialogs">
          <h2 className="panel__title" id="ds-dialogs">Dialogs and notifications</h2>
          <div className="row-wrap">
            <Button variant="secondary" onClick={() => setModalOpen(true)}>Open dialog</Button>
            <Button variant="secondary" onClick={() => setConfirmOpen(true)}>Open confirmation</Button>
            <Button variant="secondary" onClick={() => toast.show({ title: 'Saved', message: 'Product details were saved.', variant: 'success' })}>Success toast</Button>
            <Button variant="secondary" onClick={() => toast.show({ title: 'Could not save', message: 'Enter a selling rate and try again.', variant: 'error' })}>Error toast</Button>
          </div>
        </section>
      </div>

      <Modal
        open={modalOpen}
        title="Add product"
        description="Dialogs become a bottom sheet on phones."
        onClose={() => setModalOpen(false)}
        footer={<><Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button><Button onClick={() => setModalOpen(false)}>Save product</Button></>}
      >
        <TextInput label="Product name" />
      </Modal>
      <ConfirmDialog
        open={confirmOpen}
        title="Discard this bill?"
        message="Items you added will be lost."
        confirmLabel="Discard bill"
        cancelLabel="Keep editing"
        tone="danger"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => { setConfirmOpen(false); toast.show({ title: 'Bill discarded', variant: 'info' }); }}
      />
    </>
  );
}
