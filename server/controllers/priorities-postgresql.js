const Priority = require('../models/sequelize/Priority');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

// @desc    Get all priorities
// @route   GET /api/priorities
// @access  Private
exports.getPriorities = asyncHandler(async (req, res, next) => {
  try {
    const priorities = await Priority.findAll({
      order: [['level', 'ASC']]
    });

    res.status(200).json({
      success: true,
      count: priorities.length,
      data: priorities
    });
  } catch (error) {
    console.error('Error fetching priorities:', error);
    return next(new ErrorResponse('Error fetching priorities', 500));
  }
});

// @desc    Get single priority
// @route   GET /api/priorities/:id
// @access  Private
exports.getPriority = asyncHandler(async (req, res, next) => {
  try {
    const priority = await Priority.findByPk(req.params.id);

    if (!priority) {
      return next(
        new ErrorResponse(`Priority not found with id of ${req.params.id}`, 404)
      );
    }

    res.status(200).json({
      success: true,
      data: priority
    });
  } catch (error) {
    console.error('Error fetching priority:', error);
    return next(new ErrorResponse('Error fetching priority', 500));
  }
});

// @desc    Create priority
// @route   POST /api/priorities
// @access  Private (Admin/Manager)
exports.createPriority = asyncHandler(async (req, res, next) => {
  try {
    const priority = await Priority.create(req.body);

    res.status(201).json({
      success: true,
      data: priority
    });
  } catch (error) {
    console.error('Error creating priority:', error);
    
    // Handle unique constraint violation
    if (error.name === 'SequelizeUniqueConstraintError') {
      return next(new ErrorResponse('Priority name or level already exists', 400));
    }
    
    // Handle validation errors
    if (error.name === 'SequelizeValidationError') {
      const message = error.errors.map(err => err.message).join(', ');
      return next(new ErrorResponse(message, 400));
    }
    
    return next(new ErrorResponse('Error creating priority', 500));
  }
});

// @desc    Update priority
// @route   PUT /api/priorities/:id
// @access  Private (Admin/Manager)
exports.updatePriority = asyncHandler(async (req, res, next) => {
  try {
    const priority = await Priority.findByPk(req.params.id);

    if (!priority) {
      return next(
        new ErrorResponse(`Priority not found with id of ${req.params.id}`, 404)
      );
    }

    const updatedPriority = await priority.update(req.body);

    res.status(200).json({
      success: true,
      data: updatedPriority
    });
  } catch (error) {
    console.error('Error updating priority:', error);
    
    // Handle unique constraint violation
    if (error.name === 'SequelizeUniqueConstraintError') {
      return next(new ErrorResponse('Priority name or level already exists', 400));
    }
    
    // Handle validation errors
    if (error.name === 'SequelizeValidationError') {
      const message = error.errors.map(err => err.message).join(', ');
      return next(new ErrorResponse(message, 400));
    }
    
    return next(new ErrorResponse('Error updating priority', 500));
  }
});

// @desc    Delete priority
// @route   DELETE /api/priorities/:id
// @access  Private (Admin)
exports.deletePriority = asyncHandler(async (req, res, next) => {
  try {
    const priority = await Priority.findByPk(req.params.id);

    if (!priority) {
      return next(
        new ErrorResponse(`Priority not found with id of ${req.params.id}`, 404)
      );
    }

    console.log('Attempting to delete priority with ID:', req.params.id);
    
    await priority.destroy();
    
    console.log('Priority deleted successfully');

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error('Delete error:', error);
    return next(
      new ErrorResponse(`Error deleting priority: ${error.message}`, 500)
    );
  }
});
