import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute, PublicOnly } from '@/components/common/ProtectedRoute';
import { AppShell } from '@/components/layout/AppShell';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { DashboardPage } from '@/pages/dashboard/DashboardPage';
import { WorkspacesPage } from '@/pages/workspaces/WorkspacesPage';
import { WorkspaceDetailPage } from '@/pages/workspaces/WorkspaceDetailPage';
import { ProjectsPage } from '@/pages/projects/ProjectsPage';
import { ProjectDetailPage } from '@/pages/projects/ProjectDetailPage';
import { TestSuitesPage } from '@/pages/suites/TestSuitesPage';
import { TestCasesPage } from '@/pages/cases/TestCasesPage';
import { TestCaseDetailPage } from '@/pages/cases/TestCaseDetailPage';
import { TestCaseFormPage } from '@/pages/cases/TestCaseFormPage';
import { TestRunsPage } from '@/pages/runs/TestRunsPage';
import { TestRunDetailPage } from '@/pages/runs/TestRunDetailPage';
import { TagsPage } from '@/pages/tags/TagsPage';
import { AutomationPage } from '@/pages/automation/AutomationPage';
import { SettingsPage } from '@/pages/settings/SettingsPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

export default function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicOnly>
            <LoginPage />
          </PublicOnly>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnly>
            <RegisterPage />
          </PublicOnly>
        }
      />
      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/workspaces" element={<WorkspacesPage />} />
        <Route path="/workspaces/:id" element={<WorkspaceDetailPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:id" element={<ProjectDetailPage />} />
        <Route path="/test-suites" element={<TestSuitesPage />} />
        <Route path="/test-cases" element={<TestCasesPage />} />
        <Route path="/test-cases/new" element={<TestCaseFormPage />} />
        <Route path="/test-cases/:id" element={<TestCaseDetailPage />} />
        <Route path="/test-cases/:id/edit" element={<TestCaseFormPage />} />
        <Route path="/test-runs" element={<TestRunsPage />} />
        <Route path="/test-runs/:id" element={<TestRunDetailPage />} />
        <Route path="/tags" element={<TagsPage />} />
        <Route path="/automation" element={<AutomationPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
