const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

// Get models with proper associations
const getModels = () => {
  const models = require('../models/sequelize/index');
  return {
    Applicant: models.Applicant,
    Job: models.Job,
    User: models.User,
    JobLocation: models.JobLocation,
    Currency: models.Currency,
    PayRateType: models.PayRateType,
    ApplicantApplication: models.ApplicantApplication,
    WorkflowStage: models.WorkflowStage,
    ApplicationStageHistory: models.ApplicationStageHistory,
    Client: models.Client,
    WorkStatus: models.WorkStatus
  };
};

// @desc    Get all applicants with proper associations
// @route   GET /api/applicants
// @access  Private
exports.getApplicants = asyncHandler(async (req, res, next) => {
  try {
    console.log('🔍 Starting getApplicants with associations...');
    
    // Get models (they should already be initialized by server startup)
    const models = require('../models/sequelize');
    const { Applicant, ApplicantApplication, Job, WorkflowStage, Client, WorkStatus, JobLocation } = models;
    
    // Fetch all applicants with their applications
    const applicants = await Applicant.findAll({
      include: [
        {
          model: ApplicantApplication,
          as: 'applications',
          required: false, // LEFT JOIN to include applicants without applications
          include: [
            {
              model: Job,
              as: 'job',
              required: false,
              attributes: ['id', 'title', 'description'],
              include: [
                {
                  model: Client,
                  as: 'clientInfo',
                  required: false,
                  attributes: ['id', 'name', 'industry']
                },
                {
                  model: WorkStatus,
                  as: 'workStatusInfo',
                  required: false,
                  attributes: ['id', 'name', 'description']
                },
                {
                  model: JobLocation,
                  as: 'locationInfo',
                  required: false,
                  attributes: ['id', 'name', 'city', 'state']
                }
              ]
            },
            {
              model: WorkflowStage,
              as: 'currentStage',
              required: false,
              attributes: ['id', 'name', 'color', 'order']
            }
          ]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    console.log(`✅ Found ${applicants.length} applicants`);

    // Transform data to plain objects with proper associations
    const transformedApplicants = applicants.map(applicant => {
      const applicantData = applicant.get({ plain: true });
      
      // Add _id field for frontend compatibility (MongoDB to PostgreSQL migration)
      applicantData._id = applicantData.id;
      
      // Transform applications to include proper job data
      if (applicantData.applications && applicantData.applications.length > 0) {
        applicantData.applications = applicantData.applications.map(app => {
          return {
            id: app.id,
            _id: app.id, // Add _id for frontend compatibility
            status: app.status,
            appliedDate: app.appliedDate,
            lastStageChange: app.lastStageChange,
            currentStage: app.currentStage ? {
              id: app.currentStage.id,
              _id: app.currentStage.id,
              name: app.currentStage.name,
              color: app.currentStage.color,
              order: app.currentStage.order
            } : null,
            job: app.job ? {
              id: app.job.id,
              _id: app.job.id,
              title: app.job.title,
              description: app.job.description,
              // Map the associated data to expected field names
              company: app.job.clientInfo?.name || 'N/A',
              location: app.job.locationInfo?.name || 'N/A',
              workStatus: app.job.workStatusInfo?.name || 'N/A'
            } : null
          };
        });
      } else {
        // Initialize empty applications array if none exist
        applicantData.applications = [];
      }
      
      return applicantData;
    });

    console.log('✅ Successfully retrieved applicant data with associations');

    res.status(200).json({
      success: true,
      count: transformedApplicants.length,
      data: transformedApplicants
    });
  } catch (error) {
    console.error('❌ Error fetching applicants:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      sql: error.sql,
      parameters: error.parameters,
      stack: error.stack
    });
    return next(new ErrorResponse(`Error fetching applicants: ${error.message}`, 500));
  }
});

// @desc    Get single applicant
// @route   GET /api/applicants/:id
// @access  Private
exports.getApplicant = asyncHandler(async (req, res, next) => {
  try {
    const { Applicant, Job, User, JobLocation, Currency, PayRateType } = getModels();
    
    const applicant = await Applicant.findByPk(req.params.id, {
      include: [
        {
          model: Job,
          as: 'jobs',
          attributes: ['id', 'title', 'statusId'],
          through: { attributes: [] }
        },
        {
          model: User,
          as: 'appliedByInfo',
          attributes: ['id', 'name', 'email']
        },
        // {
        //   model: JobLocation,
        //   as: 'locationInfo',
        //   attributes: ['id', 'name']
        // }, // Removed - location field doesn't exist in database
        {
          model: Currency,
          as: 'currencyInfo',
          attributes: ['id', 'code', 'name', 'symbol']
        },
        {
          model: PayRateType,
          as: 'payRateTypeInfo',
          attributes: ['id', 'name']
        }
      ]
    });

    if (!applicant) {
      return next(new ErrorResponse(`Applicant not found with id of ${req.params.id}`, 404));
    }

    // Transform data for response
    const applicantData = applicant.toJSON();

    res.status(200).json({
      success: true,
      data: applicantData
    });
  } catch (error) {
    console.error('Error fetching applicant:', error);
    return next(new ErrorResponse('Error fetching applicant', 500));
  }
});

// @desc    Create new applicant
// @route   POST /api/applicants
// @access  Private (recruiter, admin)
exports.createApplicant = asyncHandler(async (req, res, next) => {
  try {
    console.log('🆕 CREATE APPLICANT - Starting creation process');
    console.log('Request body:', req.body);
    console.log('Request file:', req.file);
    console.log('Request files:', req.files);

    const { Applicant, Job, User, JobLocation } = getModels();

    // Validate required fields
    const requiredFields = ['name', 'email', 'phone', 'jobIds'];
    const missingFields = requiredFields.filter(field => {
      if (field === 'jobIds') {
        return !req.body.jobIds || req.body.jobIds.length === 0;
      }
      return !req.body[field];
    });
    
    if (missingFields.length > 0) {
      return next(new ErrorResponse(`Missing required fields: ${missingFields.join(', ')}`, 400));
    }

    // Parse jobIds from the request
    let jobIds = [];
    if (req.body.jobIds) {
      if (Array.isArray(req.body.jobIds)) {
        jobIds = req.body.jobIds;
      } else {
        jobIds = [req.body.jobIds];
      }
    }
    
    // Filter out empty strings and validate
    jobIds = jobIds.filter(id => id && id.trim() !== '');
    
    if (jobIds.length === 0) {
      return next(new ErrorResponse('At least one job is required', 400));
    }

    // Prepare applicant data - NOW USING CORRECT FIELD NAMES
    const applicantData = {
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      status: req.body.status || 'new',
      uniqueId: req.body.uniqueId,
      appliedById: req.user.id, // Now using correct field name
      // Additional fields
      dateOfBirth: req.body.dateOfBirth || null,
      ssn: req.body.ssn || null,
      driversLicense: req.body.driversLicense || null,
      locationId: req.body.location || null, // Now using correct field name
      workAuthorizationStatus: req.body.workAuthorizationStatus || null,
      candidateEmployerDetails: req.body.candidateEmployerDetails || null,
      notesComments: req.body.notesComments || null,
      source: req.body.source || null,
      currencyId: req.body.currency || null, // Now using correct field name
      payRateTypeId: req.body.payRateType || null, // Now using correct field name
      expectedPay: req.body.expectedPay || null
    };

    // Handle file upload if present
    if (req.file) {
      applicantData.resume = req.file.filename;
      console.log('✅ Resume file will be saved:', req.file.filename);
    } else {
      console.log('❌ No resume file found in request');
    }

    console.log('💾 Final applicant data to be saved:', applicantData);

    // Create the applicant
    const applicant = await Applicant.create(applicantData);

    // Create workflow applications for each job (NEW WORKFLOW SYSTEM)
    if (jobIds.length > 0) {
      const { ApplicantApplication, WorkflowStage } = getModels();
      
      // Get the first workflow stage (Applied)
      const firstStage = await WorkflowStage.findOne({
        order: [['order', 'ASC']]
      });

      // Create applications for each job
      for (const jobId of jobIds) {
        await ApplicantApplication.create({
          applicantId: applicant.id,
          jobId: jobId,
          currentStageId: firstStage ? firstStage.id : null,
          status: 'active',
          appliedDate: new Date(),
          lastStageChange: new Date()
        });
      }
    }

    // Fetch the created applicant with associations
    const createdApplicant = await Applicant.findByPk(applicant.id, {
      include: [
        {
          model: Job,
          as: 'jobs',
          attributes: ['id', 'title', 'statusId'],
          through: { attributes: [] }
        },
        {
          model: User,
          as: 'appliedByInfo',
          attributes: ['id', 'name', 'email']
        },
        // {
        //   model: JobLocation,
        //   as: 'locationInfo',
        //   attributes: ['id', 'name']
        // } // Removed - location field doesn't exist in database
      ]
    });

    console.log(`Created applicant ${applicant.name} with ${jobIds.length} job associations`);

    // Transform data for response
    const responseData = createdApplicant.toJSON();

    res.status(201).json({
      success: true,
      data: responseData
    });
  } catch (error) {
    console.error('Error creating applicant:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      sql: error.sql,
      parameters: error.parameters,
      stack: error.stack
    });
    
    if (error.name === 'SequelizeValidationError') {
      const message = error.errors.map(err => err.message).join(', ');
      return next(new ErrorResponse(message, 400));
    }
    if (error.name === 'SequelizeDatabaseError') {
      return next(new ErrorResponse(`Database error: ${error.message}`, 500));
    }
    return next(new ErrorResponse(`Error creating applicant: ${error.message}`, 500));
  }
});

// @desc    Update applicant
// @route   PUT /api/applicants/:id
// @access  Private (recruiter, admin)
exports.updateApplicant = asyncHandler(async (req, res, next) => {
  try {
    console.log('🔄 UPDATE APPLICANT - Starting update process');
    console.log('Request body:', req.body);
    console.log('Request file:', req.file);
    console.log('Request files:', req.files);
    console.log('Applicant ID:', req.params.id);

    const { Applicant, Job, User, JobLocation } = getModels();
    
    const applicant = await Applicant.findByPk(req.params.id);

    if (!applicant) {
      return next(new ErrorResponse(`Applicant not found with id of ${req.params.id}`, 404));
    }

    console.log('📋 Current applicant data:', {
      id: applicant.id,
      name: applicant.name,
      currentResume: applicant.resume
    });

    // Validate required fields
    const requiredFields = ['name', 'email', 'phone'];
    const missingFields = requiredFields.filter(field => !req.body[field]);
    
    if (missingFields.length > 0) {
      return next(new ErrorResponse(`Missing required fields: ${missingFields.join(', ')}`, 400));
    }

    // Handle job IDs
    let jobIds = [];
    if (req.body.jobIds) {
      jobIds = Array.isArray(req.body.jobIds) ? req.body.jobIds : [req.body.jobIds];
      jobIds = jobIds.filter(id => id && id.trim() !== '');
    }

    // Get resume file if uploaded
    const resumeFile = req.file;
    console.log('📄 Resume file check:', {
      hasFile: !!resumeFile,
      filename: resumeFile?.filename,
      originalname: resumeFile?.originalname,
      mimetype: resumeFile?.mimetype,
      size: resumeFile?.size
    });

    // Prepare update data - NOW USING CORRECT FIELD NAMES
    const updateData = {
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      status: req.body.status || 'new',
      dateOfBirth: req.body.dateOfBirth || null,
      ssn: req.body.ssn || null,
      driversLicense: req.body.driversLicense || null,
      locationId: req.body.location || null, // Now using correct field name
      workAuthorizationStatus: req.body.workAuthorizationStatus || null,
      candidateEmployerDetails: req.body.candidateEmployerDetails || null,
      notesComments: req.body.notesComments || null,
      source: req.body.source || null,
      currencyId: req.body.currency || null, // Now using correct field name
      payRateTypeId: req.body.payRateType || null, // Now using correct field name
      expectedPay: req.body.expectedPay || null
    };

    // Handle resume file upload
    if (resumeFile) {
      updateData.resume = resumeFile.filename;
      console.log('✅ Resume file will be saved:', resumeFile.filename);
    } else {
      console.log('❌ No resume file found in request');
    }

    console.log('💾 Update data to be saved:', updateData);

    // Update the applicant
    await applicant.update(updateData);

    // Update job associations if provided (NEW WORKFLOW SYSTEM)
    if (jobIds.length > 0) {
      const { ApplicantApplication, WorkflowStage } = getModels();
      
      // Get current applications for this applicant
      const currentApplications = await ApplicantApplication.findAll({
        where: { applicantId: applicant.id }
      });
      
      // Get current job IDs
      const currentJobIds = currentApplications.map(app => app.jobId.toString());
      
      // Find jobs to add (new job IDs not in current applications)
      const jobsToAdd = jobIds.filter(jobId => !currentJobIds.includes(jobId.toString()));
      
      // Find jobs to remove (current applications not in new job IDs)
      const jobsToRemove = currentApplications.filter(app => !jobIds.includes(app.jobId.toString()));
      
      // Remove applications for jobs no longer selected
      if (jobsToRemove.length > 0) {
        await ApplicantApplication.destroy({
          where: {
            applicantId: applicant.id,
            jobId: jobsToRemove.map(app => app.jobId)
          }
        });
      }
      
      // Add applications for new jobs
      if (jobsToAdd.length > 0) {
        // Get the first workflow stage (Applied)
        const firstStage = await WorkflowStage.findOne({
          order: [['order', 'ASC']]
        });

        // Create applications for each new job
        for (const jobId of jobsToAdd) {
          await ApplicantApplication.create({
            applicantId: applicant.id,
            jobId: jobId,
            currentStageId: firstStage ? firstStage.id : null,
            status: 'active',
            appliedDate: new Date(),
            lastStageChange: new Date()
          });
        }
      }
    }

    // Fetch updated applicant with associations
    const updatedApplicant = await Applicant.findByPk(applicant.id, {
      include: [
        {
          model: Job,
          as: 'jobs',
          attributes: ['id', 'title', 'statusId'],
          through: { attributes: [] }
        },
        {
          model: User,
          as: 'appliedByInfo',
          attributes: ['id', 'name', 'email']
        },
        // {
        //   model: JobLocation,
        //   as: 'locationInfo',
        //   attributes: ['id', 'name']
        // } // Removed - location field doesn't exist in database
      ]
    });

    // Transform data for response
    const responseData = updatedApplicant.toJSON();

    res.status(200).json({
      success: true,
      data: responseData
    });
  } catch (error) {
    console.error('Error updating applicant:', error);
    if (error.name === 'SequelizeValidationError') {
      const message = error.errors.map(err => err.message).join(', ');
      return next(new ErrorResponse(message, 400));
    }
    return next(new ErrorResponse('Error updating applicant', 500));
  }
});

// @desc    Delete applicant
// @route   DELETE /api/applicants/:id
// @access  Private (admin)
exports.deleteApplicant = asyncHandler(async (req, res, next) => {
  try {
    const { Applicant } = getModels();
    
    const applicant = await Applicant.findByPk(req.params.id);

    if (!applicant) {
      return next(new ErrorResponse(`Applicant not found with id of ${req.params.id}`, 404));
    }

    await applicant.destroy();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error('Error deleting applicant:', error);
    return next(new ErrorResponse('Error deleting applicant', 500));
  }
});

// @desc    Add note to applicant
// @route   POST /api/applicants/:id/notes
// @access  Private (recruiter, admin)
exports.addNote = asyncHandler(async (req, res, next) => {
  res.status(501).json({
    success: false,
    error: 'PostgreSQL applicant notes not yet implemented'
  });
});

// @desc    Get applicant workflow status
// @route   GET /api/applicants/:id/workflow
// @access  Private
exports.getApplicantWorkflow = asyncHandler(async (req, res, next) => {
  try {
    const applicantId = req.params.id;
    console.log(`🔍 Fetching workflow data for applicant ${applicantId}`);

    // Get models with proper error handling
    const models = require('../models/sequelize');
    const { Applicant, ApplicantApplication, Job, WorkflowStage, ApplicationStageHistory, Client, WorkStatus, JobLocation } = models;

    // Find the applicant first
    const applicant = await Applicant.findByPk(applicantId, {
      attributes: ['id', 'name', 'email', 'phone', 'status']
    });

    if (!applicant) {
      return next(new ErrorResponse(`Applicant not found with id of ${applicantId}`, 404));
    }

    console.log(`✅ Found applicant: ${applicant.name}`);

    // Find all applications for this applicant with basic data first
    let applications = [];
    try {
      applications = await ApplicantApplication.findAll({
        where: { applicantId: applicantId },
        include: [
          {
            model: Job,
            as: 'job',
            required: false,
            attributes: ['id', 'title', 'description']
          },
          {
            model: WorkflowStage,
            as: 'currentStage',
            required: false,
            attributes: ['id', 'name', 'color', 'order', 'description']
          }
        ],
        order: [['appliedDate', 'DESC']]
      });
      
      console.log(`✅ Found ${applications.length} applications for applicant`);
    } catch (appError) {
      console.error('❌ Error fetching applications:', appError);
      // Continue with empty applications array
      applications = [];
    }

    // Transform the data for frontend compatibility
    const transformedApplications = applications.map(app => {
      const appData = app.get({ plain: true });
      
      return {
        id: appData.id,
        _id: appData.id, // Add _id for frontend compatibility
        applicantId: appData.applicantId,
        jobId: appData.jobId,
        status: appData.status || 'active',
        appliedDate: appData.appliedDate,
        applicationDate: appData.appliedDate, // Alias for frontend
        lastStageChange: appData.lastStageChange,
        lastActivity: appData.lastStageChange || appData.appliedDate,
        currentStage: appData.currentStage ? {
          id: appData.currentStage.id,
          _id: appData.currentStage.id,
          name: appData.currentStage.name,
          color: appData.currentStage.color,
          order: appData.currentStage.order,
          description: appData.currentStage.description
        } : null,
        job: appData.job ? {
          id: appData.job.id,
          _id: appData.job.id,
          title: appData.job.title,
          description: appData.job.description
        } : null,
        stageHistory: [] // Simplified for now
      };
    });

    // Transform applicant data
    const applicantData = {
      id: applicant.id,
      _id: applicant.id, // Add _id for frontend compatibility
      name: applicant.name,
      email: applicant.email,
      phone: applicant.phone,
      status: applicant.status
    };

    console.log(`✅ Successfully prepared workflow data for ${applicant.name} with ${transformedApplications.length} applications`);

    res.status(200).json({
      success: true,
      data: {
        applicant: applicantData,
        applications: transformedApplications
      }
    });
  } catch (error) {
    console.error('❌ Error fetching applicant workflow:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      sql: error.sql,
      stack: error.stack
    });
    return next(new ErrorResponse(`Error fetching applicant workflow: ${error.message}`, 500));
  }
});

// @desc    Create applicant with workflow application
// @route   POST /api/applicants/:id/apply/:jobId
// @access  Private (recruiter, admin)
exports.createApplicationForApplicant = asyncHandler(async (req, res, next) => {
  res.status(501).json({
    success: false,
    error: 'PostgreSQL application creation not yet implemented'
  });
});

// @desc    Get applicants with workflow information
// @route   GET /api/applicants/workflow
// @access  Private
exports.getApplicantsWithWorkflow = asyncHandler(async (req, res, next) => {
  try {
    console.log('🔍 Fetching applicants with workflow information...');
    
    const { Applicant, Job, ApplicantApplication, WorkflowStage } = getModels();
    
    // Get all applicant applications with workflow data (ONLY from new workflow system)
    const workflowApplications = await ApplicantApplication.findAll({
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

    // Transform workflow applications
    const workflowData = workflowApplications.map(app => {
      const appData = app.toJSON();
      
      return {
        id: appData.applicant.id,
        _id: appData.applicant.id, // Add _id for frontend compatibility
        name: appData.applicant.name,
        email: appData.applicant.email,
        phone: appData.applicant.phone,
        status: appData.applicant.status,
        application: {
          id: appData.id,
          _id: appData.id, // Add _id for frontend compatibility
          job: {
            id: appData.job.id,
            _id: appData.job.id,
            title: appData.job.title,
            description: appData.job.description
          },
          currentStage: appData.currentStage ? {
            id: appData.currentStage.id,
            _id: appData.currentStage.id,
            name: appData.currentStage.name,
            color: appData.currentStage.color,
            order: appData.currentStage.order
          } : null,
          applicationDate: appData.appliedDate,
          lastActivity: appData.lastStageChange || appData.appliedDate,
          status: appData.status || 'active'
        }
      };
    });

    console.log(`✅ Found ${workflowData.length} applicant applications with workflow data`);

    res.status(200).json({
      success: true,
      count: workflowData.length,
      data: workflowData
    });
  } catch (error) {
    console.error('❌ Error fetching applicants with workflow:', error);
    return next(new ErrorResponse('Error fetching applicants with workflow', 500));
  }
});

// @desc    Update applicant workflow stage
// @route   PUT /api/applicants/:id/workflow/:applicationId/stage
// @access  Private (recruiter, admin)
exports.updateApplicantWorkflowStage = asyncHandler(async (req, res, next) => {
  try {
    const { id: applicantId, applicationId } = req.params;
    const { stageId, notes } = req.body;

    console.log(`🔄 Updating workflow stage for applicant ${applicantId}, application ${applicationId} to stage ${stageId}`);

    const { Applicant, Job, ApplicantApplication, WorkflowStage } = getModels();

    // Validate required fields
    if (!stageId) {
      return next(new ErrorResponse('Stage ID is required', 400));
    }

    // Find the application
    const application = await ApplicantApplication.findOne({
      where: {
        id: applicationId,
        applicantId: applicantId
      },
      include: [
        {
          model: Applicant,
          as: 'applicant',
          attributes: ['id', 'name', 'email']
        },
        {
          model: Job,
          as: 'job',
          attributes: ['id', 'title']
        },
        {
          model: WorkflowStage,
          as: 'currentStage',
          attributes: ['id', 'name', 'color']
        }
      ]
    });

    if (!application) {
      return next(new ErrorResponse('Application not found', 404));
    }

    // Verify the new stage exists
    const newStage = await WorkflowStage.findByPk(stageId);
    if (!newStage) {
      return next(new ErrorResponse('Invalid workflow stage', 400));
    }

    // Use the application's changeStage method to update with history tracking
    await application.changeStage(stageId, req.user.id, 'Manual stage change', notes);

    // Fetch the updated application with new stage info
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

    console.log(`✅ Successfully updated workflow stage for ${application.applicant.name} to ${newStage.name}`);

    res.status(200).json({
      success: true,
      data: {
        application: updatedApplication,
        message: `Successfully moved ${application.applicant.name} to ${newStage.name} stage`
      }
    });
  } catch (error) {
    console.error('❌ Error updating workflow stage:', error);
    return next(new ErrorResponse('Error updating workflow stage', 500));
  }
});
