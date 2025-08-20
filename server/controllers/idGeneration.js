const asyncHandler = require('../middleware/async');
const SequenceCounter = require('../models/sequelize/SequenceCounter');

// @desc    Generate unique ID for entity
// @route   POST /api/id-generation/generate
// @access  Private
const generateUniqueId = asyncHandler(async (req, res) => {
  const { entityType } = req.body;

  if (!entityType) {
    return res.status(400).json({
      success: false,
      message: 'Entity type is required'
    });
  }

  // Validate entity type
  const validEntityTypes = ['applicant', 'job', 'job-IT', 'job-HC', 'job-MS', 'client', 'lead'];
  if (!validEntityTypes.includes(entityType)) {
    return res.status(400).json({
      success: false,
      message: `Invalid entity type. Must be one of: ${validEntityTypes.join(', ')}`
    });
  }

  try {
    // Generate next sequence ID
    const result = await SequenceCounter.getNextSequence(entityType);

    res.status(200).json({
      success: true,
      data: {
        id: result.id,
        sequence: result.sequence,
        entityType: entityType
      }
    });
  } catch (error) {
    console.error('ID Generation Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate unique ID',
      error: error.message
    });
  }
});

// @desc    Get current sequence info for entity type
// @route   GET /api/id-generation/sequence/:entityType
// @access  Private
const getSequenceInfo = asyncHandler(async (req, res) => {
  const { entityType } = req.params;
  const currentYear = new Date().getFullYear();

  // Validate entity type
  const validEntityTypes = ['applicant', 'job', 'client', 'lead'];
  if (!validEntityTypes.includes(entityType)) {
    return res.status(400).json({
      success: false,
      message: `Invalid entity type. Must be one of: ${validEntityTypes.join(', ')}`
    });
  }

  try {
    const sequenceDoc = await SequenceCounter.findOne({
      where: { entityType: entityType }
    });

    if (!sequenceDoc) {
      return res.status(200).json({
        success: true,
        data: {
          entityType: entityType,
          currentValue: 0,
          nextValue: 1
        }
      });
    }

    res.status(200).json({
      success: true,
      data: {
        entityType: sequenceDoc.entityType,
        currentValue: sequenceDoc.currentValue,
        nextValue: sequenceDoc.currentValue + 1,
        prefix: sequenceDoc.prefix
      }
    });
  } catch (error) {
    console.error('Get Sequence Info Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get sequence information',
      error: error.message
    });
  }
});

// @desc    Reset sequence for new year (Admin only)
// @route   POST /api/id-generation/reset
// @access  Private/Admin
const resetSequenceForNewYear = asyncHandler(async (req, res) => {
  const { entityType, year } = req.body;

  if (!entityType || !year) {
    return res.status(400).json({
      success: false,
      message: 'Entity type and year are required'
    });
  }

  // Validate entity type
  const validEntityTypes = ['applicant', 'job', 'client', 'lead'];
  if (!validEntityTypes.includes(entityType)) {
    return res.status(400).json({
      success: false,
      message: `Invalid entity type. Must be one of: ${validEntityTypes.join(', ')}`
    });
  }

  // Validate year
  const currentYear = new Date().getFullYear();
  if (year < currentYear || year > currentYear + 1) {
    return res.status(400).json({
      success: false,
      message: 'Year must be current year or next year'
    });
  }

  try {
    const result = await SequenceCounter.resetSequence(entityType, 0);

    res.status(200).json({
      success: true,
      data: {
        entityType: result.entityType,
        currentValue: result.currentValue,
        prefix: result.prefix,
        message: `Sequence reset for ${entityType}`
      }
    });
  } catch (error) {
    console.error('Reset Sequence Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reset sequence',
      error: error.message
    });
  }
});

module.exports = {
  generateUniqueId,
  getSequenceInfo,
  resetSequenceForNewYear
};
