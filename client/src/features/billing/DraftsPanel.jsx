import { useState } from 'react';
import Button from '../../components/common/Button.jsx';
import ButtonLink from '../../components/common/ButtonLink.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import { useDrafts } from './useDrafts.js';
import { deleteDraft } from './billService.js';
import { calculateTotals } from './createBill.js';
import { useCustomers } from '../customers/useCustomers.js';
import { useToast } from '../../app/providers/ToastProvider.jsx';
import { formatINR } from '../../lib/money.js';

/** Saved drafts waiting to be finished. Renders nothing when there are none. */
export default function DraftsPanel() {
  const drafts = useDrafts();
  const customers = useCustomers();
  const toast = useToast();
  const [toDelete, setToDelete] = useState(null);
  if (drafts.length === 0) return null;

  const nameOf = (d) => customers.find((c) => c.id === d.customerId)?.name ?? 'No customer chosen yet';

  return (
    <section className="panel drafts" aria-labelledby="drafts-title">
      <h2 className="panel__title" id="drafts-title">Saved drafts</h2>
      <ul className="list" aria-label="Saved drafts">
        {drafts.map((d) => (
          <li className="list__item" key={d.id}>
            <div>
              <div className="list__title">{nameOf(d)}</div>
              <div className="list__sub">{d.lines.length} {d.lines.length === 1 ? 'item' : 'items'} · {formatINR(calculateTotals(d.lines, '').grandTotal)}</div>
            </div>
            <div className="row-actions">
              <ButtonLink to={`/billing/new?draft=${d.id}`} size="sm" variant="secondary" aria-label={`Continue draft for ${nameOf(d)}`}>Continue</ButtonLink>
              <Button size="sm" variant="tertiary" aria-label={`Delete draft for ${nameOf(d)}`} onClick={() => setToDelete(d)}>Delete</Button>
            </div>
          </li>
        ))}
      </ul>
      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this draft?"
        message="The draft will be removed. This cannot be undone."
        confirmLabel="Delete draft"
        cancelLabel="Keep draft"
        tone="danger"
        onCancel={() => setToDelete(null)}
        onConfirm={() => { deleteDraft(toDelete.id); setToDelete(null); toast.show({ title: 'Draft deleted', variant: 'info' }); }}
      />
    </section>
  );
}
