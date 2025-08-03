
import React from 'react';
import { HashRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { TaskProvider } from './contexts/TaskContext';
import { CommunityProvider } from './contexts/CommunityContext';
import LoginPage from './pages/LoginPage';
import DashboardPage from './components/layout/DashboardPage';
import CreateTaskPage from './contexts/CreateTaskPage';
import FindTasksPage from './pages/FindTasksPage';
import ProTipsPage from './pages/ProTipsPage';
import Layout from './components/layout/Layout';
import DeveloperDashboardPage from './DeveloperDashboardPage';
import HistoryPage from './pages/HistoryPage';
import LeaderboardPage from './pages/LeaderboardPage';
import ShopPage from './pages/ShopPage';
import ProfilePage from './ProfilePage';

// This component protects routes that require a user to be logged in.
const ProtectedLayout: React.FC = () => {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  // The Layout component now wraps an Outlet, which renders the child routes.
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
};

const UserDashboardRoute: React.FC = () => {
  const { user } = useAuth();
  // if dev, redirect from user dashboard to dev dashboard
  if (user?.role === 'developer') {
    return <Navigate to="/developer" replace />;
  }
  return <DashboardPage />;
};

// This component protects the developer-specific route.
const DeveloperProtectedRoute: React.FC = () => {
    const { user } = useAuth();
    // Redirect if not logged in or not a developer
    if (!user || user.role !== 'developer') {
        return <Navigate to="/dashboard" replace />;
    }
    // Render the developer page if authorized
    return <DeveloperDashboardPage />;
};

// This component determines the initial landing page after login.
const LandingRedirect: React.FC = () => {
    const { user } = useAuth();
    if (!user) return <Navigate to="/login" replace />; 
    
    // Redirect based on user role.
    return user.role === 'developer' 
      ? <Navigate to="/developer" replace />
      : <Navigate to="/dashboard" replace />;
};

// This component redirects /profile to the current user's specific profile page.
const ProfileRedirect: React.FC = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={`/profile/${user.username}`} replace />;
};


const App: React.FC = () => {
  return (
    <AuthProvider>
      <CommunityProvider>
        <TaskProvider>
            <RouterSetup />
        </TaskProvider>
      </CommunityProvider>
    </AuthProvider>
  );
};

const RouterSetup: React.FC = () => {
  return (
    <HashRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        
        {/* All protected routes are now children of the ProtectedLayout route */}
        <Route element={<ProtectedLayout />}>
          <Route path="/" element={<LandingRedirect />} />
          <Route path="dashboard" element={<UserDashboardRoute />} />
          <Route path="create-task" element={<CreateTaskPage />} />
          <Route path="find-tasks" element={<FindTasksPage />} />
          <Route path="pro-tips" element={<ProTipsPage />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="leaderboard" element={<LeaderboardPage />} />
          <Route path="shop" element={<ShopPage />} />
          <Route path="profile" element={<ProfileRedirect />} />
          <Route path="profile/:username" element={<ProfilePage />} />
          <Route path="developer" element={<DeveloperProtectedRoute />} />
        </Route>

        {/* Catch-all for any other path, redirects to the main entry point */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
};


export default App;
