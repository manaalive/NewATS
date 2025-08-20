import React from 'react';
import { useAuth } from '../context/authContext';
import { usePermissions } from '../hooks/usePermissions';
import { Navigate } from 'react-router-dom';
import { Box, Typography, CircularProgress } from '@mui/material';

/**
 * PermissionProtectedRoute - A route component that protects pages based on permissions
 * This replaces the old role-based ProtectedRoute with permission-based access control
 * 
 * @param {Object} props
 * @param {React.ReactNode} props.children - The component to render if access is granted
 * @param {string|string[]} props.permissions - Required permission(s) to access the route
 * @param {string} props.operator - 'AND' or 'OR' for multiple permissions (default: 'OR')
 * @param {string} props.redirectTo - Where to redirect if unauthorized (default: '/login')
 * @param {React.ReactNode} props.fallback - Custom unauthorized component
 * @returns {React.ReactNode}
 */
function PermissionProtectedRoute({ 
  children, 
  permissions, 
  operator = 'OR',
  redirectTo = '/login',
  fallback 
}) {
  const { user, loading: authLoading } = useAuth();
  const { hasPermission, hasAnyPermission, hasAllPermissions, loading: permissionsLoading } = usePermissions();

  // Show loading while authentication or permissions are loading
  if (authLoading || permissionsLoading) {
    return (
      <Box 
        display="flex" 
        justifyContent="center" 
        alignItems="center" 
        minHeight="50vh"
        flexDirection="column"
        gap={2}
      >
        <CircularProgress />
        <Typography variant="body2" color="text.secondary">
          Loading permissions...
        </Typography>
      </Box>
    );
  }

  // Redirect to login if not authenticated
  if (!user) {
    return <Navigate to={redirectTo} state={{ from: window.location.pathname }} replace />;
  }

  // If no permissions specified, just check authentication
  if (!permissions) {
    return children;
  }

  // Check permissions
  let hasRequiredPermission = false;

  if (Array.isArray(permissions)) {
    hasRequiredPermission = operator === 'AND' 
      ? hasAllPermissions(permissions)
      : hasAnyPermission(permissions);
  } else {
    hasRequiredPermission = hasPermission(permissions);
  }

  // If user doesn't have required permissions, show unauthorized message
  if (!hasRequiredPermission) {
    console.warn('PermissionProtectedRoute: Missing required permissions', {
      required: permissions,
      operator,
      userRole: user?.role,
      userPermissions: user?.permissions
    });

    // Use custom fallback if provided
    if (fallback) {
      return fallback;
    }

    // Default unauthorized component
    return (
      <Box 
        display="flex" 
        justifyContent="center" 
        alignItems="center" 
        minHeight="50vh"
        flexDirection="column"
        gap={2}
        p={4}
      >
        <Typography variant="h4" color="error" gutterBottom>
          Access Denied
        </Typography>
        <Typography variant="h6" color="text.secondary" gutterBottom>
          Insufficient Permissions
        </Typography>
        <Typography variant="body1" color="text.secondary" textAlign="center">
          You don't have the required permissions to access this page.
        </Typography>
        <Typography variant="body2" color="text.secondary" textAlign="center">
          Required: {Array.isArray(permissions) ? permissions.join(` ${operator} `) : permissions}
        </Typography>
        <Typography variant="caption" color="text.secondary" textAlign="center">
          Contact your administrator if you believe this is an error.
        </Typography>
      </Box>
    );
  }

  return children;
}

export default PermissionProtectedRoute;
