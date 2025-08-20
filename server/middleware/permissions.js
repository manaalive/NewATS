const ErrorResponse = require('../utils/errorResponse');
const logger = require('../utils/logger');

// Database switcher - use PostgreSQL or MongoDB models based on environment
const usePostgreSQL = process.env.USE_POSTGRESQL === 'true';

let UserModel, RoleModel;

if (usePostgreSQL) {
  // PostgreSQL models
  const { User, Role } = require('../models/sequelize');
  UserModel = User;
  RoleModel = Role;
} else {
  // MongoDB models
  UserModel = require('../models/User');
  RoleModel = require('../models/Role');
}

/**
 * Permission-based middleware for granular access control
 * @param {string|string[]} requiredPermissions - Single permission or array of permissions
 * @param {string} operator - 'AND' (all permissions required) or 'OR' (any permission required)
 */
exports.requirePermissions = (requiredPermissions, operator = 'AND') => {
  return async (req, res, next) => {
    try {
      // Ensure user is authenticated
      if (!req.user) {
        return next(new ErrorResponse('Authentication required', 401));
      }

      // Admin users bypass all permission checks - they have unrestricted access
      if (req.user.role === 'admin') {
        logger.security('PERMISSION_GRANTED_ADMIN_BYPASS', req.user, {
          requiredPermissions,
          route: req.originalUrl,
          message: 'Admin user bypassed permission check'
        });
        return next();
      }

      // Get user permissions (already loaded by auth middleware for PostgreSQL)
      const userPermissions = usePostgreSQL ? 
        (req.user.permissions || []) : 
        await getUserPermissionsFromRole(req.user.role);
      
      const permissions = Array.isArray(requiredPermissions) ? requiredPermissions : [requiredPermissions];

      // Check permissions based on operator
      let hasPermission = false;
      if (operator === 'OR') {
        hasPermission = permissions.some(permission => userPermissions.includes(permission));
      } else {
        hasPermission = permissions.every(permission => userPermissions.includes(permission));
      }

      if (!hasPermission) {
        logger.security('PERMISSION_DENIED', req.user, {
          requiredPermissions: permissions,
          userPermissions,
          operator,
          route: req.originalUrl
        });
        return next(new ErrorResponse(
          `Insufficient permissions. Required: ${permissions.join(operator === 'OR' ? ' OR ' : ' AND ')}`,
          403
        ));
      }

      logger.security('PERMISSION_GRANTED', req.user, {
        requiredPermissions: permissions,
        operator,
        route: req.originalUrl
      });
      next();
    } catch (error) {
      logger.errorHandler(error, 'Permission check error');
      next(new ErrorResponse('Permission check failed', 500));
    }
  };
};

/**
 * Check if user has specific permission (utility function)
 * @param {Object} user - User object
 * @param {string} permission - Permission to check
 * @returns {boolean}
 */
exports.hasPermission = async (user, permission) => {
  try {
    // Admin users have all permissions
    if (user.role === 'admin') {
      return true;
    }

    // Only support PostgreSQL now
    if (!usePostgreSQL) {
      return false;
    }

    // For PostgreSQL, permissions are already loaded in user object
    return user.permissions && user.permissions.includes(permission);
  } catch (error) {
    logger.errorHandler(error, 'Permission check utility error');
    return false;
  }
};

/**
 * Resource ownership middleware - checks if user owns the resource or has permission
 * @param {string} resourceModel - Model name (e.g., 'User', 'Job')
 * @param {string} permission - Required permission if not owner
 * @param {string} ownerField - Field that contains owner ID (default: 'createdBy')
 */
exports.requireOwnershipOrPermission = (resourceModel, permission, ownerField = 'createdBy') => {
  return async (req, res, next) => {
    try {
      // Only support PostgreSQL now
      if (!usePostgreSQL) {
        return next(new ErrorResponse('MongoDB support deprecated', 500));
      }

      // Use Sequelize models
      const models = require('../models/sequelize');
      const Model = models[resourceModel];
      if (!Model) {
        return next(new ErrorResponse(`Model ${resourceModel} not found`, 500));
      }
      
      const resource = await Model.findByPk(req.params.id);
      if (!resource) {
        return next(new ErrorResponse(`${resourceModel} not found`, 404));
      }

      // Check if user owns the resource
      const userId = req.user.id;
      const resourceOwnerId = resource[ownerField];
      const isOwner = resourceOwnerId && resourceOwnerId.toString() === userId.toString();
      
      if (isOwner) {
        logger.security('ACCESS_GRANTED_OWNER', req.user, {
          resourceModel,
          resourceId: req.params.id,
          route: req.originalUrl
        });
        return next();
      }

      // If not owner, check permission
      const hasRequiredPermission = await exports.hasPermission(req.user, permission);
      if (hasRequiredPermission) {
        logger.security('ACCESS_GRANTED_PERMISSION', req.user, {
          permission,
          resourceModel,
          resourceId: req.params.id,
          route: req.originalUrl
        });
        return next();
      }

      logger.security('ACCESS_DENIED_NOT_OWNER_NO_PERMISSION', req.user, {
        permission,
        resourceModel,
        resourceId: req.params.id,
        route: req.originalUrl
      });
      return next(new ErrorResponse('Access denied: insufficient permissions', 403));
    } catch (error) {
      logger.errorHandler(error, 'Ownership check error');
      next(new ErrorResponse('Access check failed', 500));
    }
  };
};

