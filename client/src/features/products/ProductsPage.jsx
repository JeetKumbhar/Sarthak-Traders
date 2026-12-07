import { useMemo, useState } from 'react';
import PageHeader from '../../components/layout/PageHeader.jsx';
import Button from '../../components/common/Button.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import SearchInput from '../../components/forms/SearchInput.jsx';
import Select from '../../components/forms/Select.jsx';
import Table from '../../components/tables/Table.jsx';
import ProductFormModal from './ProductFormModal.jsx';
import { useProducts } from './useProducts.js';
import { createProduct, setProductActive, updateProduct } from './productService.js';
import { filterAndSortProducts } from './productList.js';
import { SORT_OPTIONS, STATUS_OPTIONS } from './productOptions.js';
import { useSettings } from '../settings/useSettings.js';
import { useToast } from '../../app/providers/ToastProvider.jsx';
import { formatINR } from '../../lib/money.js';

const PAGE_SIZE = 8;

export default function ProductsPage() {
  const products = useProducts();
  const toast = useToast();
  const { categories } = useSettings();
  const categoryFilter = [{ value: 'all', label: 'All categories' }, ...categories.map((c) => ({ value: c, label: c }))];
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('name-asc');
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(null); // null | { product: object | null }
  const [toDeactivate, setToDeactivate] = useState(null);

  const filtered = useMemo(
    () => filterAndSortProducts(products, { query, category, status, sort }),
    [products, query, category, status, sort],
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const rows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const filtersActive = query.trim() !== '' || category !== 'all' || status !== 'all';

  const change = (setter) => (value) => { setter(value); setPage(1); };
  const clearFilters = () => { setQuery(''); setCategory('all'); setStatus('all'); setPage(1); };

  function handleSave(data, id) {
    if (id) {
      updateProduct(id, data);
      toast.show({ title: 'Product updated', message: data.name, variant: 'success' });
    } else {
      createProduct(data);
      toast.show({ title: 'Product added', message: data.name, variant: 'success' });
    }
    setForm(null);
  }

  function activate(product) {
    setProductActive(product.id, true);
    toast.show({ title: 'Product activated', message: product.name, variant: 'success' });
  }

  function confirmDeactivate() {
    setProductActive(toDeactivate.id, false);
    toast.show({ title: 'Product deactivated', message: toDeactivate.name, variant: 'info' });
    setToDeactivate(null);
  }

  const columns = [
    {
      key: 'name',
      header: 'Product name',
      render: (p) => (
        <span>
          {p.name}
          {p.description && <span className="table-meta">{p.description}</span>}
        </span>
      ),
    },
    { key: 'category', header: 'Category' },
    { key: 'unit', header: 'Unit' },
    { key: 'rate', header: 'Selling rate', align: 'right', render: (p) => formatINR(p.ratePaise) },
    {
      key: 'status',
      header: 'Status',
      render: (p) => (p.active ? <StatusBadge tone="paid">Active</StatusBadge> : <StatusBadge tone="neutral">Inactive</StatusBadge>),
    },
    {
      key: 'actions',
      header: 'Actions',
      actions: true,
      render: (p) => (
        <div className="row-actions">
          <Button size="sm" variant="secondary" aria-label={`Edit ${p.name}`} onClick={() => setForm({ product: p })}>Edit</Button>
          {p.active ? (
            <Button size="sm" variant="tertiary" aria-label={`Deactivate ${p.name}`} onClick={() => setToDeactivate(p)}>Deactivate</Button>
          ) : (
            <Button size="sm" variant="tertiary" aria-label={`Activate ${p.name}`} onClick={() => activate(p)}>Activate</Button>
          )}
        </div>
      ),
    },
  ];

  const empty = filtersActive ? (
    <EmptyState
      icon="search"
      title="No products match"
      description="Try a different name, category or status."
      action={<Button variant="secondary" onClick={clearFilters}>Clear filters</Button>}
    />
  ) : (
    <EmptyState
      icon="products"
      title="No products yet"
      description="Add a product once, then pick it whenever you create a bill."
      action={<Button variant="accent" icon="plus" onClick={() => setForm({ product: null })}>Add product</Button>}
    />
  );

  return (
    <>
      <PageHeader
        title="Products"
        description="The items you sell. Add a product once, then pick it when billing."
        actions={<Button variant="accent" icon="plus" onClick={() => setForm({ product: null })}>Add product</Button>}
      />

      <div className="toolbar">
        <div className="toolbar__search">
          <SearchInput label="Search products" placeholder="Search by product name…" value={query} onChange={change(setQuery)} />
        </div>
        <Select label="Category" options={categoryFilter} value={category} onChange={(e) => change(setCategory)(e.target.value)} />
        <Select label="Status" options={STATUS_OPTIONS} value={status} onChange={(e) => change(setStatus)(e.target.value)} />
        <Select label="Sort by" options={SORT_OPTIONS} value={sort} onChange={(e) => change(setSort)(e.target.value)} />
      </div>

      <Table columns={columns} rows={rows} caption="Products" empty={empty} />
      {filtered.length > 0 && (
        <Pagination page={safePage} pageCount={pageCount} onPageChange={setPage} total={filtered.length} pageSize={PAGE_SIZE} />
      )}

      {form && (
        <ProductFormModal
          key={form.product?.id ?? 'new'}
          product={form.product}
          products={products}
          onSave={handleSave}
          onClose={() => setForm(null)}
        />
      )}
      <ConfirmDialog
        open={Boolean(toDeactivate)}
        title="Deactivate this product?"
        message={`“${toDeactivate?.name ?? ''}” will no longer be offered on new bills. Old bills are not affected, and you can activate it again any time.`}
        confirmLabel="Deactivate product"
        cancelLabel="Keep active"
        tone="danger"
        onCancel={() => setToDeactivate(null)}
        onConfirm={confirmDeactivate}
      />
    </>
  );
}
