const express = require('express');
const router = express.Router();

// Use PostgreSQL controller and middleware
console.log('🐘 Dashboard using PostgreSQL middleware');
const dashboardController = require('../controllers/dashboard');
const authMiddleware = require('../middleware/auth-postgresql');

const { 
  getDashboardStats, 
  getSalaryComparison, 
  getPayRateDistribution, 
  getApplicationVolume, 
  getSeasonalHiring,
  getJobManagementStats,
  getApplicantManagementStats,
  getWorkflowStageStats
} = dashboardController;

const { requirePermissions } = require('../middleware/permissions');

// Authentication is handled at the server level in index.js

router
  .route('/stats')
  .get(requirePermissions(['dashboard:read']), getDashboardStats);

router
  .route('/salary-comparison')
  .get(requirePermissions(['analytics:read']), getSalaryComparison);

router
  .route('/pay-rate-distribution')
  .get(requirePermissions(['analytics:read']), getPayRateDistribution);

router
  .route('/application-volume')
  .get(requirePermissions(['analytics:read']), getApplicationVolume);

router
  .route('/seasonal-hiring')
  .get(requirePermissions(['analytics:read']), getSeasonalHiring);

router
  .route('/job-stats')
  .get(requirePermissions(['dashboard:read']), getJobManagementStats);

router
  .route('/applicant-stats')
  .get(getApplicantManagementStats);

router
  .route('/workflow-stages')
  .get(requirePermissions(['dashboard:read']), getWorkflowStageStats);

module.exports = router;
