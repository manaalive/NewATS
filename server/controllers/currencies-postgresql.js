const Currency = require('../models/sequelize/Currency');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

// @desc    Get all currencies
// @route   GET /api/currencies
// @access  Private
exports.getCurrencies = asyncHandler(async (req, res, next) => {
  try {
    const currencies = await Currency.findAll({
      order: [['name', 'ASC']]
    });

    res.status(200).json({
      success: true,
      count: currencies.length,
      data: currencies
    });
  } catch (error) {
    console.error('Error fetching currencies:', error);
    return next(new ErrorResponse('Error fetching currencies', 500));
  }
});

// @desc    Get single currency
// @route   GET /api/currencies/:id
// @access  Private
exports.getCurrency = asyncHandler(async (req, res, next) => {
  try {
    const currency = await Currency.findByPk(req.params.id);

    if (!currency) {
      return next(
        new ErrorResponse(`Currency not found with id of ${req.params.id}`, 404)
      );
    }

    res.status(200).json({
      success: true,
      data: currency
    });
  } catch (error) {
    console.error('Error fetching currency:', error);
    return next(new ErrorResponse('Error fetching currency', 500));
  }
});

// @desc    Create currency
// @route   POST /api/currencies
// @access  Private (Admin/Manager)
exports.createCurrency = asyncHandler(async (req, res, next) => {
  try {
    const currency = await Currency.create(req.body);

    res.status(201).json({
      success: true,
      data: currency
    });
  } catch (error) {
    console.error('Error creating currency:', error);
    
    // Handle unique constraint violation
    if (error.name === 'SequelizeUniqueConstraintError') {
      return next(new ErrorResponse('Currency code already exists', 400));
    }
    
    // Handle validation errors
    if (error.name === 'SequelizeValidationError') {
      const message = error.errors.map(err => err.message).join(', ');
      return next(new ErrorResponse(message, 400));
    }
    
    return next(new ErrorResponse('Error creating currency', 500));
  }
});

// @desc    Update currency
// @route   PUT /api/currencies/:id
// @access  Private (Admin/Manager)
exports.updateCurrency = asyncHandler(async (req, res, next) => {
  try {
    const currency = await Currency.findByPk(req.params.id);

    if (!currency) {
      return next(
        new ErrorResponse(`Currency not found with id of ${req.params.id}`, 404)
      );
    }

    const updatedCurrency = await currency.update(req.body);

    res.status(200).json({
      success: true,
      data: updatedCurrency
    });
  } catch (error) {
    console.error('Error updating currency:', error);
    
    // Handle unique constraint violation
    if (error.name === 'SequelizeUniqueConstraintError') {
      return next(new ErrorResponse('Currency code already exists', 400));
    }
    
    // Handle validation errors
    if (error.name === 'SequelizeValidationError') {
      const message = error.errors.map(err => err.message).join(', ');
      return next(new ErrorResponse(message, 400));
    }
    
    return next(new ErrorResponse('Error updating currency', 500));
  }
});

// @desc    Delete currency
// @route   DELETE /api/currencies/:id
// @access  Private (Admin)
exports.deleteCurrency = asyncHandler(async (req, res, next) => {
  try {
    const currency = await Currency.findByPk(req.params.id);

    if (!currency) {
      return next(
        new ErrorResponse(`Currency not found with id of ${req.params.id}`, 404)
      );
    }

    console.log('Attempting to delete currency with ID:', req.params.id);
    
    await currency.destroy();
    
    console.log('Currency deleted successfully');

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    console.error('Delete error:', error);
    return next(
      new ErrorResponse(`Error deleting currency: ${error.message}`, 500)
    );
  }
});
