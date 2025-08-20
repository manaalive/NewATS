const express = require('express');
const router = express.Router();

// Database switcher - use PostgreSQL or MongoDB controller based on environment
const usePostgreSQL = process.env.USE_POSTGRESQL === 'true';

let clientController;

if (usePostgreSQL) {
  console.log('🐘 Clients using PostgreSQL controller');
  clientController = require('../controllers/clients-postgresql');
} else {
  console.log('🍃 Clients using MongoDB controller');
  clientController = require('../controllers/clients');
}

const {
  getClients,
  getClient,
  createClient,
  updateClient,
  deleteClient,
  getClientAnalytics,
  getAvailableEndClients,
  addEndClient,
  updateEndClient,
  deleteEndClient
} = clientController;

// Use appropriate auth middleware based on database
const authMiddleware = usePostgreSQL ? 
  require('../middleware/auth-postgresql') : 
  require('../middleware/auth');

const { protect, authorize } = authMiddleware;
const { requirePermissions } = require('../middleware/permissions');

// All routes protected by authentication
router.use(protect);

router
  .route('/')
  .get(requirePermissions(['client:read']), getClients)
  .post(requirePermissions(['client:write']), createClient);

// Available end clients route (must be before /:id routes)
router
  .route('/available-end-clients')
  .get(requirePermissions(['client:read']), getAvailableEndClients);

router
  .route('/:id')
  .get(requirePermissions(['client:read']), getClient)
  .put(requirePermissions(['client:write']), updateClient)
  .delete(requirePermissions(['client:delete']), deleteClient);

router
  .route('/:id/analytics')
  .get(requirePermissions(['analytics:read']), getClientAnalytics);

// End client routes
router
  .route('/:id/endclients')
  .post(requirePermissions(['client:write']), addEndClient);

router
  .route('/:id/endclients/:endClientId')
  .put(requirePermissions(['client:write']), updateEndClient)
  .delete(requirePermissions(['client:delete']), deleteEndClient);

module.exports = router;
