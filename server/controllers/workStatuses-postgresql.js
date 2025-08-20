const WorkStatus = require('../models/sequelize/WorkStatus');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

// @desc    Get all work statuses
// @route   GET /api/work-statuses
// @access  Private
exports.getWorkStatuses = asyncHandler(async (req, res, next) => {
  try {
    const workStatuses = await WorkStatus.findAll({
      order: [['name', 'ASC']]
    });

    res.status(200).json({
      success: true,
      count: workStatuses.length,
      data: workStatuses
    });
  } catch (error) {
    console.error('Error fetching work statuses:', error);
    return next(new ErrorResponse('Error fetching work statuses', 500));
  }
});

// @desc    Get single work status
// @route   GET /api/work-statuses/:id
// @access  Private
exports.getWorkStatus = asyncHandler(async (req, res, next) => {
  try {
    const workStatus = await WorkStatus.findByPk(req.params.id);

    if (!workStatus) {
      return next(
        new ErrorResponse(`Work status not found with id of ${req.params.id}`, 404)
      );
    }

    res.status(200).json({
      success: true,
      data: workStatus
    });
  } catch (error) {
    console.error('Error fetching work status:', error);
    return next(new ErrorResponse('Error fetching work status', 500));
  }
});

// @desc    Create work status
// @route   POST /api/work-statuses
// @access  Private (Admin/Manager)
exports.createWorkStatus = asyncHandler(async (req, res, next) => {
  try {
    const workStatus = await WorkStatus.create(req.body);

    res.status(201).json({
      success: true,
      data: workStatus
    });
  } catch (error) {
    console.error('Error creating work status:', error);
    
    // Handle unique constraint violation
    if (error.name === 'SequelizeUniqueConstraintError') {
      return next(new ErrorResponse('Work status name already exists', 400));
    }
    
    // Handle validation errors
    if (error.name === 'SequelizeValidationError') {
      const message = error.errors.map(err => err.message).join(', ');
      return next(new ErrorResponse(message, 400));
    }
    
    return next(new ErrorResponse('Error creating work status', 500));
  }
});

// @desc    Update work status
// @route   PUT /api/work-statuses/:id
// @access  Private (Admin/Manager)
exports.updateWorkStatus = asyncHandler(async (req, res, next) => {
  try {
    const workStatus = await WorkStatus.findByPk(req.params.id);

    if (!workStatus) {
      return next(
        new ErrorResponse(`Work status not found with id of ${req.params.id}`, 404)
      );
    }

    const updatedWorkStatus = await workStatus.update(req.body);

    res.status(200).json({
      success: true,
      data: updatedWorkStatus
    });
  } catch (error) {
    console.error('Error updating work status:', error);
    
    // Handle unique constraint violation
    if (error.name === 'SequelizeUniqueConstraintError') {
      return next(new ErrorResponse('Work status name already exists', 400));
    }
    
    // Handle validation errors
    if (error.name === 'SequelizeValidationError') {
      const message = error.errors.map(err => err.message).join(', ');
      return next(new ErrorResponse(message, 400));
    }
    
    return next(new ErrorResponse('Error updating work status', 500));
  }
});

// @desc    Delete work status
// @route   DELETE /api/work-statuses/:id
// @access  Private (Admin)
exports.deleteWorkStatus = asyncHandler(async (req, res, next) => {
  try {
    const workStatus = await WorkStatus.findByPk(req.params.id);

    if (!workStatus) {
      return next(
        new ErrorResponse(`Work status not found with id of ${req.params.id}`, 404)
      );
    }

    console.log('Attempting to delete work status with ID:', req.params.id);
    
    await workStatus.destroy();
    
    console.log('Work status deleted successfully');

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error('Delete error:', error);
    return next(
      new ErrorResponse(`Error deleting work status: ${error.message}`, 500)
    );
  }
});
