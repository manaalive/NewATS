const express = require('express');
const {
  generateUniqueId,
  getSequenceInfo,
  resetSequenceForNewYear
} = require('../controllers/idGeneration');

const { protect } = require('../middleware/auth-postgresql');

const router = express.Router();

// All routes require authentication
router.use(protect);

// Generate unique ID for entity
router.post('/generate', generateUniqueId);

// Get current sequence info for entity type
router.get('/sequence/:entityType', getSequenceInfo);

// Reset sequence for new year (Admin only - you may want to add admin middleware)
router.post('/reset', resetSequenceForNewYear);

module.exports = router;
