const express = require('express');
const router = express.Router();
const {
  getUsers,
  getRecruiters,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  getUsersHierarchy,
  assignRole,
  toggleUserStatus,
  getUserPermissions,
  getSubordinates,
  updateProfile
} = require('../controllers/users-postgresql');
const { protect } = require('../middleware/auth-postgresql');

// User management routes - simplified for PostgreSQL
router
  .route('/')
  .get(protect, getUsers)
  .post(protect, createUser);

// Hierarchical user access
router
  .route('/hierarchy')
  .get(protect, getUsersHierarchy);

// Recruiters endpoint (less restrictive for general use)
router
  .route('/recruiters')
  .get(protect, getRecruiters);

// Profile management (self-service)
router
  .route('/profile')
  .put(protect, updateProfile);

// User-specific routes
router
  .route('/:id')
  .get(protect, getUser)
  .put(protect, updateUser)
  .delete(protect, deleteUser);

// Role assignment
router
  .route('/:id/role')
  .put(protect, assignRole);

// User status management
router
  .route('/:id/toggle-status')
  .put(protect, toggleUserStatus);

// Permission viewing
router
  .route('/:id/permissions')
  .get(protect, getUserPermissions);

// Subordinate management
router
  .route('/:id/subordinates')
  .get(protect, getSubordinates);

module.exports = router;
