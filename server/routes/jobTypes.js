const express = require('express');
const { requirePermissions } = require('../middleware/permissions');

const router = express.Router();

// Database switcher - use PostgreSQL or MongoDB controller based on environment
const usePostgreSQL = process.env.USE_POSTGRESQL === 'true';

let jobTypeController, JobTypeModel, advancedResults;

if (usePostgreSQL) {
  console.log('🐘 JobTypes using PostgreSQL controller');
  jobTypeController = require('../controllers/jobTypes-postgresql');
  JobTypeModel = require('../models/sequelize/JobType');
  // For PostgreSQL, we'll handle pagination in the controller
  advancedResults = (model) => (req, res, next) => next();
} else {
  console.log('🍃 JobTypes using MongoDB controller');
  jobTypeController = require('../controllers/jobTypes');
  JobTypeModel = require('../models/JobType');
  advancedResults = require('../middleware/advancedResults');
}

const {
  getJobTypes,
  getJobType,
  createJobType,
  updateJobType,
  deleteJobType
} = jobTypeController;

// Authentication is handled at the server level in index.js

router
  .route('/')
  .get(advancedResults(JobTypeModel), getJobTypes)
  .post(requirePermissions(['jobtype:write']), createJobType);

router
  .route('/:id')
  .get(requirePermissions(['jobtype:read']), getJobType)
  .put(requirePermissions(['jobtype:write']), updateJobType)
  .delete(requirePermissions(['jobtype:delete']), deleteJobType);

module.exports = router;
