import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import PublicLayout from "../layouts/PublicLayout";
import CustomerLayout from "../layouts/CustomerLayout";
import AdminLayout from "../layouts/AdminLayout";
import ProtectedRoute from "./ProtectedRoute";
import AdminRoute from "./AdminRoute";
import { LoadingSpinner } from "../components/common/LoadingSpinner";

const HomePage = lazy(() => import("../pages/public/HomePage"));
const FieldsPage = lazy(() => import("../pages/public/FieldsPage"));
const FieldDetailPage = lazy(() => import("../pages/public/FieldDetailPage"));
const NotFoundPage = lazy(() => import("../pages/public/NotFoundPage"));
const AuthPage = lazy(() => import("../pages/auth/AuthPage"));
const ForgotPasswordPage = lazy(
  () => import("../pages/auth/ForgotPasswordPage"),
);
const ResetPasswordPage = lazy(() => import("../pages/auth/ResetPasswordPage"));
const CreateBookingPage = lazy(
  () => import("../pages/customer/CreateBookingPage"),
);
const CustomerDashboard = lazy(
  () => import("../pages/customer/CustomerDashboard"),
);
const MyBookingsPage = lazy(() => import("../pages/customer/MyBookingsPage"));
const BookingDetailPage = lazy(
  () => import("../pages/customer/BookingDetailPage"),
);
const PaymentPage = lazy(() => import("../pages/customer/PaymentPage"));
const ProfilePage = lazy(() => import("../pages/customer/ProfilePage"));
const AdminDashboard = lazy(() => import("../pages/admin/AdminDashboard"));
const AdminFieldsPage = lazy(() => import("../pages/admin/AdminFieldsPage"));
const AdminSchedulesPage = lazy(
  () => import("../pages/admin/AdminSchedulesPage"),
);
const AdminBookingsPage = lazy(
  () => import("../pages/admin/AdminBookingsPage"),
);
const AdminPaymentsPage = lazy(
  () => import("../pages/admin/AdminPaymentsPage"),
);
const AdminUsersPage = lazy(() => import("../pages/admin/AdminUsersPage"));
const AdminReportsPage = lazy(() => import("../pages/admin/AdminReportsPage"));
const AdminSettingsPage = lazy(
  () => import("../pages/admin/AdminSettingsPage"),
);

export default function AppRoutes() {
  return (
    <Suspense fallback={<LoadingSpinner label="Memuat halaman..." />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="lapangan" element={<FieldsPage />} />
          <Route path="lapangan/:slug" element={<FieldDetailPage />} />
        </Route>
        <Route path="login" element={<AuthPage />} />
        <Route path="register" element={<AuthPage mode="register" />} />
        <Route path="lupa-password" element={<ForgotPasswordPage />} />
        <Route path="reset-password" element={<ResetPasswordPage />} />
        <Route
          element={
            <ProtectedRoute>
              <CustomerLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<CustomerDashboard />} />
          <Route path="booking/baru" element={<CreateBookingPage />} />
          <Route path="booking-saya" element={<MyBookingsPage />} />
          <Route path="booking-saya/:id" element={<BookingDetailPage />} />
          <Route path="pembayaran/:id" element={<PaymentPage />} />
          <Route path="profil" element={<ProfilePage />} />
        </Route>
        <Route
          path="admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="lapangan" element={<AdminFieldsPage />} />
          <Route path="jadwal" element={<AdminSchedulesPage />} />
          <Route path="booking" element={<AdminBookingsPage />} />
          <Route path="pembayaran" element={<AdminPaymentsPage />} />
          <Route path="pengguna" element={<AdminUsersPage />} />
          <Route path="laporan" element={<AdminReportsPage />} />
          <Route path="pengaturan" element={<AdminSettingsPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
