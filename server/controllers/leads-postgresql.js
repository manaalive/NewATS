const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const { Lead, Currency, User } = require('../models/sequelize');

// @desc    Get all leads
// @route   GET /api/leads
// @access  Private
exports.getLeads = asyncHandler(async (req, res, next) => {
  let query = {
    order: [['createdAt', 'DESC']]
  };

  // Add filtering if needed
  if (req.query.leadStatus) {
    query.where = { leadStatus: req.query.leadStatus };
  }

  if (req.query.industry) {
    query.where = { ...query.where, industry: req.query.industry };
  }

  if (req.query.assignedToId) {
    query.where = { ...query.where, assignedToId: req.query.assignedToId };
  }

  // Add search functionality
  if (req.query.search) {
    const { Op } = require('sequelize');
    query.where = {
      ...query.where,
      [Op.or]: [
        { name: { [Op.iLike]: `%${req.query.search}%` } },
        { email: { [Op.iLike]: `%${req.query.search}%` } },
        { contactPerson: { [Op.iLike]: `%${req.query.search}%` } },
        { endClient: { [Op.iLike]: `%${req.query.search}%` } }
      ]
    };
  }

  const leads = await Lead.findAll(query);

  res.status(200).json({
    success: true,
    count: leads.length,
    data: leads
  });
});

// @desc    Get single lead
// @route   GET /api/leads/:id
// @access  Private
exports.getLead = asyncHandler(async (req, res, next) => {
  const lead = await Lead.findByPk(req.params.id);

  if (!lead) {
    return next(
      new ErrorResponse(`Lead not found with id of ${req.params.id}`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: lead
  });
});

// @desc    Create new lead
// @route   POST /api/leads
// @access  Private
exports.createLead = asyncHandler(async (req, res, next) => {
  // Validate required fields
  if (!req.body.name) {
    return next(new ErrorResponse('Lead name is required', 400));
  }

  // Validate email format if provided
  if (req.body.email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(req.body.email)) {
      return next(new ErrorResponse('Please provide a valid email address', 400));
    }
  }

  // Validate website URL if provided
  if (req.body.website) {
    try {
      new URL(req.body.website);
    } catch (error) {
      return next(new ErrorResponse('Please provide a valid website URL', 400));
    }
  }

  // Validate foreign key references
  if (req.body.defaultCurrencyId) {
    const currency = await Currency.findByPk(req.body.defaultCurrencyId);
    if (!currency) {
      return next(new ErrorResponse('Invalid currency selected', 400));
    }
  }

  if (req.body.assignedToId) {
    const user = await User.findByPk(req.body.assignedToId);
    if (!user) {
      return next(new ErrorResponse('Invalid user selected for assignment', 400));
    }
  }

  const lead = await Lead.create(req.body);

  res.status(201).json({
    success: true,
    data: lead
  });
});

// @desc    Update lead
// @route   PUT /api/leads/:id
// @access  Private
exports.updateLead = asyncHandler(async (req, res, next) => {
  let lead = await Lead.findByPk(req.params.id);

  if (!lead) {
    return next(
      new ErrorResponse(`Lead not found with id of ${req.params.id}`, 404)
    );
  }

  // Validate email format if provided
  if (req.body.email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(req.body.email)) {
      return next(new ErrorResponse('Please provide a valid email address', 400));
    }
  }

  // Validate website URL if provided
  if (req.body.website) {
    try {
      new URL(req.body.website);
    } catch (error) {
      return next(new ErrorResponse('Please provide a valid website URL', 400));
    }
  }

  // Validate foreign key references
  if (req.body.defaultCurrencyId) {
    const currency = await Currency.findByPk(req.body.defaultCurrencyId);
    if (!currency) {
      return next(new ErrorResponse('Invalid currency selected', 400));
    }
  }

  if (req.body.assignedToId) {
    const user = await User.findByPk(req.body.assignedToId);
    if (!user) {
      return next(new ErrorResponse('Invalid user selected for assignment', 400));
    }
  }

  await lead.update(req.body);

  res.status(200).json({
    success: true,
    data: lead
  });
});

// @desc    Delete lead
// @route   DELETE /api/leads/:id
// @access  Private
exports.deleteLead = asyncHandler(async (req, res, next) => {
  const lead = await Lead.findByPk(req.params.id);

  if (!lead) {
    return next(
      new ErrorResponse(`Lead not found with id of ${req.params.id}`, 404)
    );
  }

  await lead.destroy();

  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Get lead statistics
// @route   GET /api/leads/stats
// @access  Private
exports.getLeadStats = asyncHandler(async (req, res, next) => {
  const { Op } = require('sequelize');
  
  const stats = await Lead.findAll({
    attributes: [
      'leadStatus',
      [Lead.sequelize.fn('COUNT', Lead.sequelize.col('id')), 'count']
    ],
    group: ['leadStatus']
  });

  const industryStats = await Lead.findAll({
    attributes: [
      'industry',
      [Lead.sequelize.fn('COUNT', Lead.sequelize.col('id')), 'count']
    ],
    group: ['industry'],
    where: {
      industry: { [Op.not]: null }
    }
  });

  const totalLeads = await Lead.count();
  const newLeadsThisMonth = await Lead.count({
    where: {
      createdAt: {
        [Op.gte]: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      }
    }
  });

  res.status(200).json({
    success: true,
    data: {
      statusStats: stats,
      industryStats: industryStats,
      totalLeads,
      newLeadsThisMonth
    }
  });
});
