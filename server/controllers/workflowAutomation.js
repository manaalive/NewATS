const WorkflowAutomation = require('../middleware/workflowAutomation');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Manually trigger workflow progression simulation
// @route   POST /api/workflow/simulate-progression
// @access  Private/Admin
exports.simulateProgression = async (req, res, next) => {
  try {
    await WorkflowAutomation.simulateWorkflowProgression();
    
    res.status(200).json({
      success: true,
      message: 'Workflow progression simulation completed'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Auto-advance stale applications
// @route   POST /api/workflow/auto-advance
// @access  Private/Admin
exports.autoAdvanceStale = async (req, res, next) => {
  try {
    await WorkflowAutomation.autoAdvanceStaleApplications();
    
    res.status(200).json({
      success: true,
      message: 'Auto-advance process completed'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Initialize new applications with workflow stages
// @route   POST /api/workflow/initialize
// @access  Private/Admin
exports.initializeApplications = async (req, res, next) => {
  try {
    await WorkflowAutomation.initializeNewApplications();
    
    res.status(200).json({
      success: true,
      message: 'Application initialization completed'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Move specific application to a workflow stage
// @route   PUT /api/workflow/move-application/:id
// @access  Private/Admin/HiringManager
exports.moveApplicationToStage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { stageId, notes } = req.body;
    
    if (!stageId) {
      return next(new ErrorResponse('Stage ID is required', 400));
    }
    
    const application = await WorkflowAutomation.moveToStage(
      id, 
      stageId, 
      req.user.id, 
      notes || ''
    );
    
    res.status(200).json({
      success: true,
      data: application,
      message: 'Application moved to new stage successfully'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get workflow automation status
// @route   GET /api/workflow/status
// @access  Private/Admin
exports.getAutomationStatus = async (req, res, next) => {
  try {
    const { ApplicantApplication, WorkflowStage } = require('../models/sequelize');
    const { Op } = require('sequelize');
    const sequelize = require('../config/database');
    
    // Get current distribution using raw SQL for aggregation
    const distributionQuery = `
      SELECT 
        ws.id as stage_id,
        ws.name as stage_name,
        ws."order" as stage_order,
        COUNT(aa.id) as count
      FROM workflow_stages ws
      LEFT JOIN applicant_applications aa ON aa.current_stage = ws.id 
        AND aa.status = 'active'
      WHERE ws.is_active = true
      GROUP BY ws.id, ws.name, ws."order"
      ORDER BY ws."order"
    `;
    
    const [distributionResults] = await sequelize.query(distributionQuery);
    
    // Get stages with auto-advance settings
    const autoAdvanceStages = await WorkflowStage.findAll({
      where: {
        autoAdvanceAfterDays: { [Op.ne]: null },
        isActive: true
      },
      attributes: ['name', 'autoAdvanceAfterDays']
    });
    
    const totalActiveApplications = distributionResults.reduce((sum, item) => sum + parseInt(item.count), 0);
    
    res.status(200).json({
      success: true,
      data: {
        currentDistribution: distributionResults.map(item => ({
          stage: item.stage_name,
          count: parseInt(item.count),
          order: item.stage_order
        })),
        autoAdvanceStages: autoAdvanceStages,
        totalActiveApplications
      }
    });
  } catch (err) {
    next(err);
  }
};
