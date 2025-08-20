import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/authContext';
import permissionService from '../services/permissionService';
import permissionEventService from '../services/permissionEventService';

/**
 * Custom hook for managing user permissions
 * @returns {Object} Permission utilities and state
 */
export const usePermissions = () => {
  const { user } = useAuth();
  const [permissions, setPermissions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Refresh permissions
  const refreshPermissions = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError(null);
      await permissionService.refreshPermissions(user);
      setPermissions(permissionService.getUserPermissions());
    } catch (err) {
      console.error('Failed to refresh permissions:', err);
      setError(err.message || 'Failed to refresh permissions');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Initialize permissions when user changes
  useEffect(() => {
    const initializePermissions = async () => {
      if (!user) {
        permissionService.clearPermissions();
        setPermissions(null);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        await permissionService.initializePermissions(user);
        setPermissions(permissionService.getUserPermissions());
      } catch (err) {
        console.error('Failed to initialize permissions:', err);
        setError(err.message || 'Failed to load permissions');
      } finally {
        setLoading(false);
      }
    };

    initializePermissions();
  }, [user]);

  // Note: Removed global permission refresh subscription to prevent infinite loops
  // Permission updates are handled by individual components as needed

  // Permission check functions
  const hasPermission = useCallback((permission) => {
    return permissionService.hasPermission(permission);
  }, []);

  const hasAnyPermission = useCallback((permissionArray) => {
    return permissionService.hasAnyPermission(permissionArray);
  }, []);

  const hasAllPermissions = useCallback((permissionArray) => {
    return permissionService.hasAllPermissions(permissionArray);
  }, []);

  // Role and admin checks
  const isAdmin = useCallback(() => {
    return permissionService.isUserAdmin();
  }, []);

  const getUserRole = useCallback(() => {
    return permissionService.getUserRole();
  }, []);

  // Common permission checks
  const canManageUsers = useCallback(() => {
    return permissionService.canManageUsers();
  }, []);

  const canViewAllUsers = useCallback(() => {
    return permissionService.canViewAllUsers();
  }, []);

  const canManageRoles = useCallback(() => {
    return permissionService.canManageRoles();
  }, []);

  const canViewRoles = useCallback(() => {
    return permissionService.canViewRoles();
  }, []);

  const canManageJobs = useCallback(() => {
    return permissionService.canManageJobs();
  }, []);

  const canViewAllJobs = useCallback(() => {
    return permissionService.canViewAllJobs();
  }, []);

  const canManageApplicants = useCallback(() => {
    return permissionService.canManageApplicants();
  }, []);

  const canViewAllApplicants = useCallback(() => {
    return permissionService.canViewAllApplicants();
  }, []);

  const canAccessReports = useCallback(() => {
    return permissionService.canAccessReports();
  }, []);

  const canAccessAnalytics = useCallback(() => {
    return permissionService.canAccessAnalytics();
  }, []);

  const canManageSystem = useCallback(() => {
    return permissionService.canManageSystem();
  }, []);

  return {
    // State
    permissions,
    loading,
    error,
    
    // Permission checks
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    
    // Role checks
    isAdmin,
    getUserRole,
    
    // Common permission checks
    canManageUsers,
    canViewAllUsers,
    canManageRoles,
    canViewRoles,
    canManageJobs,
    canViewAllJobs,
    canManageApplicants,
    canViewAllApplicants,
    canAccessReports,
    canAccessAnalytics,
    canManageSystem,
    
    // Utilities
    refreshPermissions,
    
    // Permission constants
    PERMISSIONS: permissionService.constructor.PERMISSIONS
  };
};

/**
 * Higher-order component for permission-based rendering
 * @param {Object} props - Component props
 * @param {string|string[]} props.permission - Required permission(s)
 * @param {string} props.operator - 'AND' or 'OR' for multiple permissions
 * @param {React.Component} props.children - Component to render if permission is granted
 * @param {React.Component} props.fallback - Component to render if permission is denied
 * @returns {React.Component}
 */
export const PermissionGuard = ({ 
  permission, 
  operator = 'AND', 
  children, 
  fallback = null 
}) => {
  const { hasPermission, hasAnyPermission, hasAllPermissions, loading } = usePermissions();

  if (loading) {
    return fallback;
  }

  let hasRequiredPermission = false;

  if (Array.isArray(permission)) {
    hasRequiredPermission = operator === 'OR' 
      ? hasAnyPermission(permission)
      : hasAllPermissions(permission);
  } else {
    hasRequiredPermission = hasPermission(permission);
  }

  return hasRequiredPermission ? children : fallback;
};

/**
 * Hook for conditional rendering based on permissions
 * @param {string|string[]} permission - Required permission(s)
 * @param {string} operator - 'AND' or 'OR' for multiple permissions
 * @returns {boolean} Whether the user has the required permission(s)
 */
export const usePermissionCheck = (permission, operator = 'AND') => {
  const { hasPermission, hasAnyPermission, hasAllPermissions, loading } = usePermissions();

  if (loading || !permission) {
    return false;
  }

  if (Array.isArray(permission)) {
    return operator === 'OR' 
      ? hasAnyPermission(permission)
      : hasAllPermissions(permission);
  }

  return hasPermission(permission);
};

export default usePermissions;
