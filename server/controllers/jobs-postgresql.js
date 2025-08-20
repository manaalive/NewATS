const Job = require('../models/sequelize/Job');
const JobSkill = require('../models/sequelize/JobSkill');
const JobType = require('../models/sequelize/JobType');
const JobStatus = require('../models/sequelize/JobStatus');
const JobLocation = require('../models/sequelize/JobLocation');
const Client = require('../models/sequelize/Client');
const User = require('../models/sequelize/User');
const Currency = require('../models/sequelize/Currency');
const PayRateType = require('../models/sequelize/PayRateType');
const Priority = require('../models/sequelize/Priority');
const WorkStatus = require('../models/sequelize/WorkStatus');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

// @desc    Get all jobs
// @route   GET /api/jobs
// @access  Private
exports.getJobs = asyncHandler(async (req, res, next) => {
  try {
    const ApplicantJob = require('../models/sequelize/ApplicantJob');
    const ApplicantApplication = require('../models/sequelize/ApplicantApplication');
    const Applicant = require('../models/sequelize/Applicant');
    const WorkflowStage = require('../models/sequelize/WorkflowStage');

    const jobs = await Job.findAll({
      include: [
        {
          model: JobType,
          as: 'jobTypeInfo',
          attributes: ['id', 'name']
        },
        {
          model: JobStatus,
          as: 'statusInfo',
          attributes: ['id', 'name', 'color']
        },
        {
          model: JobLocation,
          as: 'locationInfo',
          attributes: ['id', 'name', 'city', 'state', 'country', 'isRemote']
        },
        {
          model: Client,
          as: 'clientInfo',
          attributes: ['id', 'name', 'industry']
        },
        {
          model: User,
          as: 'hiringManagerInfo',
          attributes: ['id', 'name', 'email']
        },
        {
          model: Priority,
          as: 'priorityInfo',
          attributes: ['id', 'name', 'level', 'color']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    // Transform data for frontend compatibility and fetch applicants
    const transformedJobs = await Promise.all(jobs.map(async (job) => {
      const jobData = job.toJSON();
      
      
      // Format deadline
      if (jobData.deadline) {
        jobData.deadline = new Date(jobData.deadline).toISOString();
      }

      // Fetch workflow-enabled applications (ONLY from new workflow system)
      const applications = await ApplicantApplication.findAll({
        where: { jobId: job.id },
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

      // Transform workflow applicant data
      const workflowApplicants = applications.map(app => {
        const appData = app.toJSON();
        return {
          applicantId: appData.applicant.id,
          _id: appData.applicant.id, // Add _id for frontend compatibility
          applicationId: appData.id,
          name: appData.applicant.name,
          email: appData.applicant.email,
          phone: appData.applicant.phone,
          jobTitle: jobData.title, // Add job title for frontend compatibility
          applicationDate: appData.appliedDate,
          currentStage: appData.currentStage ? {
            id: appData.currentStage.id,
            _id: appData.currentStage.id,
            name: appData.currentStage.name,
            color: appData.currentStage.color,
            order: appData.currentStage.order
          } : null,
          lastActivity: appData.lastStageChange || appData.appliedDate,
          status: appData.status || 'active'
        };
      });

      jobData.applicants = workflowApplicants;
      jobData.applicantCount = workflowApplicants.length;
      
      return jobData;
    }));

    res.status(200).json({
      success: true,
      count: transformedJobs.length,
      data: transformedJobs
    });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    return next(new ErrorResponse('Error fetching jobs', 500));
  }
});

// @desc    Get jobs with workflow information
// @route   GET /api/jobs/workflow
// @access  Private
exports.getJobsWithWorkflow = asyncHandler(async (req, res, next) => {
  try {
    console.log('🔍 Fetching jobs with workflow information...');
    
    const ApplicantApplication = require('../models/sequelize/ApplicantApplication');
    const ApplicantJob = require('../models/sequelize/ApplicantJob');
    const Applicant = require('../models/sequelize/Applicant');
    const WorkflowStage = require('../models/sequelize/WorkflowStage');

    const jobs = await Job.findAll({
      include: [
        {
          model: JobType,
          as: 'jobTypeInfo',
          attributes: ['id', 'name']
        },
        {
          model: JobStatus,
          as: 'statusInfo',
          attributes: ['id', 'name', 'color']
        },
        {
          model: JobLocation,
          as: 'locationInfo',
          attributes: ['id', 'name', 'city', 'state', 'country', 'isRemote']
        },
        {
          model: Client,
          as: 'clientInfo',
          attributes: ['id', 'name', 'industry']
        },
        {
          model: User,
          as: 'hiringManagerInfo',
          attributes: ['id', 'name', 'email']
        },
        {
          model: Priority,
          as: 'priorityInfo',
          attributes: ['id', 'name', 'level', 'color']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    // Transform data for frontend compatibility and fetch applicants with workflow
    const transformedJobs = await Promise.all(jobs.map(async (job) => {
      const jobData = job.toJSON();
      
      
      // Format deadline
      if (jobData.deadline) {
        jobData.deadline = new Date(jobData.deadline).toISOString();
      }

      // Fetch applicant applications with workflow data for this job (ONLY from new workflow system)
      const applications = await ApplicantApplication.findAll({
        where: { jobId: job.id },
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

      // Transform workflow-enabled applicant data
      const workflowApplicants = applications.map(app => {
        const appData = app.toJSON();
        return {
          applicantId: appData.applicant.id,
          _id: appData.applicant.id, // Add _id for frontend compatibility
          applicationId: appData.id,
          name: appData.applicant.name,
          email: appData.applicant.email,
          phone: appData.applicant.phone,
          jobTitle: jobData.title, // Add job title for frontend compatibility
          applicationDate: appData.appliedDate,
          currentStage: appData.currentStage ? {
            id: appData.currentStage.id,
            _id: appData.currentStage.id,
            name: appData.currentStage.name,
            color: appData.currentStage.color,
            order: appData.currentStage.order
          } : null,
          lastActivity: appData.lastStageChange || appData.appliedDate,
          status: appData.status || 'active'
        };
      });

      jobData.applicants = workflowApplicants;
      jobData.applicantCount = workflowApplicants.length;
      
      return jobData;
    }));

    console.log(`✅ Found ${transformedJobs.length} jobs with workflow data`);

    res.status(200).json({
      success: true,
      count: transformedJobs.length,
      data: transformedJobs
    });
  } catch (error) {
    console.error('❌ Error fetching jobs with workflow:', error);
    return next(new ErrorResponse('Error fetching jobs with workflow', 500));
  }
});

// @desc    Get single job
// @route   GET /api/jobs/:id
// @access  Private
exports.getJob = asyncHandler(async (req, res, next) => {
  try {
    const job = await Job.findWithFullDetails(req.params.id);

    if (!job) {
      return next(
        new ErrorResponse(`Job not found with id of ${req.params.id}`, 404)
      );
    }

    // Get job skills
    const skills = await JobSkill.getSkillsArray(job.id);
    
    const jobData = job.toJSON();
    jobData.requiredSkills = skills;
    
    // Format deadline
    if (jobData.deadline) {
      jobData.deadline = new Date(jobData.deadline).toISOString();
    }

    res.status(200).json({
      success: true,
      data: jobData
    });
  } catch (error) {
    console.error('Error fetching job:', error);
    return next(new ErrorResponse('Error fetching job', 500));
  }
});

// @desc    Create job
// @route   POST /api/jobs
// @access  Private
exports.createJob = asyncHandler(async (req, res, next) => {
  try {
    console.log('Creating job with data:', req.body);

    // Extract skills from request body
    const { requiredSkills, ...jobData } = req.body;

    // Map frontend field names to database field names
    const mappedJobData = {
      title: jobData.title,
      description: jobData.description,
      jobTypeId: jobData.jobType,
      statusId: jobData.status,
      locationId: jobData.location,
      hiringManagerId: jobData.hiringManager,
      clientId: jobData.client,
      deadline: jobData.deadline,
      typeOfEmployment: jobData.typeOfEmployment,
      experienceLevel: jobData.experienceLevel,
      visibility: jobData.visibility || 'Public',
      category: jobData.category,
      priorityId: jobData.priority,
      workStatusId: jobData.workStatus,
      jobId: jobData.jobId
    };

    // Handle salary data
    if (jobData.salary) {
      mappedJobData.salaryMin = jobData.salary.min;
      mappedJobData.salaryMax = jobData.salary.max;
      mappedJobData.hourlyRate = jobData.salary.hourlyRate;
      mappedJobData.currencyId = jobData.salary.currency;
      mappedJobData.payRateTypeId = jobData.salary.payRateType;
    }

    // Set default currency if not provided
    if (!mappedJobData.currencyId) {
      const usdCurrency = await Currency.findOne({ where: { code: 'USD' } });
      if (usdCurrency) {
        mappedJobData.currencyId = usdCurrency.id;
      }
    }

    // Set default payRateType if not provided
    if (!mappedJobData.payRateTypeId) {
      const defaultPayRateType = await PayRateType.findOne({ where: { name: 'Annual' } });
      if (defaultPayRateType) {
        mappedJobData.payRateTypeId = defaultPayRateType.id;
      }
    }

    // Remove undefined/null values
    Object.keys(mappedJobData).forEach(key => {
      if (mappedJobData[key] === undefined || mappedJobData[key] === null || mappedJobData[key] === '') {
        delete mappedJobData[key];
      }
    });

    console.log('Mapped job data:', mappedJobData);

    // Create the job
    const job = await Job.create(mappedJobData);

    // Add skills if provided
    if (requiredSkills && Array.isArray(requiredSkills) && requiredSkills.length > 0) {
      await JobSkill.setJobSkills(job.id, requiredSkills);
    }

    // Fetch the created job with all relationships
    const createdJob = await Job.findWithFullDetails(job.id);
    const skills = await JobSkill.getSkillsArray(job.id);
    
    const responseData = createdJob.toJSON();
    responseData.requiredSkills = skills;

    res.status(201).json({
      success: true,
      data: responseData
    });
  } catch (error) {
    console.error('Error creating job:', error);
    
    // Handle validation errors
    if (error.name === 'SequelizeValidationError') {
      const message = error.errors.map(err => err.message).join(', ');
      return next(new ErrorResponse(message, 400));
    }
    
    // Handle unique constraint violation
    if (error.name === 'SequelizeUniqueConstraintError') {
      return next(new ErrorResponse('Job ID already exists', 400));
    }
    
    return next(new ErrorResponse('Error creating job', 500));
  }
});

// @desc    Update job
// @route   PUT /api/jobs/:id
// @access  Private
exports.updateJob = asyncHandler(async (req, res, next) => {
  try {
    const job = await Job.findByPk(req.params.id);

    if (!job) {
      return next(
        new ErrorResponse(`Job not found with id of ${req.params.id}`, 404)
      );
    }

    // Extract skills from request body
    const { requiredSkills, ...jobData } = req.body;

    // Map frontend field names to database field names
    const mappedJobData = {
      title: jobData.title,
      description: jobData.description,
      jobTypeId: jobData.jobType,
      statusId: jobData.status,
      locationId: jobData.location,
      hiringManagerId: jobData.hiringManager,
      clientId: jobData.client,
      deadline: jobData.deadline,
      typeOfEmployment: jobData.typeOfEmployment,
      experienceLevel: jobData.experienceLevel,
      visibility: jobData.visibility,
      category: jobData.category,
      priorityId: jobData.priority,
      workStatusId: jobData.workStatus,
      jobId: jobData.jobId
    };

    // Handle salary data
    if (jobData.salary) {
      mappedJobData.salaryMin = jobData.salary.min;
      mappedJobData.salaryMax = jobData.salary.max;
      mappedJobData.hourlyRate = jobData.salary.hourlyRate;
      mappedJobData.currencyId = jobData.salary.currency;
      mappedJobData.payRateTypeId = jobData.salary.payRateType;
    }

    // Remove undefined/null values
    Object.keys(mappedJobData).forEach(key => {
      if (mappedJobData[key] === undefined || mappedJobData[key] === null || mappedJobData[key] === '') {
        delete mappedJobData[key];
      }
    });

    // Update the job
    const updatedJob = await job.update(mappedJobData);

    // Update skills if provided
    if (requiredSkills && Array.isArray(requiredSkills)) {
      await JobSkill.setJobSkills(job.id, requiredSkills);
    }

    // Fetch the updated job with all relationships
    const jobWithDetails = await Job.findWithFullDetails(job.id);
    const skills = await JobSkill.getSkillsArray(job.id);
    
    const responseData = jobWithDetails.toJSON();
    responseData.requiredSkills = skills;

    res.status(200).json({
      success: true,
      data: responseData
    });
  } catch (error) {
    console.error('Error updating job:', error);
    
    // Handle validation errors
    if (error.name === 'SequelizeValidationError') {
      const message = error.errors.map(err => err.message).join(', ');
      return next(new ErrorResponse(message, 400));
    }
    
    return next(new ErrorResponse('Error updating job', 500));
  }
});

// @desc    Delete job
// @route   DELETE /api/jobs/:id
// @access  Private
exports.deleteJob = asyncHandler(async (req, res, next) => {
  try {
    const job = await Job.findByPk(req.params.id);

    if (!job) {
      return next(
        new ErrorResponse(`Job not found with id of ${req.params.id}`, 404)
      );
    }

    console.log('Attempting to delete job with ID:', req.params.id);
    
    // Delete associated skills first
    await JobSkill.destroy({
      where: { jobId: req.params.id }
    });
    
    // Delete the job
    await job.destroy();
    
    console.log('Job deleted successfully');

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error('Delete error:', error);
    return next(
      new ErrorResponse(`Error deleting job: ${error.message}`, 500)
    );
  }
});

// @desc    Update job status
// @route   PUT /api/jobs/:id/status
// @access  Private
exports.updateJobStatus = asyncHandler(async (req, res, next) => {
  try {
    const { status } = req.body;
    
    const job = await Job.findByPk(req.params.id);

    if (!job) {
      return next(
        new ErrorResponse(`Job not found with id of ${req.params.id}`, 404)
      );
    }

    // Update the job status
    await job.update({ status });

    // Fetch updated job with details
    const updatedJob = await Job.findWithFullDetails(job.id);
    const responseData = updatedJob.toJSON();

    res.status(200).json({
      success: true,
      data: responseData
    });
  } catch (error) {
    console.error('Error updating job status:', error);
    return next(new ErrorResponse('Error updating job status', 500));
  }
});
