const express = require('express');
const { requirePermissions } = require('../middleware/permissions');

const router = express.Router();

// Database switcher - use PostgreSQL or MongoDB controller based on environment
const usePostgreSQL = process.env.USE_POSTGRESQL === 'true';

let jobStatusController, JobStatusModel, advancedResults;

if (usePostgreSQL) {
  console.log('🐘 JobStatuses using PostgreSQL controller');
  jobStatusController = require('../controllers/jobStatuses-postgresql');
  JobStatusModel = require('../models/sequelize/JobStatus');
  // For PostgreSQL, we'll handle pagination in the controller
  advancedResults = (model) => (req, res, next) => next();
} else {
  console.log('🍃 JobStatuses using MongoDB controller');
  jobStatusController = require('../controllers/jobStatuses');
  JobStatusModel = require('../models/JobStatus');
  advancedResults = require('../middleware/advancedResults');
}

const {
  getJobStatuses,
  getJobStatus,
  createJobStatus,
  updateJobStatus,
  deleteJobStatus
} = jobStatusController;

// Authentication is handled at the server level in index.js

router
  .route('/')
  .get(advancedResults(JobStatusModel), getJobStatuses)
  .post(requirePermissions(['jobstatus:write']), createJobStatus);

router
  .route('/:id')
  .get(requirePermissions(['jobstatus:read']), getJobStatus)
  .put(requirePermissions(['jobstatus:write']), updateJobStatus)
  .delete(requirePermissions(['jobstatus:delete']), deleteJobStatus);

module.exports = router;
