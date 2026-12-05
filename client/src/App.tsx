import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import DashboardLayout from './components/layout/DashboardLayout';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import TrackTripPage from './pages/public/TrackTripPage';
import PricingPage from './pages/public/PricingPage';
import ApiDocsPage from './pages/public/ApiDocsPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Customer Pages
import CustomerDashboard from './pages/customer/CustomerDashboard';
import NewBookingPage from './pages/customer/NewBookingPage';
import MyBookingsPage from './pages/customer/MyBookingsPage';
import BookingDetailPage from './pages/customer/BookingDetailPage';
import CustomerPaymentsPage from './pages/customer/CustomerPaymentsPage';
import CustomerProfilePage from './pages/customer/CustomerProfilePage';

// Driver Pages
import DriverDashboard from './pages/driver/DriverDashboard';
import IncomingRequestsPage from './pages/driver/IncomingRequestsPage';
import DriverTripsPage from './pages/driver/DriverTripsPage';
import ActiveTripConsole from './pages/driver/ActiveTripConsole';
import VehicleManagerPage from './pages/driver/VehicleManagerPage';
import DriverEarningsPage from './pages/driver/DriverEarningsPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import DriverVerificationsPage from './pages/admin/DriverVerificationsPage';
import FleetManagementPage from './pages/admin/FleetManagementPage';
import BookingsAdminPage from './pages/admin/BookingsAdminPage';
import UsersPage from './pages/admin/UsersPage';
import AuditLogsPage from './pages/admin/AuditLogsPage';

export const App: React.FC = () => {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/track" element={<TrackTripPage />} />
      <Route path="/pricing" element={<PricingPage />} />
      <Route path="/api-docs" element={<ApiDocsPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Customer Portal */}
      <Route path="/customer" element={<DashboardLayout requiredRole="CUSTOMER" />}>
        <Route index element={<CustomerDashboard />} />
        <Route path="book" element={<NewBookingPage />} />
        <Route path="bookings" element={<MyBookingsPage />} />
        <Route path="bookings/:id" element={<BookingDetailPage />} />
        <Route path="payments" element={<CustomerPaymentsPage />} />
        <Route path="profile" element={<CustomerProfilePage />} />
      </Route>

      {/* Driver Portal */}
      <Route path="/driver" element={<DashboardLayout requiredRole="DRIVER" />}>
        <Route index element={<DriverDashboard />} />
        <Route path="requests" element={<IncomingRequestsPage />} />
        <Route path="trips" element={<DriverTripsPage />} />
        <Route path="trips/:id" element={<ActiveTripConsole />} />
        <Route path="vehicles" element={<VehicleManagerPage />} />
        <Route path="earnings" element={<DriverEarningsPage />} />
      </Route>

      {/* Admin Portal */}
      <Route path="/admin" element={<DashboardLayout requiredRole="ADMIN" />}>
        <Route index element={<AdminDashboard />} />
        <Route path="verifications" element={<DriverVerificationsPage />} />
        <Route path="fleet" element={<FleetManagementPage />} />
        <Route path="bookings" element={<BookingsAdminPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="audit-logs" element={<AuditLogsPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
