const express = require('express');
const { protect, authorize } = require('../middleware/auth-postgresql');
const { requirePermissions } = require('../middleware/permissions');
const { adminBypassOr } = require('../middleware/adminBypass');
const {
  getRoles,
  getRole,
  createRole,
  updateRole,
  deleteRole,
  syncAllPermissions,
  syncRolePermissionsEndpoint
} = require('../controllers/roles-postgresql');

const router = express.Router();

router.route('/')
  .get(protect, adminBypassOr(requirePermissions('role:read')), getRoles)
  .post(protect, adminBypassOr(requirePermissions('role:write')), createRole);

// Sync permissions routes
router.route('/sync-permissions')
  .post(protect, adminBypassOr(requirePermissions('permissions:manage')), syncAllPermissions);

router.route('/:id')
  .get(protect, adminBypassOr(requirePermissions('role:read')), getRole)
  .put(protect, adminBypassOr(requirePermissions('role:write')), updateRole)
  .delete(protect, adminBypassOr(requirePermissions('role:delete')), deleteRole);

router.route('/:id/sync-permissions')
  .post(protect, adminBypassOr(requirePermissions('permissions:manage')), syncRolePermissionsEndpoint);

module.exports = router;
