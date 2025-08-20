const express = require('express');
const { requirePermissions } = require('../middleware/permissions');

const router = express.Router();

// Database switcher - use PostgreSQL or MongoDB controller based on environment
const usePostgreSQL = process.env.USE_POSTGRESQL === 'true';

let payRateTypeController, PayRateTypeModel, advancedResults;

if (usePostgreSQL) {
  console.log('🐘 PayRateTypes using PostgreSQL controller');
  payRateTypeController = require('../controllers/payRateTypes-postgresql');
  PayRateTypeModel = require('../models/sequelize/PayRateType');
  // For PostgreSQL, we'll handle pagination in the controller
  advancedResults = (model) => (req, res, next) => next();
} else {
  console.log('🍃 PayRateTypes using MongoDB controller');
  payRateTypeController = require('../controllers/payRateTypes');
  PayRateTypeModel = require('../models/PayRateType');
  advancedResults = require('../middleware/advancedResults');
}

const {
  getPayRateTypes,
  getPayRateType,
  createPayRateType,
  updatePayRateType,
  deletePayRateType
} = payRateTypeController;

// Authentication is handled at the server level in index.js

router
  .route('/')
  .get(
    advancedResults(PayRateTypeModel),
    getPayRateTypes
  )
  .post(requirePermissions(['payratetype:write']), createPayRateType);

router
  .route('/:id')
  .get(requirePermissions(['payratetype:read']), getPayRateType)
  .put(requirePermissions(['payratetype:write']), updatePayRateType)
  .delete(requirePermissions(['payratetype:delete']), deletePayRateType);

module.exports = router;
