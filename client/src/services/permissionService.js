import axios from 'axios';

class PermissionService {
  constructor() {
    this.userPermissions = null;
    this.userRole = null;
    this.isAdmin = false;
    this.currentUserId = null;
    this.initializationPromise = null;
  }

  /**
   * Initialize user permissions
   * @param {Object} user - User object from auth context
   */
  async initializePermissions(user) {
    const userId = user?.id || user?.id; // Support both MongoDB (_id) and PostgreSQL (id)
    
    if (!user || !userId) {
      this.clearPermissions();
      return;
    }

    // If we're already initialized for this user, return immediately
    if (this.currentUserId === userId && this.userPermissions !== null) {
      return;
    }

    // If there's already an initialization in progress for this user, wait for it
    if (this.initializationPromise && this.currentUserId === userId) {
      return this.initializationPromise;
    }

    // Start new initialization
    this.currentUserId = userId;
    this.initializationPromise = this._doInitializePermissions(user);
    
    try {
      await this.initializationPromise;
    } finally {
      this.initializationPromise = null;
    }
  }

  /**
   * Internal method to actually initialize permissions
   * @param {Object} user - User object from auth context
   */
  async _doInitializePermissions(user) {
    try {
      // Set basic user info from auth context to avoid API call loop
      this.userRole = user.role;
      this.isAdmin = user.role === 'admin' || user.role === 'Super User';
      
      // For admin users, give all permissions without API call
      if (this.isAdmin) {
        this.userPermissions = Object.values(PermissionService.PERMISSIONS);
      } else {
        // For non-admin users, make API call to get specific permissions
        const userId = user.id || user.id; // Support both MongoDB (_id) and PostgreSQL (id)
        const response = await axios.get(`/api/users/${userId}/permissions`);
        if (response.data.success) {
          this.userPermissions = response.data.data.permissions || [];
        }
      }
    } catch (error) {
      console.error('Failed to load user permissions:', error);
      // Fallback: use role from user object
      this.userRole = user.role;
      this.isAdmin = user.role === 'admin' || user.role === 'Super User';
      this.userPermissions = this.isAdmin ? Object.values(PermissionService.PERMISSIONS) : [];
    }
  }

  /**
   * Clear cached permissions
   */
  clearPermissions() {
    this.userPermissions = null;
    this.userRole = null;
    this.isAdmin = false;
    this.currentUserId = null;
    this.initializationPromise = null;
  }

  /**
   * Force refresh permissions from server
   * @param {Object} user - User object from auth context
   */
  async refreshPermissions(user) {
    console.log('🔄 Force refreshing permissions...');
    
    // Clear current permissions to force reload
    this.userPermissions = null;
    this.initializationPromise = null;
    
    try {
      // Re-initialize permissions
      await this.initializePermissions(user);
      
      console.log('✅ Permissions refreshed:', this.userPermissions?.length || 0, 'permissions loaded');
      
      // Don't trigger event notification here to prevent loops
      // Individual components can call this method when needed
    } catch (error) {
      console.error('❌ Error refreshing permissions:', error);
      throw error;
    }
  }

  /**
   * Refresh permissions and notify components
   * @param {Object} user - User object from auth context
   */
  async refreshPermissionsAndNotify(user) {
    await this.refreshPermissions(user);
    
    // Notify components after refresh is complete
    const permissionEventService = require('./permissionEventService').default;
    permissionEventService.notifyRefresh();
  }

  /**
   * Check if user has a specific permission
   * @param {string} permission - Permission to check
   * @returns {boolean}
   */
  hasPermission(permission) {
    // Admin users bypass all permission checks - they have unrestricted access
    if (this.isAdmin || this.userRole === 'admin' || this.userRole === 'Super User') {
      return true;
    }

    // Check if permissions are loaded
    if (!this.userPermissions) {
      return false;
    }

    return this.userPermissions.includes(permission);
  }

