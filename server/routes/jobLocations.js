const express = require('express');
const { requirePermissions } = require('../middleware/permissions');

const router = express.Router();

// Database switcher - use PostgreSQL or MongoDB controller based on environment
const usePostgreSQL = process.env.USE_POSTGRESQL === 'true';

let jobLocationController, JobLocationModel, advancedResults;

if (usePostgreSQL) {
  console.log('🐘 JobLocations using PostgreSQL controller');
  jobLocationController = require('../controllers/jobLocations-postgresql');
  JobLocationModel = require('../models/sequelize/JobLocation');
  // For PostgreSQL, we'll handle pagination in the controller
  advancedResults = (model) => (req, res, next) => next();
} else {
  console.log('🍃 JobLocations using MongoDB controller');
  jobLocationController = require('../controllers/jobLocations');
  JobLocationModel = require('../models/JobLocation');
  advancedResults = require('../middleware/advancedResults');
}

const {
  getLocations,
  getLocation,
  createLocation,
  updateLocation,
  deleteLocation
} = jobLocationController;

// Authentication is handled at the server level in index.js

router
  .route('/')
  .get(
    advancedResults(JobLocationModel),
    getLocations
  )
  .post(requirePermissions(['joblocation:write']), createLocation);

router
  .route('/:id')
  .get(requirePermissions(['joblocation:read']), getLocation)
  .put(requirePermissions(['joblocation:write']), updateLocation)
  .delete(requirePermissions(['joblocation:delete']), deleteLocation);

module.exports = router;
