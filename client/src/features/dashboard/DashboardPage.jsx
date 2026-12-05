import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageHeader from '../../components/layout/PageHeader.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Skeleton from '../../components/common/Skeleton.jsx';
import Button from '../../components/common/Button.jsx';
import ButtonLink from '../../components/common/ButtonLink.jsx';
import Select from '../../components/forms/Select.jsx';
import Table from '../../components/tables/Table.jsx';
import SalesChart from './SalesChart.jsx';
import { useDashboardData } from './useDashboardData.js';
import {
  RANGES, getSummary, getSalesSeries, getRecentBills, getRecentPayments, getOutstandingCustomers,
} from './dashboardStats.js';
import { formatINR } from '../../lib/money.js';
import { formatLong, formatShort } from '../../lib/dates.js';

function StatSkeletons() {
  return (
    <div className="grid-stats" role="status" aria-label="Loading summary">
      {[0, 1, 2, 3].map((i) => (
        <div className="stat-card" key={i}>
          <Skeleton width={44} height={44} />
          <div className="stat-card__skeleton"><Skeleton width="60%" height={22} /><Skeleton width="80%" height={14} /></div>
        </div>
      ))}
    </div>
  );
}

function PanelHead({ title, children }) {
  return (
    <div className="panel__head">
      <h2 className="panel__title">{title}</h2>
      {children}
    </div>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useDashboardData();
  const [range, setRange] = useState('last7');

  const view = useMemo(() => {
    if (!data) return null;
    const { bills, customers, today } = data;
    return {
      today,
      summary: getSummary(bills, today),
      series: getSalesSeries(bills, range, today),
      recentBills: getRecentBills(bills, customers),
      recentPayments: getRecentPayments(bills, customers),
      outstanding: getOutstandingCustomers(bills, customers),
    };
  }, [data, range]);

  const header = (
    <PageHeader
      title="Dashboard"
      description={view ? `Demo data · ${formatLong(view.today)}` : 'Demo data'}
    />
  );

  if (error) {
    return (
      <>
        {header}
        <div className="panel">
          <EmptyState
            icon="alert"
            title="Could not load the dashboard"
            description="Something went wrong while loading the demo data."
            action={<Button onClick={reload}>Try again</Button>}
          />
        </div>
      </>
    );
  }

  const rangeLabel = RANGES.find((r) => r.value === range).label;
  const hasSales = view && view.series.total > 0;
  const trend = view?.summary.salesChangePct;

  const billColumns = [
    { key: 'id', header: 'Bill', render: (r) => <Link to={`/billing/${r.id}`} className="link-strong">{r.id}</Link> },
    { key: 'customerName', header: 'Customer' },
    { key: 'date', header: 'Date', render: (r) => formatShort(r.date) },
    { key: 'total', header: 'Total', align: 'right', render: (r) => formatINR(r.total) },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <>
      {header}
      <div className="stack">
        <div className="quick-actions" aria-label="Quick actions" role="group">
          <ButtonLink to="/billing/new" variant="accent" icon="plus">Create new bill</ButtonLink>
          <ButtonLink to="/products" variant="secondary" icon="products">Add product</ButtonLink>
          <ButtonLink to="/customers" variant="secondary" icon="customers">Add customer</ButtonLink>
        </div>

        {loading || !view ? (
          <StatSkeletons />
        ) : (
          <div className="grid-stats">
            <StatCard icon="trending" label="Today's sales" value={formatINR(view.summary.todaySales)} trend={trend === null ? undefined : `${trend >= 0 ? '↑' : '↓'} ${Math.abs(trend)}% vs yesterday`} />
            <StatCard icon="billing" label="Bills generated today" value={String(view.summary.billsToday)} tone="success" />
            <StatCard icon="payments" label="Amount received today" value={formatINR(view.summary.receivedToday)} tone="success" />
            <StatCard icon="alert" label="Outstanding balance" value={formatINR(view.summary.outstanding)} tone="danger" />
          </div>
        )}

        <section className="panel" aria-labelledby="sales-title">
          <div className="panel__head">
            <div>
              <h2 className="panel__title" id="sales-title">Sales overview</h2>
              {view && <p className="panel__sub">{rangeLabel} ({view.series.rangeLabel}) · Total {formatINR(view.series.total)}</p>}
            </div>
            <Select label="Date range" value={range} onChange={(e) => setRange(e.target.value)} options={RANGES} className="range-select" disabled={loading} />
          </div>
          {loading || !view ? (
            <div role="status" aria-label="Loading chart"><Skeleton height={240} /></div>
          ) : hasSales ? (
            <SalesChart points={view.series.points} summary={`Daily sales, ${rangeLabel}, ${view.series.rangeLabel}. Total ${formatINR(view.series.total)}.`} />
          ) : (
            <EmptyState icon="reports" title="No sales in this period" description="Pick a longer date range, or create a bill." />
          )}
        </section>

        <div className="dash-grid">
          <section className="dash-grid__main" aria-labelledby="recent-bills-title">
            <PanelHead title="Recent bills">
              <ButtonLink to="/billing" variant="tertiary" size="sm">View all</ButtonLink>
            </PanelHead>
            <h2 className="visually-hidden" id="recent-bills-title">Recent bills table</h2>
            <Table
              columns={billColumns}
              rows={view?.recentBills ?? []}
              loading={loading || !view}
              caption="Recent bills"
              onRowClick={(row) => navigate(`/billing/${row.id}`)}
            />
          </section>

          <div className="dash-grid__side">
            <section className="panel" aria-labelledby="outstanding-title">
              <PanelHead title="Outstanding customers">
                <ButtonLink to="/payments" variant="tertiary" size="sm">View all</ButtonLink>
              </PanelHead>
              <span className="visually-hidden" id="outstanding-title">Customers with a balance due</span>
              {loading || !view ? (
                <div role="status" aria-label="Loading outstanding customers"><Skeleton height={16} /><br /><Skeleton height={16} /></div>
              ) : view.outstanding.length === 0 ? (
                <EmptyState icon="check" title="No balances due" description="Every bill is fully paid." />
              ) : (
                <ul className="list" aria-label="Customers with a balance due">
                  {view.outstanding.map((c) => (
                    <li className="list__item" key={c.id}>
                      <div><div className="list__title">{c.name}</div><div className="list__sub">{c.billCount} {c.billCount === 1 ? 'bill' : 'bills'} pending</div></div>
                      <div className="list__amount list__amount--due">{formatINR(c.balance)}</div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="panel" aria-labelledby="payments-title">
              <PanelHead title="Recent payments">
                <ButtonLink to="/payments" variant="tertiary" size="sm">View all</ButtonLink>
              </PanelHead>
              <span className="visually-hidden" id="payments-title">Latest payments received</span>
              {loading || !view ? (
                <div role="status" aria-label="Loading payments"><Skeleton height={16} /><br /><Skeleton height={16} /></div>
              ) : (
                <ul className="list" aria-label="Latest payments received">
                  {view.recentPayments.map((p) => (
                    <li className="list__item" key={p.id}>
                      <div><div className="list__title">{p.customerName}</div><div className="list__sub">{p.billId} · {formatShort(p.date)}</div></div>
                      <div className="list__amount list__amount--paid">{formatINR(p.amountPaise)}</div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
