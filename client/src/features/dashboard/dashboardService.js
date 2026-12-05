import { getBills } from '../billing/billService.js';
import { getCustomers } from '../customers/customerService.js';
import { DEMO_TODAY } from '../../data/mock/demo.js';

// The only place the dashboard reads data from. Swap for an API call after backend approval.
// Reads the same shared stores as the other pages, so a renamed customer shows everywhere.
export function loadDashboardSource({ latencyMs = 350 } = {}) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ bills: getBills(), customers: getCustomers(), today: DEMO_TODAY }), latencyMs);
  });
}
