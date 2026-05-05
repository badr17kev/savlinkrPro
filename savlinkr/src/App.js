import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { VideoProvider } from './contexts/VideoContext';

// Layouts and Pages
import LandingPage from './pages/LandingPage';
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';
import ProfilePage from './pages/ProfilePage';
import CollectionsPage from './pages/CollectionsPage';
import StatsPage from './pages/StatsPage';
import LinkedAccountsPage from './pages/LinkedAccountsPage';
import DevicesPage from './pages/DevicesPage';
import ActivityPage from './pages/ActivityPage';

import EmailVerification from './pages/auth/EmailVerification';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import './index.css';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <VideoProvider>
          <Routes>
            {/* Public Entry Point */}
            <Route path="/" element={<LandingPage />} />

            {/* Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/verify-email" element={<EmailVerification />} />

            {/* Protected Dashboard Routes */}
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/collections" element={<CollectionsPage />} />
              <Route path="/stats" element={<StatsPage />} />
              <Route path="/accounts" element={<LinkedAccountsPage />} />
              <Route path="/devices" element={<DevicesPage />} />
              <Route path="/activity" element={<ActivityPage />} />
            </Route>

            {/* Fallback Redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </VideoProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;