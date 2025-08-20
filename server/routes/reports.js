const express = require('express');
const router = express.Router();
const {
  getFunnelAnalytics,
  exportExcel,
  exportPDF
} = require('../controllers/reports');
const { protect, authorize } = require('../middleware/auth-postgresql');

router
  .route('/funnel')
  .get(protect, authorize('admin', 'hiring_manager'), getFunnelAnalytics);

router
  .route('/export-excel')
  .get(protect, authorize('admin', 'hiring_manager'), exportExcel);

router
  .route('/export-pdf')
  .get(protect, authorize('admin', 'hiring_manager'), exportPDF);

module.exports = router;
