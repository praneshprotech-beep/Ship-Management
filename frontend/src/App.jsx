import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Container,
  ClipboardList,
  Ship,
  Users,
  CreditCard,
  FileText,
  Bell,
  BarChart3,
  UserCircle,
  Search,
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { LoadingSpinner } from './components/common/LoadingSpinner';

// Public & Auth Pages
import { PortalEntryPage } from './pages/public/PortalEntryPage';
import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { ServicesPage } from './pages/public/ServicesPage';
import { ContactPage } from './pages/public/ContactPage';
import { ContainersPage } from './pages/public/ContainersPage';
import { ContainerDetailsPage } from './pages/public/ContainerDetailsPage';
import { TrackShipmentPage } from './pages/public/TrackShipmentPage';
import { CustomerLoginPage } from './pages/auth/CustomerLoginPage';
import { CustomerRegisterPage } from './pages/auth/CustomerRegisterPage';
import { AdminLoginPage } from './pages/auth/AdminLoginPage';

// Customer Pages
import { CustomerOverview } from './pages/customer/CustomerOverview';
import { CustomerBookings } from './pages/customer/CustomerBookings';
import { CustomerShipments } from './pages/customer/CustomerShipments';
import { CustomerPayments } from './pages/customer/CustomerPayments';
import { CustomerInvoices } from './pages/customer/CustomerInvoices';
import { CustomerProfile } from './pages/customer/CustomerProfile';
import { NotificationsPage } from './pages/customer/NotificationsPage';

// Admin Pages
import { AdminOverview } from './pages/admin/AdminOverview';
import { AdminContainers } from './pages/admin/AdminContainers';
import { AdminBookings } from './pages/admin/AdminBookings';
import { AdminShipments } from './pages/admin/AdminShipments';
import { AdminCustomers } from './pages/admin/AdminCustomers';
import { AdminPayments } from './pages/admin/AdminPayments';
import { AdminReports } from './pages/admin/AdminReports';

function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner label="Verifying session..." />;
  if (!user) {
    const loginPath = allowedRoles?.includes('ADMIN') ? '/admin/login' : '/customer/login';
    return <Navigate to={loginPath} replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin/dashboard' : '/customer/dashboard'} replace />;
  }
  return <Outlet />;
}

const adminNav = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/containers', label: 'Containers', icon: Container },
  { to: '/admin/bookings', label: 'Bookings', icon: ClipboardList },
  { to: '/admin/shipments', label: 'Shipments', icon: Ship },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { to: '/admin/notifications', label: 'Notifications', icon: Bell },
];

const customerNav = [
  { to: '/customer', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/containers', label: 'Browse Containers', icon: Container },
  { to: '/customer/bookings', label: 'My Bookings', icon: ClipboardList },
  { to: '/customer/shipments', label: 'My Shipments', icon: Ship },
  { to: '/track', label: 'Track Shipment', icon: Search },
  { to: '/customer/payments', label: 'Payments', icon: CreditCard },
  { to: '/customer/invoices', label: 'Invoices', icon: FileText },
  { to: '/customer/notifications', label: 'Notifications', icon: Bell },
  { to: '/customer/profile', label: 'Profile', icon: UserCircle },
];

function AdminShell() {
  return (
    <DashboardLayout title="Admin Operations" navItems={adminNav}>
      <Outlet />
    </DashboardLayout>
  );
}

function CustomerShell() {
  return (
    <DashboardLayout title="Customer Portal" navItems={customerNav}>
      <Outlet />
    </DashboardLayout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<PortalEntryPage />} />
            <Route path="/home" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/containers" element={<ContainersPage />} />
            <Route path="/containers/:id" element={<ContainerDetailsPage />} />
            <Route path="/track" element={<TrackShipmentPage />} />
            <Route path="/customer/login" element={<CustomerLoginPage />} />
            <Route path="/customer/register" element={<CustomerRegisterPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/login" element={<Navigate to="/customer/login" replace />} />
            <Route path="/register" element={<Navigate to="/customer/register" replace />} />

            <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
              <Route path="/admin" element={<AdminShell />}>
                <Route index element={<AdminOverview />} />
                <Route path="dashboard" element={<AdminOverview />} />
                <Route path="containers" element={<AdminContainers />} />
                <Route path="bookings" element={<AdminBookings />} />
                <Route path="shipments" element={<AdminShipments />} />
                <Route path="customers" element={<AdminCustomers />} />
                <Route path="payments" element={<AdminPayments />} />
                <Route path="reports" element={<AdminReports />} />
                <Route path="notifications" element={<NotificationsPage />} />
              </Route>
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['CUSTOMER']} />}>
              <Route path="/customer" element={<CustomerShell />}>
                <Route index element={<CustomerOverview />} />
                <Route path="dashboard" element={<CustomerOverview />} />
                <Route path="bookings" element={<CustomerBookings />} />
                <Route path="shipments" element={<CustomerShipments />} />
                <Route path="payments" element={<CustomerPayments />} />
                <Route path="invoices" element={<CustomerInvoices />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="profile" element={<CustomerProfile />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </SocketProvider>
    </AuthProvider>
  );
}
