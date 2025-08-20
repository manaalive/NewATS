const express = require('express');
const { requirePermissions } = require('../middleware/permissions');

const router = express.Router();

// Database switcher - use PostgreSQL or MongoDB controller based on environment
const usePostgreSQL = process.env.USE_POSTGRESQL === 'true';

let workStatusController, WorkStatusModel, advancedResults;

if (usePostgreSQL) {
  console.log('🐘 WorkStatuses using PostgreSQL controller');
  workStatusController = require('../controllers/workStatuses-postgresql');
  WorkStatusModel = require('../models/sequelize/WorkStatus');
  // For PostgreSQL, we'll handle pagination in the controller
  advancedResults = (model) => (req, res, next) => next();
} else {
  console.log('🍃 WorkStatuses using MongoDB controller');
  workStatusController = require('../controllers/workStatuses');
  WorkStatusModel = require('../models/WorkStatus');
  advancedResults = require('../middleware/advancedResults');
}

const {
  getWorkStatuses,
  getWorkStatus,
  createWorkStatus,
  updateWorkStatus,
  deleteWorkStatus
} = workStatusController;

// Authentication is handled at the server level in index.js

router
  .route('/')
  .get(
    advancedResults(WorkStatusModel),
    getWorkStatuses
  )
  .post(requirePermissions(['workstatus:write']), createWorkStatus);

router
  .route('/:id')
  .get(requirePermissions(['workstatus:read']), getWorkStatus)
  .put(requirePermissions(['workstatus:write']), updateWorkStatus)
  .delete(requirePermissions(['workstatus:delete']), deleteWorkStatus);

module.exports = router;
