const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { User, UserPermission } = require('../models/sequelize');
const logger = require('../utils/logger');
const ErrorResponse = require('../utils/errorResponse');

// Protect routes
exports.protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    logger.security('AUTH_FAILED_NO_TOKEN', null, { ip: req.ip });
    return next(new ErrorResponse('Not authorized to access this route', 401));
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Find user with permissions
    const user = await User.findByPk(decoded.id, {
      include: [
        {
          model: UserPermission,
          as: 'permissions',
          attributes: ['permission']
        }
      ]
    });
    
    if (!user) {
      logger.security('AUTH_FAILED_INVALID_USER', null, { 
        ip: req.ip,
        token: token.substring(0, 10) + '...'
      });
      return next(new ErrorResponse('Not authorized to access this route', 401));
    }

    // Check if user is active
    if (!user.isActive) {
      logger.security('AUTH_FAILED_INACTIVE_USER', user, { ip: req.ip });
      return next(new ErrorResponse('Account is inactive', 401));
    }

    // Format user object for compatibility
    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      permissions: user.permissions ? user.permissions.map(p => p.permission) : [],
      supervisorId: user.supervisorId,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    logger.security('AUTH_SUCCESS', req.user, { ip: req.ip });
    next();
  } catch (err) {
    logger.security('AUTH_FAILED_INVALID_TOKEN', null, { 
      ip: req.ip,
      error: err.message
    });
    return next(new ErrorResponse('Not authorized to access this route', 401));
  }
};

// Enhanced RBAC authorization
exports.authorize = (...roles) => {
  return (req, res, next) => {
    // Admin users bypass all role checks - they have unrestricted access
    if (req.user.role === 'admin') {
      logger.security('AUTH_ROLE_ADMIN_BYPASS', req.user, {
        requiredRoles: roles,
        accessedRoute: req.originalUrl,
        message: 'Admin user bypassed role authorization'
      });
      return next();
    }

    // Check if user's role is authorized
    if (!roles.includes(req.user.role)) {
      logger.security('AUTH_ROLE_FAILED', req.user, {
        requiredRoles: roles,
        attemptedRoute: req.originalUrl
      });
      return res.status(403).json({ 
        msg: `User role ${req.user.role} is not authorized to access this route`,
        requiredRoles: roles
      });
    }
    
    logger.security('AUTH_ROLE_SUCCESS', req.user, {
      requiredRoles: roles,
      accessedRoute: req.originalUrl
    });
    next();
  };
};

// Permission-based authorization
exports.requirePermission = (permission) => {
  return (req, res, next) => {
    // Admin users bypass all permission checks
    if (req.user.role === 'admin') {
      logger.security('AUTH_PERMISSION_ADMIN_BYPASS', req.user, {
        requiredPermission: permission,
        accessedRoute: req.originalUrl,
        message: 'Admin user bypassed permission check'
      });
      return next();
    }

    // Check if user has the required permission
    if (!req.user.permissions || !req.user.permissions.includes(permission)) {
      logger.security('AUTH_PERMISSION_FAILED', req.user, {
        requiredPermission: permission,
        userPermissions: req.user.permissions,
        attemptedRoute: req.originalUrl
      });
      return res.status(403).json({ 
        msg: `Permission '${permission}' is required to access this route`,
        requiredPermission: permission
      });
    }
    
    logger.security('AUTH_PERMISSION_SUCCESS', req.user, {
      requiredPermission: permission,
      accessedRoute: req.originalUrl
    });
    next();
  };
};

// Check if user has any of the specified permissions
exports.requireAnyPermission = (...permissions) => {
  return (req, res, next) => {
    // Admin users bypass all permission checks
    if (req.user.role === 'admin') {
      logger.security('AUTH_PERMISSION_ADMIN_BYPASS', req.user, {
        requiredPermissions: permissions,
        accessedRoute: req.originalUrl,
        message: 'Admin user bypassed permission check'
      });
      return next();
    }

    // Check if user has any of the required permissions
    const hasPermission = permissions.some(permission => 
      req.user.permissions && req.user.permissions.includes(permission)
    );

    if (!hasPermission) {
      logger.security('AUTH_PERMISSION_FAILED', req.user, {
        requiredPermissions: permissions,
        userPermissions: req.user.permissions,
        attemptedRoute: req.originalUrl
      });
      return res.status(403).json({ 
        msg: `One of the following permissions is required: ${permissions.join(', ')}`,
        requiredPermissions: permissions
      });
    }
    
    logger.security('AUTH_PERMISSION_SUCCESS', req.user, {
      requiredPermissions: permissions,
      accessedRoute: req.originalUrl
    });
    next();
  };
};

// Supervisor authorization - user can access their own data or their subordinates' data
exports.requireSupervisorAccess = () => {
  return (req, res, next) => {
    // Admin users bypass all checks
    if (req.user.role === 'admin') {
      return next();
    }

    // If accessing own data, allow
    if (req.params.userId && req.params.userId === req.user.id.toString()) {
      return next();
    }

    // Check if user is a supervisor and accessing subordinate's data
    // This would require additional logic to check supervisor relationships
    // For now, we'll implement basic role-based access
    if (['hr', 'hiring_manager'].includes(req.user.role)) {
      return next();
    }

    logger.security('AUTH_SUPERVISOR_FAILED', req.user, {
      attemptedUserId: req.params.userId,
      attemptedRoute: req.originalUrl
    });
    
    return res.status(403).json({ 
      msg: 'Not authorized to access this user data'
    });
  };
};

// Password reset token generation
exports.generateResetToken = () => {
  const resetToken = crypto.randomBytes(20).toString('hex');
  const resetPasswordToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');
  const resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
  
  return { resetToken, resetPasswordToken, resetPasswordExpire };
};

// Utility function to check if user has permission
exports.hasPermission = (user, permission) => {
  if (user.role === 'admin') return true;
  return user.permissions && user.permissions.includes(permission);
};

// Utility function to check if user has any of the permissions
exports.hasAnyPermission = (user, permissions) => {
  if (user.role === 'admin') return true;
  return permissions.some(permission => 
    user.permissions && user.permissions.includes(permission)
  );
};
