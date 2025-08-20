const express = require('express');
const router = express.Router();
const {
  simulateProgression,
  autoAdvanceStale,
  initializeApplications,
  moveApplicationToStage,
  getAutomationStatus
} = require('../controllers/workflowAutomation');
const { protect, authorize } = require('../middleware/auth-postgresql');

router
  .route('/simulate-progression')
  .post(protect, authorize('admin'), simulateProgression);

router
  .route('/auto-advance')
  .post(protect, authorize('admin'), autoAdvanceStale);

router
  .route('/initialize')
  .post(protect, authorize('admin'), initializeApplications);

router
  .route('/move-application/:id')
  .put(protect, authorize('admin', 'hiring_manager'), moveApplicationToStage);

router
  .route('/status')
  .get(protect, authorize('admin'), getAutomationStatus);

module.exports = router;
