const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const { Op } = require('sequelize');

/**
 * Generic Lookup Table Controller Factory
 * Creates CRUD controllers for lookup tables (JobType, JobLocation, Currency, etc.)
 */
const createLookupController = (Model, modelName) => {
  const controllers = {};

  // @desc    Get all records
  // @route   GET /api/v1/{modelname}
  // @access  Public
  controllers[`get${modelName}s`] = asyncHandler(async (req, res, next) => {
    let query = {};
    let options = {
      order: [['name', 'ASC']]
    };

    // Handle filtering
    if (req.query.isActive !== undefined) {
      query.isActive = req.query.isActive === 'true';
    }

    // Handle search
    if (req.query.search) {
      const searchFields = ['name'];
      if (Model.rawAttributes.description) {
        searchFields.push('description');
      }
      if (Model.rawAttributes.code) {
        searchFields.push('code');
      }

      query[Op.or] = searchFields.map(field => ({
        [field]: { [Op.iLike]: `%${req.query.search}%` }
      }));
    }

    // Handle pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 25;
    const offset = (page - 1) * limit;

    options.where = query;
    options.limit = limit;
    options.offset = offset;

    const { count, rows } = await Model.findAndCountAll(options);

    // Pagination result
    const pagination = {};
    const total = count;
    const totalPages = Math.ceil(total / limit);

    if (page < totalPages) {
      pagination.next = {
        page: page + 1,
        limit
      };
    }

    if (page > 1) {
      pagination.prev = {
        page: page - 1,
        limit
      };
    }

    res.status(200).json({
      success: true,
      count: rows.length,
      total,
      pagination,
      data: rows
    });
  });

  // @desc    Get single record
  // @route   GET /api/v1/{modelname}/:id
  // @access  Public
  controllers[`get${modelName}`] = asyncHandler(async (req, res, next) => {
    const record = await Model.findByPk(req.params.id);

    if (!record) {
      return next(
        new ErrorResponse(`${modelName} not found with id of ${req.params.id}`, 404)
      );
    }

    res.status(200).json({
      success: true,
      data: record
    });
  });

  // @desc    Create record
  // @route   POST /api/v1/{modelname}
  // @access  Private (Admin/Manager)
  controllers[`create${modelName}`] = asyncHandler(async (req, res, next) => {
    try {
      const record = await Model.create(req.body);

      res.status(201).json({
        success: true,
        data: record
      });
    } catch (error) {
      if (error.name === 'SequelizeUniqueConstraintError') {
        const field = error.errors[0].path;
        return next(new ErrorResponse(`${modelName} ${field} already exists`, 400));
      }
      if (error.name === 'SequelizeValidationError') {
        const messages = error.errors.map(e => e.message);
        return next(new ErrorResponse(messages.join(', '), 400));
      }
      throw error;
    }
  });

  // @desc    Update record
  // @route   PUT /api/v1/{modelname}/:id
  // @access  Private (Admin/Manager)
  controllers[`update${modelName}`] = asyncHandler(async (req, res, next) => {
    let record = await Model.findByPk(req.params.id);

    if (!record) {
      return next(
        new ErrorResponse(`${modelName} not found with id of ${req.params.id}`, 404)
      );
    }

    try {
      await record.update(req.body);

      res.status(200).json({
        success: true,
        data: record
      });
    } catch (error) {
      if (error.name === 'SequelizeUniqueConstraintError') {
        const field = error.errors[0].path;
        return next(new ErrorResponse(`${modelName} ${field} already exists`, 400));
      }
      if (error.name === 'SequelizeValidationError') {
        const messages = error.errors.map(e => e.message);
        return next(new ErrorResponse(messages.join(', '), 400));
      }
      throw error;
    }
  });

  // @desc    Delete record
  // @route   DELETE /api/v1/{modelname}/:id
  // @access  Private (Admin)
  controllers[`delete${modelName}`] = asyncHandler(async (req, res, next) => {
    const record = await Model.findByPk(req.params.id);

    if (!record) {
      return next(
        new ErrorResponse(`${modelName} not found with id of ${req.params.id}`, 404)
      );
    }

    console.log(`Attempting to delete ${modelName} with ID:`, req.params.id);
    try {
      await record.destroy();
      console.log(`${modelName} deleted successfully`);

      res.status(200).json({
        success: true,
        data: {}
      });
    } catch (err) {
      console.error('Delete error:', err);
      
      // Handle foreign key constraint errors
      if (err.name === 'SequelizeForeignKeyConstraintError') {
        return next(
          new ErrorResponse(`Cannot delete ${modelName.toLowerCase()} as it is being used by other records`, 400)
        );
      }
      
      return next(
        new ErrorResponse(`Error deleting ${modelName.toLowerCase()}: ${err.message}`, 500)
      );
    }
  });

  // @desc    Get active records
  // @route   GET /api/v1/{modelname}/active
  // @access  Public
  controllers[`getActive${modelName}s`] = asyncHandler(async (req, res, next) => {
    const records = await Model.findActive();

    res.status(200).json({
      success: true,
      count: records.length,
      data: records
    });
  });

  // @desc    Bulk create records
  // @route   POST /api/v1/{modelname}/bulk
  // @access  Private (Admin)
  controllers[`bulkCreate${modelName}s`] = asyncHandler(async (req, res, next) => {
    const recordsKey = `${modelName.toLowerCase()}s`;
    const records = req.body[recordsKey];

    if (!Array.isArray(records) || records.length === 0) {
      return next(new ErrorResponse(`Please provide an array of ${modelName.toLowerCase()}s`, 400));
    }

    try {
      const createdRecords = await Model.bulkCreate(records, {
        validate: true,
        ignoreDuplicates: true
      });

      res.status(201).json({
        success: true,
        count: createdRecords.length,
        data: createdRecords
      });
    } catch (error) {
      if (error.name === 'SequelizeValidationError') {
        const messages = error.errors.map(e => e.message);
        return next(new ErrorResponse(messages.join(', '), 400));
      }
      throw error;
    }
  });

  return controllers;
};

module.exports = createLookupController;
