import { Route, Routes } from 'react-router-dom';
import DashboardPage from '../../features/dashboard/DashboardPage.jsx';
import BillingPage from '../../features/billing/BillingPage.jsx';
import NewBillPage from '../../features/billing/NewBillPage.jsx';
import BillDetailPage from '../../features/billing/BillDetailPage.jsx';
import InvoicePreviewPage from '../../features/billing/InvoicePreviewPage.jsx';
import ProductsPage from '../../features/products/ProductsPage.jsx';
import CustomersPage from '../../features/customers/CustomersPage.jsx';
import CustomerDetailPage from '../../features/customers/CustomerDetailPage.jsx';
import PaymentsPage from '../../features/payments/PaymentsPage.jsx';
import ReportsPage from '../../features/reports/ReportsPage.jsx';
import SettingsPage from '../../features/settings/SettingsPage.jsx';
import DesignSystemPage from '../../features/design-system/DesignSystemPage.jsx';
import NotFoundPage from './NotFoundPage.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/billing" element={<BillingPage />} />
      <Route path="/billing/new" element={<NewBillPage />} />
      <Route path="/billing/:id" element={<BillDetailPage />} />
      <Route path="/billing/:id/invoice" element={<InvoicePreviewPage />} />
      <Route path="/products" element={<ProductsPage />} />
      <Route path="/customers" element={<CustomersPage />} />
      <Route path="/customers/:id" element={<CustomerDetailPage />} />
      <Route path="/payments" element={<PaymentsPage />} />
      <Route path="/reports" element={<ReportsPage />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/design-system" element={<DesignSystemPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
