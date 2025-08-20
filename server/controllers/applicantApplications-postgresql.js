const { Applicant, Job, WorkflowStage, ApplicantApplication, ApplicationStageHistory } = require('../models/sequelize/index');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

// @desc    Get all applicant applications
// @route   GET /api/applicant-applications
// @access  Private
exports.getApplications = asyncHandler(async (req, res, next) => {
  try {
    let whereClause = {};
    
    // Filter by job if jobId is provided
    if (req.params.jobId) {
      whereClause.jobId = req.params.jobId;
    }
    
    // Filter by applicant if applicantId is provided in query
    if (req.query.applicantId) {
      whereClause.applicantId = req.query.applicantId;
    }

    // Use ApplicantApplication model (workflow-enabled) instead of ApplicantJob
    const applications = await ApplicantApplication.findAll({
      where: whereClause,
      include: [
        {
          model: Applicant,
          as: 'applicant',
          attributes: ['id', 'name', 'email', 'phone', 'status']
        },
        {
          model: Job,
          as: 'job',
          attributes: ['id', 'title', 'description']
        },
        {
          model: WorkflowStage,
          as: 'currentStage',
          attributes: ['id', 'name', 'color', 'order']
        }
      ],
      order: [['appliedDate', 'DESC']]
    });

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (error) {
    console.error('Error fetching applications:', error);
    return next(new ErrorResponse('Error fetching applications', 500));
  }
});

// @desc    Get single applicant application
// @route   GET /api/applicant-applications/:id
// @access  Private
exports.getApplication = asyncHandler(async (req, res, next) => {
  try {
    // Use ApplicantApplication model (workflow-enabled) instead of ApplicantJob
    const application = await ApplicantApplication.findByPk(req.params.id, {
      include: [
        {
          model: Applicant,
          as: 'applicant',
          attributes: ['id', 'name', 'email', 'phone', 'status', 'resume']
        },
        {
          model: Job,
          as: 'job',
          attributes: ['id', 'title', 'description']
        },
        {
          model: WorkflowStage,
          as: 'currentStage',
          attributes: ['id', 'name', 'color', 'order']
        }
      ]
    });

    if (!application) {
      return next(new ErrorResponse(`Application not found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: application
    });
  } catch (error) {
    console.error('Error fetching application:', error);
    return next(new ErrorResponse('Error fetching application', 500));
  }
});

// @desc    Create new applicant application
// @route   POST /api/applicant-applications
// @access  Private
exports.createApplication = asyncHandler(async (req, res, next) => {
  try {
    const { applicantId, jobId } = req.body;

    // Validate required fields
    if (!applicantId || !jobId) {
      return next(new ErrorResponse('Applicant ID and Job ID are required', 400));
    }

    // Check if applicant exists
    const applicant = await Applicant.findByPk(applicantId);
    if (!applicant) {
      return next(new ErrorResponse('Applicant not found', 404));
    }

    // Check if job exists
    const job = await Job.findByPk(jobId);
    if (!job) {
      return next(new ErrorResponse('Job not found', 404));
    }

    // Check if application already exists for this job in ApplicantApplication table
    const existingApplication = await ApplicantApplication.findOne({
      where: {
        applicantId: applicantId,
        jobId: jobId
      }
    });

    if (existingApplication) {
      return next(new ErrorResponse('Application already exists for this job', 400));
    }

    // Get the default workflow stage
    const defaultStage = await WorkflowStage.getDefaultStage();
    if (!defaultStage) {
      return next(new ErrorResponse('No default workflow stage found. Please configure workflow stages.', 500));
    }

    // Create application with proper workflow initialization
    const application = await ApplicantApplication.create({
      applicantId: applicantId,
      jobId: jobId,
      currentStageId: defaultStage.id,
      status: 'active',
      appliedDate: new Date(),
      lastStageChange: new Date()
    });

    // Create initial stage history entry
    await ApplicationStageHistory.create({
      applicationId: application.id,
      fromStageId: null, // No previous stage
      toStageId: defaultStage.id,
      changedById: req.user?.id || null,
      changeReason: 'Initial application submission',
      notes: 'Application created and assigned to default workflow stage'
    });

    // Fetch the created application with relationships
    const populatedApplication = await ApplicantApplication.findByPk(application.id, {
      include: [
        {
          model: Applicant,
          as: 'applicant',
          attributes: ['id', 'name', 'email', 'phone']
        },
        {
          model: Job,
          as: 'job',
          attributes: ['id', 'title']
        },
        {
          model: WorkflowStage,
          as: 'currentStage',
          attributes: ['id', 'name', 'color', 'order']
        }
      ]
    });

    console.log(`✅ Created application for ${applicant.name} to ${job.title} with initial stage: ${defaultStage.name}`);

    res.status(201).json({
      success: true,
      data: populatedApplication
    });
  } catch (error) {
    console.error('Error creating application:', error);
    
    // Handle unique constraint violation
    if (error.name === 'SequelizeUniqueConstraintError') {
      return next(new ErrorResponse('Application already exists for this job', 400));
    }
    
    return next(new ErrorResponse('Error creating application', 500));
  }
});

// @desc    Update applicant application
// @route   PUT /api/applicant-applications/:id
// @access  Private
exports.updateApplication = asyncHandler(async (req, res, next) => {
  try {
    // Use ApplicantApplication model (workflow-enabled) instead of ApplicantJob
    const application = await ApplicantApplication.findByPk(req.params.id);

    if (!application) {
      return next(new ErrorResponse(`Application not found with id of ${req.params.id}`, 404));
    }

    // Update application with workflow support
    await application.update(req.body);

    const updatedApplication = await ApplicantApplication.findByPk(application.id, {
      include: [
        {
          model: Applicant,
          as: 'applicant',
          attributes: ['id', 'name', 'email', 'phone']
        },
        {
          model: Job,
          as: 'job',
          attributes: ['id', 'title']
        },
        {
          model: WorkflowStage,
          as: 'currentStage',
          attributes: ['id', 'name', 'color', 'order']
        }
      ]
    });

    res.status(200).json({
      success: true,
      data: updatedApplication
    });
  } catch (error) {
    console.error('Error updating application:', error);
    return next(new ErrorResponse('Error updating application', 500));
  }
});

// @desc    Delete applicant application
// @route   DELETE /api/applicant-applications/:id
// @access  Private
exports.deleteApplication = asyncHandler(async (req, res, next) => {
  try {
    // Use ApplicantApplication model (workflow-enabled) instead of ApplicantJob
    const application = await ApplicantApplication.findByPk(req.params.id);

    if (!application) {
      return next(new ErrorResponse(`Application not found with id of ${req.params.id}`, 404));
    }

    // Also delete related stage history entries
    await ApplicationStageHistory.destroy({
      where: { applicationId: req.params.id }
    });

    await application.destroy();

    console.log(`✅ Deleted application ${req.params.id} and its stage history`);

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error('Error deleting application:', error);
    return next(new ErrorResponse('Error deleting application', 500));
  }
});

// @desc    Get applications by job
// @route   GET /api/applicant-applications/job/:jobId
// @access  Private
exports.getApplicationsByJob = asyncHandler(async (req, res, next) => {
  try {
    // Use ApplicantApplication model (workflow-enabled) instead of ApplicantJob
    const applications = await ApplicantApplication.findAll({
      where: { jobId: req.params.jobId },
      include: [
        {
          model: Applicant,
          as: 'applicant',
          attributes: ['id', 'name', 'email', 'phone', 'status']
        },
        {
          model: WorkflowStage,
          as: 'currentStage',
          attributes: ['id', 'name', 'color', 'order']
        }
      ],
      order: [['appliedDate', 'DESC']]
    });

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (error) {
    console.error('Error fetching applications by job:', error);
    return next(new ErrorResponse('Error fetching applications', 500));
  }
});

// @desc    Bulk create applications (for tagging multiple applicants to a job)
// @route   POST /api/applicant-applications/bulk
// @access  Private
exports.bulkCreateApplications = asyncHandler(async (req, res, next) => {
  try {
    const { jobId, applicantIds } = req.body;

    if (!jobId || !applicantIds || !Array.isArray(applicantIds)) {
      return next(new ErrorResponse('Job ID and applicant IDs array are required', 400));
    }

    // Check if job exists
    const job = await Job.findByPk(jobId);
    if (!job) {
      return next(new ErrorResponse('Job not found', 404));
    }

    // Get the default workflow stage
    const defaultStage = await WorkflowStage.getDefaultStage();
    if (!defaultStage) {
      return next(new ErrorResponse('No default workflow stage found. Please configure workflow stages.', 500));
    }

    const createdApplications = [];
    const errors = [];

    for (const applicantId of applicantIds) {
      try {
        // Check if applicant exists
        const applicant = await Applicant.findByPk(applicantId);
        if (!applicant) {
          errors.push(`Applicant ${applicantId} not found`);
          continue;
        }

        // Check if application already exists in ApplicantApplication table
        const existingApplication = await ApplicantApplication.findOne({
          where: {
            applicantId: applicantId,
            jobId: jobId
          }
        });

        if (existingApplication) {
          errors.push(`Application already exists for applicant ${applicantId}`);
          continue;
        }

        // Create application with proper workflow initialization
        const application = await ApplicantApplication.create({
          applicantId: applicantId,
          jobId: jobId,
          currentStageId: defaultStage.id,
          status: 'active',
          appliedDate: new Date(),
          lastStageChange: new Date()
        });

        // Create initial stage history entry
        await ApplicationStageHistory.create({
          applicationId: application.id,
          fromStageId: null, // No previous stage
          toStageId: defaultStage.id,
          changedById: req.user?.id || null,
          changeReason: 'Bulk application creation',
          notes: `Application created via bulk tagging and assigned to default workflow stage`
        });

        createdApplications.push(application.id);
        console.log(`✅ Created bulk application for ${applicant.name} to ${job.title} with initial stage: ${defaultStage.name}`);
      } catch (error) {
        errors.push(`Error creating application for applicant ${applicantId}: ${error.message}`);
      }
    }

    res.status(201).json({
      success: true,
      data: {
        created: createdApplications,
        errors: errors
      }
    });
  } catch (error) {
    console.error('Error bulk creating applications:', error);
    return next(new ErrorResponse('Error creating applications', 500));
  }
});
