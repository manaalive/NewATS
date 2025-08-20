import React from 'react';
import { usePermissions } from '../../hooks/usePermissions';

/**
 * PermissionGuard - A component that conditionally renders children based on permissions
 * This is the centralized access control component for the entire application
 * 
 * @param {Object} props
 * @param {string|string[]} props.permissions - Required permission(s)
 * @param {string} props.operator - 'AND' or 'OR' for multiple permissions (default: 'OR')
 * @param {React.ReactNode} props.children - Content to render if permission is granted
 * @param {React.ReactNode} props.fallback - Content to render if permission is denied (default: null)
 * @param {boolean} props.showFallback - Whether to show fallback content (default: false)
 * @returns {React.ReactNode}
 */
const PermissionGuard = ({ 
  permissions, 
  operator = 'OR', 
  children, 
  fallback = null,
  showFallback = false 
}) => {
  const { hasPermission, hasAnyPermission, hasAllPermissions, loading } = usePermissions();

  // Show nothing while loading permissions
  if (loading) {
    return showFallback ? fallback : null;
  }

  // If no permissions specified, deny access
  if (!permissions) {
    return showFallback ? fallback : null;
  }

  let hasRequiredPermission = false;

  if (Array.isArray(permissions)) {
    hasRequiredPermission = operator === 'AND' 
      ? hasAllPermissions(permissions)
      : hasAnyPermission(permissions);
  } else {
    hasRequiredPermission = hasPermission(permissions);
  }

  return hasRequiredPermission ? children : (showFallback ? fallback : null);
};

/**
 * Hook for permission-based conditional logic
 * Use this when you need to conditionally execute code based on permissions
 * 
 * @param {string|string[]} permissions - Required permission(s)
 * @param {string} operator - 'AND' or 'OR' for multiple permissions (default: 'OR')
 * @returns {boolean} Whether the user has the required permission(s)
 */
export const usePermissionCheck = (permissions, operator = 'OR') => {
  const { hasPermission, hasAnyPermission, hasAllPermissions, loading } = usePermissions();

  if (loading || !permissions) {
    return false;
  }

  if (Array.isArray(permissions)) {
    return operator === 'AND' 
      ? hasAllPermissions(permissions)
      : hasAnyPermission(permissions);
  }

  return hasPermission(permissions);
};

/**
 * Higher-order component for permission-based page protection
 * Use this to wrap entire pages that require specific permissions
 * 
 * @param {React.Component} WrappedComponent - Component to wrap
 * @param {string|string[]} requiredPermissions - Required permission(s)
 * @param {string} operator - 'AND' or 'OR' for multiple permissions
 * @param {React.Component} UnauthorizedComponent - Component to show when unauthorized
 */
export const withPermissions = (
  WrappedComponent, 
  requiredPermissions, 
  operator = 'OR',
  UnauthorizedComponent = () => (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '50vh',
      flexDirection: 'column',
      gap: '1rem'
    }}>
      <h2>Access Denied</h2>
      <p>You don't have permission to access this page.</p>
    </div>
  )
) => {
  return function PermissionProtectedComponent(props) {
    const hasAccess = usePermissionCheck(requiredPermissions, operator);
    
    return hasAccess ? (
      <WrappedComponent {...props} />
    ) : (
      <UnauthorizedComponent />
    );
  };
};

export default PermissionGuard;
