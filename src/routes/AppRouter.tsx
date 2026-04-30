import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "../layouts/AppShell";
import { CustomerDetailPage } from "../pages/CustomerDetailPage";
import { CustomersListPage } from "../pages/CustomersListPage";
import { CustomersNewPage } from "../pages/CustomersNewPage";
import { DashboardPage } from "../pages/DashboardPage";
import { ExpenseCategoriesPage } from "../pages/ExpenseCategoriesPage";
import { ExpenseDetailPage } from "../pages/ExpenseDetailPage";
import { ExpenseNewPage } from "../pages/ExpenseNewPage";
import { ExpensesListPage } from "../pages/ExpensesListPage";
import { InvoiceDetailPage } from "../pages/InvoiceDetailPage";
import { InvoicePrintPage } from "../pages/InvoicePrintPage";
import { InvoicesListPage } from "../pages/InvoicesListPage";
import { JobDetailPage } from "../pages/JobDetailPage";
import { JobNewPage } from "../pages/JobNewPage";
import { JobsListPage } from "../pages/JobsListPage";
import { LoginPage } from "../pages/LoginPage";
import { NotFoundPage } from "../pages/NotFoundPage";
import { ProfilePage } from "../pages/ProfilePage";
import { RegisterPage } from "../pages/RegisterPage";
import { ReportsPage } from "../pages/ReportsPage";
import { TeamListPage } from "../pages/TeamListPage";
import { TeamMemberDetailPage } from "../pages/TeamMemberDetailPage";
import { TeamNewPage } from "../pages/TeamNewPage";
import { ProtectedRoute } from "./ProtectedRoute";

export function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="customers" element={<CustomersListPage />} />
        <Route path="customers/new" element={<CustomersNewPage />} />
        <Route path="customers/:customerId" element={<CustomerDetailPage />} />
        <Route path="jobs" element={<JobsListPage />} />
        <Route path="jobs/new" element={<JobNewPage />} />
        <Route path="jobs/:jobId" element={<JobDetailPage />} />
        <Route path="team" element={<TeamListPage />} />
        <Route path="team/new" element={<TeamNewPage />} />
        <Route path="team/:memberId" element={<TeamMemberDetailPage />} />
        <Route path="invoices" element={<InvoicesListPage />} />
        <Route path="invoices/:invoiceId" element={<InvoiceDetailPage />} />
        <Route path="invoices/:invoiceId/print" element={<InvoicePrintPage />} />
        <Route path="expenses" element={<ExpensesListPage />} />
        <Route path="expenses/new" element={<ExpenseNewPage />} />
        <Route path="expenses/:expenseId" element={<ExpenseDetailPage />} />
        <Route path="expense-categories" element={<ExpenseCategoriesPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="settings/profile" element={<ProfilePage />} />
      </Route>

      <Route path="/404" element={<NotFoundPage />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
}
