import { useAuth } from '../context/authContext';
import { Navigate } from 'react-router-dom';
import { Box, Typography } from '@mui/material';

function ProtectedRoute({ children, roles }) {
  const { user, loading, hasRole } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: window.location.pathname }} replace />;
  }

  if (roles && !roles.some(role => hasRole(role))) {
    console.warn('ProtectedRoute: Missing required roles', {
      required: roles,
      actual: user?.roles
    });
    return (
      <Box p={4} textAlign="center">
        <Typography variant="h5" color="error">
          Unauthorized Access
        </Typography>
        <Typography>
          You don't have permission to view this page. Required roles: {roles.join(', ')}
        </Typography>
      </Box>
    );
  }

  return children;
}

export default ProtectedRoute;
