import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import DashboardLayout from './components/layout/DashboardLayout';
import Toast from './components/common/Toast';

// Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/admin/Dashboard';
import Orders from './pages/admin/Orders';
import GarmentsKanban from './pages/admin/GarmentsKanban';
import Pickups from './pages/admin/Pickups';
import Deliveries from './pages/admin/Deliveries';
import Customers from './pages/admin/Customers';
import ServicesPricing from './pages/admin/ServicesPricing';
import StaffManagement from './pages/admin/StaffManagement';
import BillingInvoices from './pages/admin/BillingInvoices';
import AnalyticsReports from './pages/admin/AnalyticsReports';
import StaffWorkstation from './pages/staff/StaffWorkstation';
import DeliveryDriverDashboard from './pages/delivery/DeliveryDriverDashboard';
import CustomerHome from './pages/customer/CustomerHome';
import BookOrder from './pages/customer/BookOrder';
import CustomerOrders from './pages/customer/CustomerOrders';
import CustomerInvoices from './pages/customer/CustomerInvoices';
import CustomerLoyalty from './pages/customer/CustomerLoyalty';
import CustomerProfile from './pages/customer/CustomerProfile';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm font-semibold text-slate-500">
        Loading LaundryLoop...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // If not authorized for this specific admin page, redirect to their role home
    if (user.role === 'customer') return <Navigate to="/customer" replace />;
    if (user.role === 'delivery') return <Navigate to="/delivery" replace />;
    if (user.role === 'staff') return <Navigate to="/staff" replace />;
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <DashboardLayout>{children}</DashboardLayout>;
};

// Root index redirector based on authenticated user's role
const RoleHomeRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;

  if (user.role === 'customer') return <Navigate to="/customer" replace />;
  if (user.role === 'delivery') return <Navigate to="/delivery" replace />;
  if (user.role === 'staff') return <Navigate to="/staff" replace />;
  return <Navigate to="/admin/dashboard" replace />;
};

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <Router>
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Root Redirect */}
            <Route path="/" element={<RoleHomeRedirect />} />

            {/* Admin / Operations Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin', 'receptionist']}>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/orders"
              element={
                <ProtectedRoute allowedRoles={['admin', 'receptionist', 'staff']}>
                  <Orders />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/garments"
              element={
                <ProtectedRoute allowedRoles={['admin', 'receptionist', 'staff']}>
                  <GarmentsKanban />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/pickups"
              element={
                <ProtectedRoute allowedRoles={['admin', 'receptionist', 'delivery']}>
                  <Pickups />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/deliveries"
              element={
                <ProtectedRoute allowedRoles={['admin', 'receptionist', 'delivery']}>
                  <Deliveries />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/customers"
              element={
                <ProtectedRoute allowedRoles={['admin', 'receptionist']}>
                  <Customers />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/services"
              element={
                <ProtectedRoute allowedRoles={['admin', 'receptionist']}>
                  <ServicesPricing />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/staff"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <StaffManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/billing"
              element={
                <ProtectedRoute allowedRoles={['admin', 'receptionist']}>
                  <BillingInvoices />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/analytics"
              element={
                <ProtectedRoute allowedRoles={['admin', 'receptionist']}>
                  <AnalyticsReports />
                </ProtectedRoute>
              }
            />

            {/* Dedicated Staff Workstation */}
            <Route
              path="/staff"
              element={
                <ProtectedRoute allowedRoles={['staff', 'admin']}>
                  <StaffWorkstation />
                </ProtectedRoute>
              }
            />

            {/* Dedicated Delivery Driver View */}
            <Route
              path="/delivery"
              element={
                <ProtectedRoute allowedRoles={['delivery', 'admin']}>
                  <DeliveryDriverDashboard />
                </ProtectedRoute>
              }
            />

            {/* Customer Portal Routes */}
            <Route
              path="/customer"
              element={
                <ProtectedRoute allowedRoles={['customer', 'admin']}>
                  <CustomerHome />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/book"
              element={
                <ProtectedRoute allowedRoles={['customer', 'admin', 'receptionist']}>
                  <BookOrder />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/orders"
              element={
                <ProtectedRoute allowedRoles={['customer', 'admin']}>
                  <CustomerOrders />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/invoices"
              element={
                <ProtectedRoute allowedRoles={['customer', 'admin']}>
                  <CustomerInvoices />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/loyalty"
              element={
                <ProtectedRoute allowedRoles={['customer', 'admin']}>
                  <CustomerLoyalty />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/profile"
              element={
                <ProtectedRoute allowedRoles={['customer', 'admin']}>
                  <CustomerProfile />
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <Toast />
        </Router>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
