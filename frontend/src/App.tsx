import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import DashboardLayout from "./components/dashboard/DashboardLayout";
import DashboardOverview from "./components/dashboard/DashboardOverview";
import ApplicationManager from "./components/dashboard/ApplicationManager";
import DocumentationView from "./components/dashboard/DocumentationView";
import SettingsView from "./components/dashboard/SettingsView";
import MessagesView from "./components/dashboard/MessagesView";
import UserProfileView from "./components/dashboard/UserProfileView";
import Marketplace from "./pages/Marketplace";
import MarketplaceDetails from "./pages/MarketplaceDetails";
import ApplicationCodeEditor from "./pages/ApplicationCodeEditor";

import ActivityLogView from "./components/dashboard/ActivityLogView";
import PrivacyPolicyView from "./components/dashboard/PrivacyPolicyView";

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
};

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <DashboardLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard/overview" replace />} />
        <Route path="overview" element={<DashboardOverview />} />
        <Route path="marketplace" element={<Marketplace />} />
        <Route path="marketplace/:appName" element={<MarketplaceDetails />} />
        <Route path="applications" element={<ApplicationManager />} />
        <Route path="applications/:appId" element={<ApplicationManager />} />
        <Route
          path="applications/:appId/:versionNumber"
          element={<ApplicationManager />}
        />
        <Route
          path="applications/:appId/versions/:versionId/editor"
          element={<ApplicationCodeEditor />}
        />
        <Route
          path="applications/:appId/:versionNumber/*"
          element={<ApplicationManager />}
        />
        <Route path="documentation" element={<DocumentationView />} />
        <Route path="documentation/:appName" element={<DocumentationView />} />
        <Route
          path="documentation/:appName/:versionNumber"
          element={<DocumentationView />}
        />
        <Route path="settings" element={<SettingsView />} />
        <Route path="profile" element={<UserProfileView />} />

        <Route path="messages" element={<MessagesView />} />
        <Route path="activity" element={<ActivityLogView />} />
        <Route path="privacy-policy" element={<PrivacyPolicyView />} />
      </Route>
      <Route path="/" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
};

import { NotificationProvider } from "./context/NotificationContext";

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <NotificationProvider>
          <AppRoutes />
        </NotificationProvider>
      </AuthProvider>
    </Router>
  );
};

export default App;
