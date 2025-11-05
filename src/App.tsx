import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import AuthCallback from './pages/AuthCallback';
import Dashboard from './pages/Dashboard';
import CharactersPage from './pages/CharactersPage';
import CreateStoryPage from './pages/CreateStoryPage';
import StoriesPage from './pages/StoriesPage';
import StoryPlayerPage from './pages/StoryPlayerPage';
import PricingPage from './pages/PricingPage';
import AdminDashboard from './pages/AdminDashboard';
import SuperAdminSetup from './pages/SuperAdminSetup';

// Layout
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Toaster position="top-center" />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          
          {/* Story Player - Public */}
          <Route path="/story/:slug" element={<StoryPlayerPage />} />
          
          {/* Protected Routes */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          
          <Route path="/characters" element={
            <ProtectedRoute>
              <CharactersPage />
            </ProtectedRoute>
          } />
          
          <Route path="/create-story" element={
            <ProtectedRoute>
              <CreateStoryPage />
            </ProtectedRoute>
          } />
          
          <Route path="/stories" element={
            <ProtectedRoute>
              <StoriesPage />
            </ProtectedRoute>
          } />
          
          {/* Admin Routes */}
          <Route path="/admin" element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          } />
          
          {/* Super Admin Setup - Temporary */}
          <Route path="/setup-super-admin" element={<SuperAdminSetup />} />
          
          {/* 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
