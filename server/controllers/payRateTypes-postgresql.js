const PayRateType = require('../models/sequelize/PayRateType');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

// @desc    Get all pay rate types
// @route   GET /api/payratetypes
// @access  Private
exports.getPayRateTypes = asyncHandler(async (req, res, next) => {
  try {
    const payRateTypes = await PayRateType.findAll({
      order: [['name', 'ASC']]
    });

    res.status(200).json({
      success: true,
      count: payRateTypes.length,
      data: payRateTypes
    });
  } catch (error) {
    console.error('Error fetching pay rate types:', error);
    return next(new ErrorResponse('Error fetching pay rate types', 500));
  }
});

// @desc    Get single pay rate type
// @route   GET /api/payratetypes/:id
// @access  Private
exports.getPayRateType = asyncHandler(async (req, res, next) => {
  try {
    const payRateType = await PayRateType.findByPk(req.params.id);

    if (!payRateType) {
      return next(
        new ErrorResponse(`Pay rate type not found with id of ${req.params.id}`, 404)
      );
    }

    res.status(200).json({
      success: true,
      data: payRateType
    });
  } catch (error) {
    console.error('Error fetching pay rate type:', error);
    return next(new ErrorResponse('Error fetching pay rate type', 500));
  }
});

// @desc    Create pay rate type
// @route   POST /api/payratetypes
// @access  Private (Admin/Manager)
exports.createPayRateType = asyncHandler(async (req, res, next) => {
  try {
    const payRateType = await PayRateType.create(req.body);

    res.status(201).json({
      success: true,
      data: payRateType
    });
  } catch (error) {
    console.error('Error creating pay rate type:', error);
    
    // Handle unique constraint violation
    if (error.name === 'SequelizeUniqueConstraintError') {
      return next(new ErrorResponse('Pay rate type name already exists', 400));
    }
    
    // Handle validation errors
    if (error.name === 'SequelizeValidationError') {
      const message = error.errors.map(err => err.message).join(', ');
      return next(new ErrorResponse(message, 400));
    }
    
    return next(new ErrorResponse('Error creating pay rate type', 500));
  }
});

// @desc    Update pay rate type
// @route   PUT /api/payratetypes/:id
// @access  Private (Admin/Manager)
exports.updatePayRateType = asyncHandler(async (req, res, next) => {
  try {
    const payRateType = await PayRateType.findByPk(req.params.id);

    if (!payRateType) {
      return next(
        new ErrorResponse(`Pay rate type not found with id of ${req.params.id}`, 404)
      );
    }

    const updatedPayRateType = await payRateType.update(req.body);

    res.status(200).json({
      success: true,
      data: updatedPayRateType
    });
  } catch (error) {
    console.error('Error updating pay rate type:', error);
    
    // Handle unique constraint violation
    if (error.name === 'SequelizeUniqueConstraintError') {
      return next(new ErrorResponse('Pay rate type name already exists', 400));
    }
    
    // Handle validation errors
    if (error.name === 'SequelizeValidationError') {
      const message = error.errors.map(err => err.message).join(', ');
      return next(new ErrorResponse(message, 400));
    }
    
    return next(new ErrorResponse('Error updating pay rate type', 500));
  }
});

// @desc    Delete pay rate type
// @route   DELETE /api/payratetypes/:id
// @access  Private (Admin)
exports.deletePayRateType = asyncHandler(async (req, res, next) => {
  try {
    const payRateType = await PayRateType.findByPk(req.params.id);

    if (!payRateType) {
      return next(
        new ErrorResponse(`Pay rate type not found with id of ${req.params.id}`, 404)
      );
    }

    console.log('Attempting to delete pay rate type with ID:', req.params.id);
    
    await payRateType.destroy();
    
    console.log('Pay rate type deleted successfully');

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error('Delete error:', error);
    return next(
      new ErrorResponse(`Error deleting pay rate type: ${error.message}`, 500)
    );
  }
});
