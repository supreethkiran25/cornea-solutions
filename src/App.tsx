import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { StoreProvider } from './lib/store';
import { Layout } from './components/Layout';

const OverviewPage = React.lazy(() =>
  import('./pages/OverviewPage').then((m) => ({ default: m.OverviewPage }))
);
const PosPage = React.lazy(() =>
  import('./pages/PosPage').then((m) => ({ default: m.PosPage }))
);
const InventoryPage = React.lazy(() =>
  import('./pages/InventoryPage').then((m) => ({ default: m.InventoryPage }))
);
const BarcodeStudioPage = React.lazy(() =>
  import('./pages/BarcodeStudioPage').then((m) => ({ default: m.BarcodeStudioPage }))
);
const OrdersPage = React.lazy(() =>
  import('./pages/OrdersPage').then((m) => ({ default: m.OrdersPage }))
);
const ServiceRequestsPage = React.lazy(() =>
  import('./pages/ServiceRequestsPage').then((m) => ({ default: m.ServiceRequestsPage }))
);
const CustomersPage = React.lazy(() =>
  import('./pages/CustomersPage').then((m) => ({ default: m.CustomersPage }))
);
const PrescriptionsPage = React.lazy(() =>
  import('./pages/PrescriptionsPage').then((m) => ({ default: m.PrescriptionsPage }))
);
const SuppliersPage = React.lazy(() =>
  import('./pages/SuppliersPage').then((m) => ({ default: m.SuppliersPage }))
);
const PurchasesPage = React.lazy(() =>
  import('./pages/PurchasesPage').then((m) => ({ default: m.PurchasesPage }))
);
const ExpensesPage = React.lazy(() =>
  import('./pages/ExpensesPage').then((m) => ({ default: m.ExpensesPage }))
);
const ReportsPage = React.lazy(() =>
  import('./pages/ReportsPage').then((m) => ({ default: m.ReportsPage }))
);
const DailyClosingPage = React.lazy(() =>
  import('./pages/DailyClosingPage').then((m) => ({ default: m.DailyClosingPage }))
);
const SettingsPage = React.lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);

function RouteFallback() {
  return (
    <div className="flex h-40 items-center justify-center text-sm text-slate-400">
      Loading...
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Layout>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<OverviewPage />} />
              <Route path="/pos" element={<PosPage />} />
              <Route path="/inventory" element={<InventoryPage />} />
              <Route path="/barcodes" element={<BarcodeStudioPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/repairs" element={<ServiceRequestsPage />} />
              <Route path="/customers" element={<CustomersPage />} />
              <Route path="/prescriptions" element={<PrescriptionsPage />} />
              <Route path="/suppliers" element={<SuppliersPage />} />
              <Route path="/purchases" element={<PurchasesPage />} />
              <Route path="/expenses" element={<ExpensesPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/closing" element={<DailyClosingPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </Layout>
      </BrowserRouter>
    </StoreProvider>
  );
}
