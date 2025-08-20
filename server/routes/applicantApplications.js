const express = require('express');
const router = express.Router();

// Database switcher - use PostgreSQL or MongoDB controller based on environment
const usePostgreSQL = process.env.USE_POSTGRESQL === 'true';

let applicantApplicationsController;

if (usePostgreSQL) {
  console.log('🐘 ApplicantApplications using PostgreSQL controller');
  applicantApplicationsController = require('../controllers/applicantApplications-postgresql');
} else {
  console.log('🍃 ApplicantApplications using MongoDB controller');
  applicantApplicationsController = require('../controllers/applicantApplications');
}

const {
  getApplications,
  getApplication,
  createApplication,
  updateApplication,
  deleteApplication,
  getApplicationsByJob,
  bulkCreateApplications
} = applicantApplicationsController;

const { requirePermissions } = require('../middleware/permissions');

// Main routes
router
  .route('/')
  .get(requirePermissions('applicant_applications', 'read'), getApplications)
  .post(requirePermissions('applicant_applications', 'create'), createApplication);

router
  .route('/:id')
  .get(requirePermissions('applicant_applications', 'read'), getApplication)
  .put(requirePermissions('applicant_applications', 'update'), updateApplication)
  .delete(requirePermissions('applicant_applications', 'delete'), deleteApplication);

// Job-specific routes
router
  .route('/job/:jobId')
  .get(requirePermissions('applicant_applications', 'read'), getApplicationsByJob);

// Bulk operations routes
router
  .route('/bulk')
  .post(requirePermissions('applicant_applications', 'create'), bulkCreateApplications);

module.exports = router;
