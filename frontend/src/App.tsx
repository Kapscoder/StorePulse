import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

// Lazy-loaded pages for route-level code splitting
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ChangePassword = lazy(() => import('./pages/ChangePassword'));

// Admin
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminUserList = lazy(() => import('./pages/admin/AdminUserList'));
const AdminUserDetail = lazy(() => import('./pages/admin/AdminUserDetail'));
const AddUser = lazy(() => import('./pages/admin/AddUser'));
const AdminStoreList = lazy(() => import('./pages/admin/AdminStoreList'));
const AddStore = lazy(() => import('./pages/admin/AddStore'));

// User
const UserStoreList = lazy(() => import('./pages/user/UserStoreList'));

// Owner
const OwnerDashboard = lazy(() => import('./pages/owner/OwnerDashboard'));

const PageLoader: React.FC = () => (
  <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 animate-pulse space-y-4">
    <div className="h-7 w-48 bg-slate-200 rounded-lg" />
    <div className="h-48 bg-slate-200 rounded-2xl" />
  </div>
);

const RoleRedirect: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  if (user?.role === 'store_owner') return <Navigate to="/owner/dashboard" replace />;
  return <Navigate to="/stores" replace />;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-slate-50 text-slate-900">
          <Navbar />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              className: 'text-sm font-medium rounded-xl shadow-lg border border-slate-200/80',
            }}
          />
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/" element={<RoleRedirect />} />

              {/* Admin routes */}
              <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
              <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><AdminUserList /></ProtectedRoute>} />
              <Route path="/admin/users/new" element={<ProtectedRoute allowedRoles={['admin']}><AddUser /></ProtectedRoute>} />
              <Route path="/admin/users/:id" element={<ProtectedRoute allowedRoles={['admin']}><AdminUserDetail /></ProtectedRoute>} />
              <Route path="/admin/stores" element={<ProtectedRoute allowedRoles={['admin']}><AdminStoreList /></ProtectedRoute>} />
              <Route path="/admin/stores/new" element={<ProtectedRoute allowedRoles={['admin']}><AddStore /></ProtectedRoute>} />

              {/* Normal user routes */}
              <Route path="/stores" element={<ProtectedRoute allowedRoles={['normal_user']}><UserStoreList /></ProtectedRoute>} />

              {/* Store owner routes */}
              <Route path="/owner/dashboard" element={<ProtectedRoute allowedRoles={['store_owner']}><OwnerDashboard /></ProtectedRoute>} />

              {/* Shared */}
              <Route path="/change-password" element={<ProtectedRoute allowedRoles={['normal_user', 'store_owner']}><ChangePassword /></ProtectedRoute>} />

              {/* Fallback */}
              <Route path="*" element={<RoleRedirect />} />
            </Routes>
          </Suspense>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