/**
 * Hierarchical permission middleware - checks supervisor relationships
 * @param {string} permission - Required permission
 * @param {boolean} allowSupervisorAccess - Allow supervisors to access subordinate data
 */
exports.requireHierarchicalPermission = (permission, allowSupervisorAccess = true) => {
  return async (req, res, next) => {
    try {
      // First check if user has the required permission
      const hasDirectPermission = await exports.hasPermission(req.user, permission);
      if (hasDirectPermission) {
        return next();
      }

      // If supervisor access is allowed, check hierarchy
      if (allowSupervisorAccess && req.params.id) {
        // Only support PostgreSQL now
        if (!usePostgreSQL) {
          return next(new ErrorResponse('MongoDB support deprecated', 500));
        }

        const targetUser = await UserModel.findByPk(req.params.id);
        const userId = req.user.id;
        const supervisorId = targetUser?.supervisor;
        
        if (targetUser && supervisorId && supervisorId.toString() === userId.toString()) {
          logger.security('ACCESS_GRANTED_SUPERVISOR', req.user, {
            permission,
            subordinateId: req.params.id,
            route: req.originalUrl
          });
          return next();
        }
      }

      logger.security('HIERARCHICAL_ACCESS_DENIED', req.user, {
        permission,
        targetId: req.params.id,
        route: req.originalUrl
      });
      return next(new ErrorResponse('Access denied: insufficient hierarchical permissions', 403));
    } catch (error) {
      logger.errorHandler(error, 'Hierarchical permission check error');
      next(new ErrorResponse('Hierarchical access check failed', 500));
    }
  };
};

/**
 * Field-level permission middleware - filters response based on permissions
 * @param {Object} fieldPermissions - Object mapping fields to required permissions
 */
exports.filterFieldsByPermissions = (fieldPermissions) => {
  return async (req, res, next) => {
    const originalSend = res.send;
    
    res.send = async function(data) {
      try {
        if (req.user && req.user.role !== 'admin' && data) {
          const parsedData = typeof data === 'string' ? JSON.parse(data) : data;
          
          if (parsedData.success && parsedData.data) {
            const filteredData = await filterDataByPermissions(
              parsedData.data, 
              fieldPermissions, 
              req.user
            );
            parsedData.data = filteredData;
            return originalSend.call(this, JSON.stringify(parsedData));
          }
        }
        return originalSend.call(this, data);
      } catch (error) {
        logger.errorHandler(error, 'Field filtering error');
        return originalSend.call(this, data);
      }
    };
    
    next();
  };
};

/**
 * Helper function to get user permissions from role (deprecated - MongoDB only)
 */
async function getUserPermissionsFromRole(roleName) {
  try {
    // This function is deprecated and should not be used with PostgreSQL
    if (usePostgreSQL) {
      logger.errorHandler(new Error('getUserPermissionsFromRole called with PostgreSQL'), 'Deprecated function usage');
      return [];
    }
    
    // MongoDB support deprecated
    return [];
  } catch (error) {
    logger.errorHandler(error, 'Error getting user permissions from role');
    return [];
  }
}

/**
 * Helper function to filter data based on field permissions
 */
async function filterDataByPermissions(data, fieldPermissions, user) {
  if (!data || !fieldPermissions) return data;

  const userPermissions = usePostgreSQL ? 
    (user.permissions || []) : 
    await getUserPermissionsFromRole(user.role);

  const filterObject = (obj) => {
    const filtered = { ...obj };
    
    Object.keys(fieldPermissions).forEach(field => {
      const requiredPermission = fieldPermissions[field];
      if (!userPermissions.includes(requiredPermission)) {
        delete filtered[field];
      }
    });
    
    return filtered;
  };

  if (Array.isArray(data)) {
    return data.map(filterObject);
  } else {
    return filterObject(data);
  }
}
