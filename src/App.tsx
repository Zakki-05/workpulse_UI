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

function HomeOrDashboard() {
  const accessToken = useAuthStore((s) => s.accessToken);
  if (!accessToken) {
    return <LandingPage />;
  }
  return <Navigate to="/dashboard" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomeOrDashboard />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route path="/licenses" element={<AssetLicensePage />} />

        <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/attendance" element={<AttendancePage />} />
          <Route path="/time-tracking" element={<TimeTrackingPage />} />
          <Route path="/timesheets" element={<TimesheetsPage />} />
          <Route path="/employees" element={<EmployeesPage />} />
          <Route path="/departments" element={<DepartmentsPage />} />
          <Route path="/shifts" element={<ShiftsPage />} />
          <Route path="/leaves" element={<LeavesPage />} />
          <Route path="/payroll" element={<PayrollPage />} />
          <Route path="/expenses" element={<ExpensesPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastViewport />
    </BrowserRouter>
  );
}
