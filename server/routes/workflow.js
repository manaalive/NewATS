const express = require('express');
const router = express.Router();

// Database switcher - use PostgreSQL or MongoDB controller based on environment
const usePostgreSQL = process.env.USE_POSTGRESQL === 'true';

let workflowController, authMiddleware;

if (usePostgreSQL) {
  console.log('🐘 Workflow using PostgreSQL controller');
  workflowController = require('../controllers/workflow-postgresql');
  authMiddleware = require('../middleware/auth-postgresql');
} else {
  console.log('🍃 Workflow using MongoDB controller');
  workflowController = require('../controllers/workflow');
  authMiddleware = require('../middleware/auth');
}

const {
  getStages,
  createStage,
  updateStage,
  deleteStage,
  getWorkflowAnalytics,
  getJobPipeline,
  getStageStats
} = workflowController;

const { protect, authorize } = authMiddleware;

// Authentication is handled at the server level in index.js, but these routes need additional authorization

// Workflow stages routes
router
  .route('/stages')
  .get(getStages)
  .post(authorize('admin'), createStage);

router
  .route('/stages/:id')
  .put(authorize('admin'), updateStage)
  .delete(authorize('admin'), deleteStage);

// Stage statistics route
router
  .route('/stages/:id/stats')
  .get(getStageStats);

// Analytics routes
router
  .route('/analytics')
  .get(getWorkflowAnalytics);

// Pipeline routes
router
  .route('/pipeline/:jobId')
  .get(getJobPipeline);

module.exports = router;