  /**
   * Check if user has any of the specified permissions
   * @param {string[]} permissions - Array of permissions to check
   * @returns {boolean}
   */
  hasAnyPermission(permissions) {
    // Admin users bypass all permission checks - they have unrestricted access
    if (this.isAdmin || this.userRole === 'admin' || this.userRole === 'Super User') {
      return true;
    }

    if (!this.userPermissions || !Array.isArray(permissions)) {
      return false;
    }

    return permissions.some(permission => this.userPermissions.includes(permission));
  }

  /**
   * Check if user has all of the specified permissions
   * @param {string[]} permissions - Array of permissions to check
   * @returns {boolean}
   */
  hasAllPermissions(permissions) {
    // Admin users bypass all permission checks - they have unrestricted access
    if (this.isAdmin || this.userRole === 'admin' || this.userRole === 'Super User') {
      return true;
    }

    if (!this.userPermissions || !Array.isArray(permissions)) {
      return false;
    }

    return permissions.every(permission => this.userPermissions.includes(permission));
  }

  /**
   * Get user's role
   * @returns {string|null}
   */
  getUserRole() {
    return this.userRole;
  }

  /**
   * Check if user is admin
   * @returns {boolean}
   */
  isUserAdmin() {
    return this.isAdmin;
  }

  /**
   * Get all user permissions
   * @returns {string[]|null}
   */
  getUserPermissions() {
    return this.userPermissions;
  }

  /**
   * Permission constants for easy reference
   */
  static PERMISSIONS = {
    // User Management
    USER_READ: 'user:read',
    USER_WRITE: 'user:write',
    USER_DELETE: 'user:delete',
    USER_READ_ALL: 'user:read:all',
    USER_READ_OWN: 'user:read:own',
    USER_READ_SUBORDINATES: 'user:read:subordinates',
    USER_MANAGE_SUBORDINATES: 'user:manage:subordinates',

    // Role Management
    ROLE_READ: 'role:read',
    ROLE_WRITE: 'role:write',
    ROLE_DELETE: 'role:delete',
    ROLE_ASSIGN: 'role:assign',

    // Job Management
    JOB_READ: 'job:read',
    JOB_WRITE: 'job:write',
    JOB_DELETE: 'job:delete',
    JOB_READ_ALL: 'job:read:all',
    JOB_READ_OWN: 'job:read:own',
    JOB_READ_ASSIGNED: 'job:read:assigned',
    JOB_PUBLISH: 'job:publish',
    JOB_ARCHIVE: 'job:archive',
    JOB_ASSIGN: 'job:assign',

    // Client Management
    CLIENT_READ: 'client:read',
    CLIENT_WRITE: 'client:write',
    CLIENT_DELETE: 'client:delete',
    CLIENT_READ_ALL: 'client:read:all',
    CLIENT_READ_ASSIGNED: 'client:read:assigned',
    CLIENT_ASSIGN: 'client:assign',

    // Lead Management
    LEAD_READ: 'lead:read',
    LEAD_WRITE: 'lead:write',
    LEAD_DELETE: 'lead:delete',
    LEAD_READ_ALL: 'lead:read:all',
    LEAD_READ_ASSIGNED: 'lead:read:assigned',
    LEAD_ASSIGN: 'lead:assign',

    // Applicant Management
    APPLICANT_READ: 'applicant:read',
    APPLICANT_WRITE: 'applicant:write',
    APPLICANT_DELETE: 'applicant:delete',
    APPLICANT_READ_ALL: 'applicant:read:all',
    APPLICANT_READ_ASSIGNED: 'applicant:read:assigned',
    APPLICANT_INTERVIEW: 'applicant:interview',
    APPLICANT_HIRE: 'applicant:hire',
    APPLICANT_REJECT: 'applicant:reject',
    APPLICANT_MOVE_STAGE: 'applicant:move_stage',

    // Application Management
    APPLICATION_READ: 'application:read',
    APPLICATION_WRITE: 'application:write',
    APPLICATION_DELETE: 'application:delete',
    APPLICATION_READ_ALL: 'application:read:all',
    APPLICATION_READ_ASSIGNED: 'application:read:assigned',
    APPLICATION_REVIEW: 'application:review',
    APPLICATION_APPROVE: 'application:approve',

    // System Configuration
    JOBSTATUS_READ: 'jobstatus:read',
    JOBSTATUS_WRITE: 'jobstatus:write',
    JOBSTATUS_DELETE: 'jobstatus:delete',
    JOBLOCATION_READ: 'joblocation:read',
    JOBLOCATION_WRITE: 'joblocation:write',
    JOBLOCATION_DELETE: 'joblocation:delete',
    JOBTYPE_READ: 'jobtype:read',
    JOBTYPE_WRITE: 'jobtype:write',
    JOBTYPE_DELETE: 'jobtype:delete',
    PRIORITY_READ: 'priority:read',
    PRIORITY_WRITE: 'priority:write',
    PRIORITY_DELETE: 'priority:delete',
    WORKSTATUS_READ: 'workstatus:read',
    WORKSTATUS_WRITE: 'workstatus:write',
    WORKSTATUS_DELETE: 'workstatus:delete',
    CURRENCY_READ: 'currency:read',
    CURRENCY_WRITE: 'currency:write',
    CURRENCY_DELETE: 'currency:delete',
    PAYRATETYPE_READ: 'payratetype:read',
    PAYRATETYPE_WRITE: 'payratetype:write',
    PAYRATETYPE_DELETE: 'payratetype:delete',

    // Reporting & Analytics
    REPORTS_READ: 'reports:read',
    REPORTS_GENERATE: 'reports:generate',
    REPORTS_EXPORT: 'reports:export',
    ANALYTICS_READ: 'analytics:read',
    DASHBOARD_READ: 'dashboard:read',

    // Workflow Management
    WORKFLOW_READ: 'workflow:read',
    WORKFLOW_WRITE: 'workflow:write',
    WORKFLOW_EXECUTE: 'workflow:execute',
    WORKFLOW_MANAGE: 'workflow:manage',

    // System Administration
    SYSTEM_BACKUP: 'system:backup',
    SYSTEM_RESTORE: 'system:restore',
    SYSTEM_LOGS: 'system:logs',
    SYSTEM_SETTINGS: 'system:settings',

    // Audit & Security
    AUDIT_READ: 'audit:read',
    SECURITY_MANAGE: 'security:manage',
    PERMISSIONS_MANAGE: 'permissions:manage'
  };

