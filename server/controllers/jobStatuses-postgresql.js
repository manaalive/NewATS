const JobStatus = require('../models/sequelize/JobStatus');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

// @desc    Get all job statuses
// @route   GET /api/jobstatuses
// @access  Private
exports.getJobStatuses = asyncHandler(async (req, res, next) => {
  try {
    const jobStatuses = await JobStatus.findAll({
      order: [['name', 'ASC']]
    });

    res.status(200).json({
      success: true,
      count: jobStatuses.length,
      data: jobStatuses
    });
  } catch (error) {
    console.error('Error fetching job statuses:', error);
    return next(new ErrorResponse('Error fetching job statuses', 500));
  }
});

// @desc    Get single job status
// @route   GET /api/jobstatuses/:id
// @access  Private
exports.getJobStatus = asyncHandler(async (req, res, next) => {
  try {
    const jobStatus = await JobStatus.findByPk(req.params.id);

    if (!jobStatus) {
      return next(
        new ErrorResponse(`Job status not found with id of ${req.params.id}`, 404)
      );
    }

    res.status(200).json({
      success: true,
      data: jobStatus
    });
  } catch (error) {
    console.error('Error fetching job status:', error);
    return next(new ErrorResponse('Error fetching job status', 500));
  }
});

// @desc    Create job status
// @route   POST /api/jobstatuses
// @access  Private (Admin/Manager)
exports.createJobStatus = asyncHandler(async (req, res, next) => {
  try {
    const jobStatus = await JobStatus.create(req.body);

    res.status(201).json({
      success: true,
      data: jobStatus
    });
  } catch (error) {
    console.error('Error creating job status:', error);
    
    // Handle unique constraint violation
    if (error.name === 'SequelizeUniqueConstraintError') {
      return next(new ErrorResponse('Job status name already exists', 400));
    }
    
    // Handle validation errors
    if (error.name === 'SequelizeValidationError') {
      const message = error.errors.map(err => err.message).join(', ');
      return next(new ErrorResponse(message, 400));
    }
    
    return next(new ErrorResponse('Error creating job status', 500));
  }
});

// @desc    Update job status
// @route   PUT /api/jobstatuses/:id
// @access  Private (Admin/Manager)
exports.updateJobStatus = asyncHandler(async (req, res, next) => {
  try {
    const jobStatus = await JobStatus.findByPk(req.params.id);

    if (!jobStatus) {
      return next(
        new ErrorResponse(`Job status not found with id of ${req.params.id}`, 404)
      );
    }

    const updatedJobStatus = await jobStatus.update(req.body);

    res.status(200).json({
      success: true,
      data: updatedJobStatus
    });
  } catch (error) {
    console.error('Error updating job status:', error);
    
    // Handle unique constraint violation
    if (error.name === 'SequelizeUniqueConstraintError') {
      return next(new ErrorResponse('Job status name already exists', 400));
    }
    
    // Handle validation errors
    if (error.name === 'SequelizeValidationError') {
      const message = error.errors.map(err => err.message).join(', ');
      return next(new ErrorResponse(message, 400));
    }
    
    return next(new ErrorResponse('Error updating job status', 500));
  }
});

// @desc    Delete job status
// @route   DELETE /api/jobstatuses/:id
// @access  Private (Admin)
exports.deleteJobStatus = asyncHandler(async (req, res, next) => {
  try {
    const jobStatus = await JobStatus.findByPk(req.params.id);

    if (!jobStatus) {
      return next(
        new ErrorResponse(`Job status not found with id of ${req.params.id}`, 404)
      );
    }

    console.log('Attempting to delete job status with ID:', req.params.id);
    
    await jobStatus.destroy();
    
    console.log('Job status deleted successfully');

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error('Delete error:', error);
    return next(
      new ErrorResponse(`Error deleting job status: ${error.message}`, 500)
    );
  }
});
