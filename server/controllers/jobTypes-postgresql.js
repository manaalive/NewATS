const JobType = require('../models/sequelize/JobType');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const { sequelize } = require('../config/database');

// @desc    Get all job types
// @route   GET /api/jobtypes
// @access  Private
exports.getJobTypes = asyncHandler(async (req, res, next) => {
  try {
    const jobTypes = await JobType.findAll({
      order: [['name', 'ASC']]
    });

    res.status(200).json({
      success: true,
      count: jobTypes.length,
      data: jobTypes
    });
  } catch (error) {
    console.error('Error fetching job types:', error);
    return next(new ErrorResponse('Error fetching job types', 500));
  }
});

// @desc    Get single job type
// @route   GET /api/jobtypes/:id
// @access  Private
exports.getJobType = asyncHandler(async (req, res, next) => {
  try {
    const jobType = await JobType.findByPk(req.params.id);

    if (!jobType) {
      return next(
        new ErrorResponse(`Job type not found with id of ${req.params.id}`, 404)
      );
    }

    res.status(200).json({
      success: true,
      data: jobType
    });
  } catch (error) {
    console.error('Error fetching job type:', error);
    return next(new ErrorResponse('Error fetching job type', 500));
  }
});

// @desc    Create job type
// @route   POST /api/jobtypes
// @access  Private (Admin/Manager)
exports.createJobType = asyncHandler(async (req, res, next) => {
  try {
    const jobType = await JobType.create(req.body);

    res.status(201).json({
      success: true,
      data: jobType
    });
  } catch (error) {
    console.error('Error creating job type:', error);
    
    // Handle unique constraint violation
    if (error.name === 'SequelizeUniqueConstraintError') {
      return next(new ErrorResponse('Job type name already exists', 400));
    }
    
    // Handle validation errors
    if (error.name === 'SequelizeValidationError') {
      const message = error.errors.map(err => err.message).join(', ');
      return next(new ErrorResponse(message, 400));
    }
    
    return next(new ErrorResponse('Error creating job type', 500));
  }
});

// @desc    Update job type
// @route   PUT /api/jobtypes/:id
// @access  Private (Admin/Manager)
exports.updateJobType = asyncHandler(async (req, res, next) => {
  try {
    const jobType = await JobType.findByPk(req.params.id);

    if (!jobType) {
      return next(
        new ErrorResponse(`Job type not found with id of ${req.params.id}`, 404)
      );
    }

    const updatedJobType = await jobType.update(req.body);

    res.status(200).json({
      success: true,
      data: updatedJobType
    });
  } catch (error) {
    console.error('Error updating job type:', error);
    
    // Handle unique constraint violation
    if (error.name === 'SequelizeUniqueConstraintError') {
      return next(new ErrorResponse('Job type name already exists', 400));
    }
    
    // Handle validation errors
    if (error.name === 'SequelizeValidationError') {
      const message = error.errors.map(err => err.message).join(', ');
      return next(new ErrorResponse(message, 400));
    }
    
    return next(new ErrorResponse('Error updating job type', 500));
  }
});

// @desc    Delete job type
// @route   DELETE /api/jobtypes/:id
// @access  Private (Admin)
exports.deleteJobType = asyncHandler(async (req, res, next) => {
  try {
    const jobType = await JobType.findByPk(req.params.id);

    if (!jobType) {
      return next(
        new ErrorResponse(`Job type not found with id of ${req.params.id}`, 404)
      );
    }

    console.log('Attempting to delete job type with ID:', req.params.id, 'Name:', jobType.name);
    
    // Check if there are any jobs using this job type
    const Job = require('../models/sequelize/Job');
    
    // First, let's check what jobs exist in the database
    const allJobs = await Job.findAll({
      attributes: ['id', 'title', 'jobTypeId'],
      limit: 10
    });
    console.log('Sample jobs in database:', allJobs.map(j => ({ id: j.id, title: j.title, jobTypeId: j.jobTypeId })));
    
    // Now check for jobs using this specific job type
    const jobsUsingType = await Job.count({
      where: { jobTypeId: req.params.id }
    });

    console.log(`Found ${jobsUsingType} jobs using job type ID ${req.params.id}`);
    
    // Also try a raw query to double-check
    const [rawResults] = await sequelize.query(
      'SELECT COUNT(*) as count FROM jobs WHERE job_type_id = :jobTypeId',
      {
        replacements: { jobTypeId: req.params.id },
        type: sequelize.QueryTypes.SELECT
      }
    );
    console.log(`Raw query result: ${rawResults.count} jobs using job type ID ${req.params.id}`);

    if (jobsUsingType > 0) {
      console.log('Blocking delete due to foreign key constraint - jobs found');
      return next(
        new ErrorResponse(`This job type cannot be deleted because it is currently being used by ${jobsUsingType} job${jobsUsingType > 1 ? 's' : ''}. Please reassign those jobs to a different job type before deleting this one.`, 400)
      );
    }
    
    console.log('No jobs found using this job type, proceeding with delete...');
    await jobType.destroy();
    
    console.log('Job type deleted successfully');

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error('Delete error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    
    // Handle foreign key constraint violations
    if (error.name === 'SequelizeForeignKeyConstraintError' || 
        error.message.includes('violates foreign key constraint') ||
        error.message.includes('fk_jobs_job_type') ||
        error.message.includes('jobs_job_type_id_fkey') ||
        error.message.includes('constraint')) {
      console.log('Detected foreign key constraint error, returning user-friendly message');
      return next(
        new ErrorResponse('This job type cannot be deleted because it is currently being used by one or more jobs. Please reassign those jobs to a different job type before deleting this one.', 400)
      );
    }
    
    return next(
      new ErrorResponse(`Error deleting job type: ${error.message}`, 500)
    );
  }
});
