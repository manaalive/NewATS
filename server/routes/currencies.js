const express = require('express');
const { requirePermissions } = require('../middleware/permissions');

const router = express.Router();

// Database switcher - use PostgreSQL or MongoDB controller based on environment
const usePostgreSQL = process.env.USE_POSTGRESQL === 'true';

let currencyController, CurrencyModel, advancedResults;

if (usePostgreSQL) {
  console.log('🐘 Currencies using PostgreSQL controller');
  currencyController = require('../controllers/currencies-postgresql');
  CurrencyModel = require('../models/sequelize/Currency');
  // For PostgreSQL, we'll handle pagination in the controller
  advancedResults = (model) => (req, res, next) => next();
} else {
  console.log('🍃 Currencies using MongoDB controller');
  currencyController = require('../controllers/currencies');
  CurrencyModel = require('../models/Currency');
  advancedResults = require('../middleware/advancedResults');
}

const {
  getCurrencies,
  getCurrency,
  createCurrency,
  updateCurrency,
  deleteCurrency
} = currencyController;

// Authentication is handled at the server level in index.js

router
  .route('/')
  .get(
    advancedResults(CurrencyModel),
    getCurrencies
  )
  .post(requirePermissions(['currency:write']), createCurrency);

router
  .route('/:id')
  .get(requirePermissions(['currency:read']), getCurrency)
  .put(requirePermissions(['currency:write']), updateCurrency)
  .delete(requirePermissions(['currency:delete']), deleteCurrency);

module.exports = router;
