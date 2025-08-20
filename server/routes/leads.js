const express = require('express');
const { requirePermissions } = require('../middleware/permissions');

const router = express.Router();

const {
  getLeads,
  getLead,
  createLead,
  updateLead,
  deleteLead,
  getLeadStats
} = require('../controllers/leads-postgresql');

const Lead = require('../models/sequelize/Lead');

// Authentication is handled at the server level in index.js

// For PostgreSQL, we'll handle pagination in the controller
const advancedResults = (model) => (req, res, next) => next();

// Routes
router
  .route('/')
  .get(
    advancedResults(Lead),
    getLeads
  )
  .post(requirePermissions(['lead:write']), createLead);

router
  .route('/stats')
  .get(requirePermissions(['lead:read']), getLeadStats);

router
  .route('/:id')
  .get(requirePermissions(['lead:read']), getLead)
  .put(requirePermissions(['lead:write']), updateLead)
  .delete(requirePermissions(['lead:delete']), deleteLead);

module.exports = router;
