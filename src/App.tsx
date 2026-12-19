import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { StoreProvider } from './lib/store';
import { AuthProvider } from './lib/auth';
import { AccessProvider, RequirePermission } from './lib/access';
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
const LoginPage = React.lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const SetupOwnerPage = React.lazy(() =>
  import('./pages/SetupOwnerPage').then((m) => ({ default: m.SetupOwnerPage }))
);
const ChangePasswordPage = React.lazy(() =>
  import('./pages/ChangePasswordPage').then((m) => ({ default: m.ChangePasswordPage }))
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
      <AuthProvider>
        <AccessProvider>
          <BrowserRouter>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              {/* Standalone authentication routes — no sidebar, header, or bottom nav */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/setup-owner" element={<SetupOwnerPage />} />
              <Route path="/change-password" element={<ChangePasswordPage />} />
              {/* Authenticated application shell */}
              <Route
                path="/*"
                element={
                  <Layout>
                    <Suspense fallback={<RouteFallback />}>
                      <Routes>
                        <Route path="/" element={<RequirePermission permission="overview.view"><OverviewPage /></RequirePermission>} />
                        <Route path="/pos" element={<RequirePermission permission="pos.view"><PosPage /></RequirePermission>} />
                        <Route path="/inventory" element={<RequirePermission permission="inventory.view"><InventoryPage /></RequirePermission>} />
                        <Route path="/barcodes" element={<RequirePermission permission="barcodes.view"><BarcodeStudioPage /></RequirePermission>} />
                        <Route path="/orders" element={<RequirePermission permission="orders.view"><OrdersPage /></RequirePermission>} />
                        <Route path="/repairs" element={<RequirePermission permission="repairs.view"><ServiceRequestsPage /></RequirePermission>} />
                        <Route path="/customers" element={<RequirePermission permission="customers.view"><CustomersPage /></RequirePermission>} />
                        <Route path="/prescriptions" element={<RequirePermission permission="prescriptions.view"><PrescriptionsPage /></RequirePermission>} />
                        <Route path="/suppliers" element={<RequirePermission permission="suppliers.view"><SuppliersPage /></RequirePermission>} />
                        <Route path="/purchases" element={<RequirePermission permission="purchases.view"><PurchasesPage /></RequirePermission>} />
                        <Route path="/expenses" element={<RequirePermission permission="expenses.view"><ExpensesPage /></RequirePermission>} />
                        <Route path="/reports" element={<RequirePermission permission="reports.view"><ReportsPage /></RequirePermission>} />
                        <Route path="/closing" element={<RequirePermission permission="closing.view"><DailyClosingPage /></RequirePermission>} />
                        <Route path="/settings" element={<RequirePermission permission="settings.view"><SettingsPage /></RequirePermission>} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                      </Routes>
                    </Suspense>
                  </Layout>
                }
              />
            </Routes>
          </Suspense>
          </BrowserRouter>
        </AccessProvider>
      </AuthProvider>
    </StoreProvider>
  );
}
