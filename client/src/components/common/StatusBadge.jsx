export const PAYMENT_STATUS = {
  paid: { label: 'Paid', tone: 'paid' },
  partial: { label: 'Partially Paid', tone: 'partial' },
  unpaid: { label: 'Unpaid', tone: 'unpaid' },
};

/** status: paid | partial | unpaid (payment) — or pass `tone` + `children` for other badges (neutral | info). */
export default function StatusBadge({ status, tone, children }) {
  const preset = status ? PAYMENT_STATUS[status] : null;
  const finalTone = preset?.tone ?? tone ?? 'neutral';
  const text = children ?? preset?.label ?? '';
  return <span className={`badge badge--${finalTone}`}>{text}</span>;
}
