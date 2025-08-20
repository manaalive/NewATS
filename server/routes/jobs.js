const express = require('express');
const router = express.Router();

// Database switcher - use PostgreSQL or MongoDB controller based on environment
const usePostgreSQL = process.env.USE_POSTGRESQL === 'true';

let jobController;

if (usePostgreSQL) {
  console.log('🐘 Jobs using PostgreSQL controller');
  jobController = require('../controllers/jobs-postgresql');
} else {
  console.log('🍃 Jobs using MongoDB controller');
  jobController = require('../controllers/jobs');
}

const {
  getJobs,
  getJob,
  createJob,
  updateJob,
  deleteJob,
  updateJobStatus,
  getJobsWithWorkflow
} = jobController;

const { requirePermissions } = require('../middleware/permissions');

// Authentication is handled at the server level in index.js

// Permission-based routes - GET operations are public for authenticated users, write operations require permissions
router
  .route('/')
  .get(getJobs)
  .post(requirePermissions(['job:write']), createJob);

// Workflow route - must come before /:id route to avoid conflicts
router
  .route('/workflow')
  .get(getJobsWithWorkflow);

router
  .route('/:id')
  .get(getJob)
  .put(requirePermissions(['job:write']), updateJob)
  .delete(requirePermissions(['job:delete']), deleteJob);

// Status update route
router
  .route('/:id/status')
  .put(requirePermissions(['job:write']), updateJobStatus);

module.exports = router;
