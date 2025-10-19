import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Loading from './Loading';

interface AdminRouteProps {
  children: React.ReactNode;
}

const AdminRoute: React.FC<AdminRouteProps> = ({ children }) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  console.log('AdminRoute - isAuthenticated:', isAuthenticated, 'user role:', user?.role);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" text="Loading..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    console.log('AdminRoute - User not authenticated, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== 'admin') {
    console.log('AdminRoute - User is not admin, showing access denied');
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-600 mb-4">You don't have permission to access this page.</p>
          <p className="text-sm text-gray-500">Only administrators can access this area.</p>
          <p className="text-xs text-gray-400 mt-2">Your role: {user?.role || 'unknown'}</p>
        </div>
      </div>
    );
  }

  console.log('AdminRoute - User is admin, allowing access');
  return <>{children}</>;
};

export default AdminRoute;