  /**
   * Helper methods for common permission checks
   */
  canManageUsers() {
    return this.hasPermission(PermissionService.PERMISSIONS.USER_WRITE);
  }

  canViewAllUsers() {
    return this.hasAnyPermission([
      PermissionService.PERMISSIONS.USER_READ_ALL,
      PermissionService.PERMISSIONS.USER_READ
    ]);
  }

  canManageRoles() {
    return this.hasPermission(PermissionService.PERMISSIONS.ROLE_WRITE);
  }

  canViewRoles() {
    return this.hasPermission(PermissionService.PERMISSIONS.ROLE_READ);
  }

  canManageJobs() {
    return this.hasPermission(PermissionService.PERMISSIONS.JOB_WRITE);
  }

  canViewAllJobs() {
    return this.hasAnyPermission([
      PermissionService.PERMISSIONS.JOB_READ_ALL,
      PermissionService.PERMISSIONS.JOB_READ
    ]);
  }

  canManageApplicants() {
    return this.hasPermission(PermissionService.PERMISSIONS.APPLICANT_WRITE);
  }

  canViewAllApplicants() {
    return this.hasAnyPermission([
      PermissionService.PERMISSIONS.APPLICANT_READ_ALL,
      PermissionService.PERMISSIONS.APPLICANT_READ
    ]);
  }

  canAccessReports() {
    return this.hasPermission(PermissionService.PERMISSIONS.REPORTS_READ);
  }

  canAccessAnalytics() {
    return this.hasPermission(PermissionService.PERMISSIONS.ANALYTICS_READ);
  }

  canManageSystem() {
    return this.hasAnyPermission([
      PermissionService.PERMISSIONS.SYSTEM_SETTINGS,
      PermissionService.PERMISSIONS.SECURITY_MANAGE
    ]);
  }
}

// Create and export a singleton instance
const permissionService = new PermissionService();
export default permissionService;

// Also export the class for testing or multiple instances if needed
export { PermissionService };
