import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotAuthorizedPage from '../pages/NotAuthorizedPage';

export default function ProtectedRoute({ allowedRole, children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#0D9488] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return <NotAuthorizedPage />;
  }

  return children;
}
