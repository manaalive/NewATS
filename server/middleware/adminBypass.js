const logger = require('../utils/logger');

/**
 * Middleware that allows admin users to bypass all permission checks
 * For non-admin users, it falls back to the provided middleware
 * @param {Function} fallbackMiddleware - Middleware to use for non-admin users
 * @returns {Function} Express middleware
 */
exports.adminBypassOr = (fallbackMiddleware) => {
  return async (req, res, next) => {
    try {
      // Admin users bypass all checks
      if (req.user && req.user.role === 'admin') {
        logger.security('ADMIN_BYPASS_MIDDLEWARE', req.user, {
          route: req.originalUrl,
          method: req.method,
          message: 'Admin user bypassed middleware check'
        });
        return next();
      }

      // For non-admin users, use the fallback middleware
      if (typeof fallbackMiddleware === 'function') {
        return fallbackMiddleware(req, res, next);
      }

      // If no fallback middleware provided, just continue
      next();
    } catch (error) {
      logger.error('Admin bypass middleware error:', error);
      next(error);
    }
  };
};

/**
 * Middleware that only allows admin users
 * @returns {Function} Express middleware
 */
exports.adminOnly = () => {
  return (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
      logger.security('ADMIN_ONLY_ACCESS_GRANTED', req.user, {
        route: req.originalUrl,
        method: req.method
      });
      return next();
    }

    logger.security('ADMIN_ONLY_ACCESS_DENIED', req.user, {
      route: req.originalUrl,
      method: req.method,
      userRole: req.user ? req.user.role : 'unauthenticated'
    });

    return res.status(403).json({
      success: false,
      message: 'Admin access required'
    });
  };
};
