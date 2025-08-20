const express = require('express');
const router = express.Router();

// Database switcher - use PostgreSQL or MongoDB controller based on environment
const usePostgreSQL = process.env.USE_POSTGRESQL === 'true';

let applicantController;

if (usePostgreSQL) {
  console.log('🐘 Applicants using PostgreSQL controller');
  applicantController = require('../controllers/applicants-postgresql');
} else {
  console.log('🍃 Applicants using MongoDB controller');
  applicantController = require('../controllers/applicants');
}

const {
  getApplicants,
  getApplicant,
  createApplicant,
  updateApplicant,
  deleteApplicant,
  addNote,
  getApplicantWorkflow,
  createApplicationForApplicant,
  getApplicantsWithWorkflow,
  updateApplicantWorkflowStage
} = applicantController;

// Use appropriate auth middleware based on database
const authMiddleware = usePostgreSQL ? 
  require('../middleware/auth-postgresql') : 
  require('../middleware/auth');

const { protect } = authMiddleware;
const { requirePermissions } = require('../middleware/permissions');
const upload = require('../middleware/upload');

router
  .route('/')
  .get(protect, requirePermissions(['applicant:read', 'applicant:read:all'], 'OR'), getApplicants)
  .post(
    protect, 
    requirePermissions(['applicant:write']),
    upload.single('resume'),
    createApplicant
  );

// Workflow-related routes (must come before /:id routes)
router
  .route('/workflow')
  .get(protect, requirePermissions(['applicant:read', 'applicant:read:all'], 'OR'), getApplicantsWithWorkflow);

router
  .route('/:id')
  .get(protect, requirePermissions(['applicant:read', 'applicant:read:all'], 'OR'), getApplicant)
  .put(
    protect, 
    requirePermissions(['applicant:write']),
    upload.single('resume'),
    updateApplicant
  )
  .delete(protect, requirePermissions(['applicant:delete']), deleteApplicant);

router
  .route('/:id/notes')
  .post(protect, requirePermissions(['applicant:write']), addNote);

router
  .route('/:id/workflow')
  .get(protect, requirePermissions(['applicant:read', 'applicant:read:all'], 'OR'), getApplicantWorkflow);

router
  .route('/:id/apply/:jobId')
  .post(protect, requirePermissions(['applicant:write']), createApplicationForApplicant);

router
  .route('/:id/workflow/:applicationId/stage')
  .put(protect, requirePermissions(['applicant:move_stage']), updateApplicantWorkflowStage);

module.exports = router;
