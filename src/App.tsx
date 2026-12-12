import type { ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useAuthStore } from "@/stores/authStore";
import { AppShell } from "@/components/layout/AppShell";
import { ToastViewport } from "@/components/shared/ToastProvider";
import { LoginPage } from "@/features/auth/LoginPage";
import { RegisterPage } from "@/features/auth/RegisterPage";
import { LandingPage } from "@/features/landing/LandingPage";
import { PrivacyPolicyPage } from "@/features/legal/PrivacyPolicyPage";
import { AssetLicensePage } from "@/features/legal/AssetLicensePage";
import { DashboardPage } from "@/features/dashboard/DashboardPage";
import { AttendancePage } from "@/features/attendance/AttendancePage";
import { TimeTrackingPage } from "@/features/time-tracking/TimeTrackingPage";
import { TimesheetsPage } from "@/features/timesheets/TimesheetsPage";
import { EmployeesPage } from "@/features/employees/EmployeesPage";
import { DepartmentsPage } from "@/features/departments/DepartmentsPage";
import { ShiftsPage } from "@/features/shifts/ShiftsPage";
import { LeavesPage } from "@/features/leaves/LeavesPage";
import { PayrollPage } from "@/features/payroll/PayrollPage";
import { ExpensesPage } from "@/features/expenses/ExpensesPage";
import { ReportsPage } from "@/features/reports/ReportsPage";
import { NotificationsPage } from "@/features/notifications/NotificationsPage";
import { SettingsPage } from "@/features/settings/SettingsPage";

function ProtectedRoute({ children }: { children: ReactNode }) {
  const accessToken = useAuthStore((s) => s.accessToken);
  if (!accessToken) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function HomeOrLanding() {
  const accessToken = useAuthStore((s) => s.accessToken);
  if (!accessToken) {
    return <LandingPage />;
  }
  return <AppShell />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route path="/licenses" element={<AssetLicensePage />} />

        <Route path="/" element={<HomeOrLanding />}>
          <Route index element={<DashboardPage />} />
          <Route path="attendance" element={<ProtectedRoute><AttendancePage /></ProtectedRoute>} />
          <Route path="time-tracking" element={<ProtectedRoute><TimeTrackingPage /></ProtectedRoute>} />
          <Route path="timesheets" element={<ProtectedRoute><TimesheetsPage /></ProtectedRoute>} />
          <Route path="employees" element={<ProtectedRoute><EmployeesPage /></ProtectedRoute>} />
          <Route path="departments" element={<ProtectedRoute><DepartmentsPage /></ProtectedRoute>} />
          <Route path="shifts" element={<ProtectedRoute><ShiftsPage /></ProtectedRoute>} />
          <Route path="leaves" element={<ProtectedRoute><LeavesPage /></ProtectedRoute>} />
          <Route path="payroll" element={<ProtectedRoute><PayrollPage /></ProtectedRoute>} />
          <Route path="expenses" element={<ProtectedRoute><ExpensesPage /></ProtectedRoute>} />
          <Route path="reports" element={<ProtectedRoute><ReportsPage /></ProtectedRoute>} />
          <Route path="notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
          <Route path="settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastViewport />
    </BrowserRouter>
  );
}
