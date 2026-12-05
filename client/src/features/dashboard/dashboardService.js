import { BILLS } from '../../data/mock/bills.js';
import { CUSTOMERS } from '../../data/mock/customers.js';
import { DEMO_TODAY } from '../../data/mock/demo.js';

// The only place the dashboard reads data from. Swap for an API call after backend approval.
export function loadDashboardSource({ latencyMs = 350 } = {}) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ bills: BILLS, customers: CUSTOMERS, today: DEMO_TODAY }), latencyMs);
  });
}
