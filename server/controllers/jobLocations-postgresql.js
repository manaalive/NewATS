const JobLocation = require('../models/sequelize/JobLocation');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

// @desc    Get all job locations
// @route   GET /api/joblocations
// @access  Private
exports.getLocations = asyncHandler(async (req, res, next) => {
  try {
    const jobLocations = await JobLocation.findAll({
      order: [['name', 'ASC']]
    });

    res.status(200).json({
      success: true,
      count: jobLocations.length,
      data: jobLocations
    });
  } catch (error) {
    console.error('Error fetching job locations:', error);
    return next(new ErrorResponse('Error fetching job locations', 500));
  }
});

// @desc    Get single job location
// @route   GET /api/joblocations/:id
// @access  Private
exports.getLocation = asyncHandler(async (req, res, next) => {
  try {
    const jobLocation = await JobLocation.findByPk(req.params.id);

    if (!jobLocation) {
      return next(
        new ErrorResponse(`Job location not found with id of ${req.params.id}`, 404)
      );
    }

    res.status(200).json({
      success: true,
      data: jobLocation
    });
  } catch (error) {
    console.error('Error fetching job location:', error);
    return next(new ErrorResponse('Error fetching job location', 500));
  }
});

// @desc    Create job location
// @route   POST /api/joblocations
// @access  Private (Admin/Manager)
exports.createLocation = asyncHandler(async (req, res, next) => {
  try {
    const jobLocation = await JobLocation.create(req.body);

    res.status(201).json({
      success: true,
      data: jobLocation
    });
  } catch (error) {
    console.error('Error creating job location:', error);
    
    // Handle unique constraint violation
    if (error.name === 'SequelizeUniqueConstraintError') {
      return next(new ErrorResponse('Job location name already exists', 400));
    }
    
    // Handle validation errors
    if (error.name === 'SequelizeValidationError') {
      const message = error.errors.map(err => err.message).join(', ');
      return next(new ErrorResponse(message, 400));
    }
    
    return next(new ErrorResponse('Error creating job location', 500));
  }
});

// @desc    Update job location
// @route   PUT /api/joblocations/:id
// @access  Private (Admin/Manager)
exports.updateLocation = asyncHandler(async (req, res, next) => {
  try {
    const jobLocation = await JobLocation.findByPk(req.params.id);

    if (!jobLocation) {
      return next(
        new ErrorResponse(`Job location not found with id of ${req.params.id}`, 404)
      );
    }

    const updatedJobLocation = await jobLocation.update(req.body);

    res.status(200).json({
      success: true,
      data: updatedJobLocation
    });
  } catch (error) {
    console.error('Error updating job location:', error);
    
    // Handle unique constraint violation
    if (error.name === 'SequelizeUniqueConstraintError') {
      return next(new ErrorResponse('Job location name already exists', 400));
    }
    
    // Handle validation errors
    if (error.name === 'SequelizeValidationError') {
      const message = error.errors.map(err => err.message).join(', ');
      return next(new ErrorResponse(message, 400));
    }
    
    return next(new ErrorResponse('Error updating job location', 500));
  }
});

// @desc    Delete job location
// @route   DELETE /api/joblocations/:id
// @access  Private (Admin)
exports.deleteLocation = asyncHandler(async (req, res, next) => {
  try {
    const jobLocation = await JobLocation.findByPk(req.params.id);

    if (!jobLocation) {
      return next(
        new ErrorResponse(`Job location not found with id of ${req.params.id}`, 404)
      );
    }

    console.log('Attempting to delete job location with ID:', req.params.id);
    
    await jobLocation.destroy();
    
    console.log('Job location deleted successfully');

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error('Delete error:', error);
    return next(
      new ErrorResponse(`Error deleting job location: ${error.message}`, 500)
    );
  }
});
