import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';

// this entire file is similar to auth route gaurd in angular

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading session...</div>;
  }

  if (!user) {
    //clears browser history/cache and return to login using replace
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;