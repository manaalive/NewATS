const express = require('express');
const { requirePermissions } = require('../middleware/permissions');

const router = express.Router();

// Database switcher - use PostgreSQL or MongoDB controller based on environment
const usePostgreSQL = process.env.USE_POSTGRESQL === 'true';

let priorityController, PriorityModel, advancedResults;

if (usePostgreSQL) {
  console.log('🐘 Priorities using PostgreSQL controller');
  priorityController = require('../controllers/priorities-postgresql');
  PriorityModel = require('../models/sequelize/Priority');
  // For PostgreSQL, we'll handle pagination in the controller
  advancedResults = (model) => (req, res, next) => next();
} else {
  console.log('🍃 Priorities using MongoDB controller');
  priorityController = require('../controllers/priorities');
  PriorityModel = require('../models/Priority');
  advancedResults = require('../middleware/advancedResults');
}

const {
  getPriorities,
  getPriority,
  createPriority,
  updatePriority,
  deletePriority
} = priorityController;

// Authentication is handled at the server level in index.js

router
  .route('/')
  .get(getPriorities)
  .post(requirePermissions(['priority:write']), createPriority);

router
  .route('/:id')
  .get(requirePermissions(['priority:read']), getPriority)
  .put(requirePermissions(['priority:write']), updatePriority)
  .delete(requirePermissions(['priority:delete']), deletePriority);

module.exports = router;
