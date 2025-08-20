const { WorkflowStage, ApplicantApplication, ApplicationStageHistory, Applicant, Job, User } = require('../models/sequelize/index');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const { Op } = require('sequelize');

// @desc    Get all workflow stages
// @route   GET /api/workflow/stages
// @access  Private
exports.getStages = asyncHandler(async (req, res, next) => {
  try {
    const stages = await WorkflowStage.findAll({
      where: { isActive: true },
      order: [['order', 'ASC']],
      attributes: [
        'id',
        'name', 
        'description',
        'order',
        'isInitial',
        'isFinal',
        'isDefault',
        'color',
        'isActive',
        'createdAt',
        'updatedAt'
      ]
    });

    // Add application counts for each stage
    const stagesWithCounts = await Promise.all(
      stages.map(async (stage) => {
        const applicationsCount = await ApplicantApplication.count({
          where: { 
            currentStageId: stage.id,
            status: 'active'
          }
        });
        
        return {
          ...stage.toJSON(),
          applicationsCount
        };
      })
    );

    res.status(200).json({
      success: true,
      count: stagesWithCounts.length,
      data: stagesWithCounts
    });
  } catch (err) {
    console.error('Error fetching workflow stages:', err);
    next(new ErrorResponse('Error fetching workflow stages', 500));
  }
});

// @desc    Create new workflow stage
// @route   POST /api/workflow/stages
// @access  Private (admin)
exports.createStage = asyncHandler(async (req, res, next) => {
  try {
    const { name, description, order, color, icon, autoAdvanceAfterDays, isDefault } = req.body;

    // Validate required fields
    if (!name || !order) {
      return next(new ErrorResponse('Name and order are required', 400));
    }

    // Check if order already exists
    const existingStage = await WorkflowStage.findOne({ 
      where: { 
        order, 
        isActive: true 
      } 
    });
    
    if (existingStage) {
      return next(new ErrorResponse('A stage with this order already exists', 400));
    }

    const stageData = {
      name,
      description,
      order,
      color: color || '#007bff',
      icon,
      autoAdvanceAfterDays,
      isDefault: isDefault || false,
      isActive: true
    };

    const stage = await WorkflowStage.create(stageData);

    res.status(201).json({
      success: true,
      data: stage
    });
  } catch (err) {
    console.error('Error creating workflow stage:', err);
    next(new ErrorResponse('Error creating workflow stage', 500));
  }
});

// @desc    Update workflow stage
// @route   PUT /api/workflow/stages/:id
// @access  Private (admin)
exports.updateStage = asyncHandler(async (req, res, next) => {
  try {
    const { name, description, order, color, icon, autoAdvanceAfterDays, isDefault, isActive } = req.body;

    let stage = await WorkflowStage.findByPk(req.params.id);

    if (!stage) {
      return next(new ErrorResponse(`Workflow stage not found with id of ${req.params.id}`, 404));
    }

    // Check if new order conflicts with existing stages
    if (order && order !== stage.order) {
      const existingStage = await WorkflowStage.findOne({ 
        where: { 
          order, 
          isActive: true, 
          id: { [Op.ne]: req.params.id }
        } 
      });
      if (existingStage) {
        return next(new ErrorResponse('A stage with this order already exists', 400));
      }
    }

    // Update fields
    const updateData = {};
    if (name) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (order) updateData.order = order;
    if (color) updateData.color = color;
    if (icon !== undefined) updateData.icon = icon;
    if (autoAdvanceAfterDays !== undefined) updateData.autoAdvanceAfterDays = autoAdvanceAfterDays;
    if (isDefault !== undefined) updateData.isDefault = isDefault;
    if (isActive !== undefined) updateData.isActive = isActive;

    await stage.update(updateData);

    res.status(200).json({
      success: true,
      data: stage
    });
  } catch (err) {
    console.error('Error updating workflow stage:', err);
    next(new ErrorResponse('Error updating workflow stage', 500));
  }
});

// @desc    Delete workflow stage
// @route   DELETE /api/workflow/stages/:id
// @access  Private (admin)
exports.deleteStage = asyncHandler(async (req, res, next) => {
  try {
    const stage = await WorkflowStage.findByPk(req.params.id);

    if (!stage) {
      return next(new ErrorResponse(`Workflow stage not found with id of ${req.params.id}`, 404));
    }

    // Check if stage is being used by any applications
    const applicationsCount = await ApplicantApplication.count({ 
      where: { currentStageId: req.params.id } 
    });
    
    if (applicationsCount > 0) {
      return next(new ErrorResponse(`Cannot delete stage. ${applicationsCount} applications are currently in this stage`, 400));
    }

    // Check if this is the default stage
    if (stage.isDefault) {
      return next(new ErrorResponse('Cannot delete the default stage. Please set another stage as default first.', 400));
    }

    // Soft delete by setting isActive to false
    await stage.update({ isActive: false });

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    console.error('Error deleting workflow stage:', err);
    next(new ErrorResponse('Error deleting workflow stage', 500));
  }
});

// @desc    Get workflow analytics
// @route   GET /api/workflow/analytics
// @access  Private
exports.getWorkflowAnalytics = asyncHandler(async (req, res, next) => {
  try {
    const { startDate, endDate, jobId } = req.query;

    // Build date filter
    let dateFilter = {};
    if (startDate || endDate) {
      dateFilter.appliedDate = {};
      if (startDate) dateFilter.appliedDate[Op.gte] = new Date(startDate);
      if (endDate) dateFilter.appliedDate[Op.lte] = new Date(endDate);
    }

    // Build job filter
    let jobFilter = {};
    if (jobId) {
      jobFilter.jobId = jobId;
    }

    // Combine filters
    const filter = { ...dateFilter, ...jobFilter };

    // Get all stages for reference
    const stages = await WorkflowStage.findAll({ 
      where: { isActive: true },
      order: [['order', 'ASC']]
    });

    // Get applications by stage
    const applicationsByStage = await ApplicantApplication.findAll({
      where: filter,
      include: [
        {
          model: WorkflowStage,
          as: 'currentStage',
          attributes: ['id', 'name', 'color', 'order']
        }
      ],
      attributes: ['currentStageId', 'appliedDate']
    });

    // Group by stage
    const stageGroups = applicationsByStage.reduce((acc, app) => {
      const stageId = app.currentStageId;
      if (!acc[stageId]) {
        acc[stageId] = {
          stage: app.currentStage,
          count: 0,
          applications: []
        };
      }
      acc[stageId].count++;
      acc[stageId].applications.push(app);
      return acc;
    }, {});

    const applicationsByStageFormatted = Object.values(stageGroups).sort((a, b) => 
      (a.stage?.order || 0) - (b.stage?.order || 0)
    );

    // Get total applications
    const totalApplications = await ApplicantApplication.count(filter);

    // Get applications by status
    const applicationsByStatus = await ApplicantApplication.findAll({
      where: filter,
      attributes: [
        'status',
        [ApplicantApplication.sequelize.fn('COUNT', ApplicantApplication.sequelize.col('id')), 'count']
      ],
      group: ['status']
    });

    const statusCounts = applicationsByStatus.reduce((acc, item) => {
      acc[item.status] = parseInt(item.dataValues.count);
      return acc;
    }, {});

    // Calculate average time in stages (simplified version)
    const avgTimeInStages = await Promise.all(
      stages.map(async (stage) => {
        const avgTime = await ApplicationStageHistory.getAverageTimeInStage(stage.id, {
          startDate,
          endDate
        });
        
        return {
          stage: stage.name,
          avgTimeInDays: avgTime
        };
      })
    );

    // Get bottlenecks (stages with longest average time)
    const bottlenecks = avgTimeInStages
      .sort((a, b) => b.avgTimeInDays - a.avgTimeInDays)
      .slice(0, 3);

    res.status(200).json({
      success: true,
      data: {
        totalApplications,
        stages: stages.map(s => ({
          id: s.id,
          name: s.name,
          color: s.color,
          order: s.order
        })),
        applicationsByStage: applicationsByStageFormatted,
        avgTimeInStages,
        applicationsByStatus: statusCounts,
        bottlenecks
      }
    });
  } catch (err) {
    console.error('Error fetching workflow analytics:', err);
    next(new ErrorResponse('Error fetching workflow analytics', 500));
  }
});

// @desc    Get job pipeline view
// @route   GET /api/workflow/pipeline/:jobId
// @access  Private
exports.getJobPipeline = asyncHandler(async (req, res, next) => {
  try {
    const { jobId } = req.params;

    // Get all stages
    const stages = await WorkflowStage.findAll({ 
      where: { isActive: true },
      order: [['order', 'ASC']]
    });

    // Get applications for this job grouped by stage
    const pipeline = await Promise.all(
      stages.map(async (stage) => {
        const applications = await ApplicantApplication.findAll({
          where: {
            jobId: jobId,
            currentStageId: stage.id,
            status: 'active'
          },
          include: [
            {
              model: Applicant,
              as: 'applicant',
              attributes: ['id', 'name', 'email', 'phone']
            },
            {
              model: WorkflowStage,
              as: 'currentStage',
              attributes: ['id', 'name', 'color']
            }
          ],
          order: [['appliedDate', 'DESC']]
        });

        return {
          stage: {
            id: stage.id,
            name: stage.name,
            color: stage.color,
            order: stage.order
          },
          applications,
          count: applications.length
        };
      })
    );

    // Get pipeline metrics
    const totalApplications = await ApplicantApplication.count({
      where: {
        jobId: jobId,
        status: 'active'
      }
    });

    const hiredCount = await ApplicantApplication.count({
      where: {
        jobId: jobId,
        status: 'hired'
      }
    });

    const rejectedCount = await ApplicantApplication.count({
      where: {
        jobId: jobId,
        status: 'rejected'
      }
    });

    res.status(200).json({
      success: true,
      data: {
        pipeline,
        metrics: {
          totalActive: totalApplications,
          hired: hiredCount,
          rejected: rejectedCount,
          total: totalApplications + hiredCount + rejectedCount
        }
      }
    });
  } catch (err) {
    console.error('Error fetching job pipeline:', err);
    next(new ErrorResponse('Error fetching job pipeline', 500));
  }
});

// @desc    Get workflow stage statistics
// @route   GET /api/workflow/stages/:id/stats
// @access  Private
exports.getStageStats = asyncHandler(async (req, res, next) => {
  try {
    const { id } = req.params;

    const stage = await WorkflowStage.findByPk(id);
    if (!stage) {
      return next(new ErrorResponse(`Workflow stage not found with id of ${id}`, 404));
    }

    // Get current applications in this stage
    const currentApplications = await ApplicantApplication.count({
      where: {
        currentStageId: id,
        status: 'active'
      }
    });

    // Get total applications that have been in this stage
    const totalApplications = await ApplicationStageHistory.count({
      where: { toStageId: id }
    });

    // Get average time in this stage
    const avgTimeInDays = await ApplicationStageHistory.getAverageTimeInStage(id);

    // Get applications stuck in this stage (longer than auto-advance time)
    let stuckApplications = 0;
    if (stage.autoAdvanceAfterDays) {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - stage.autoAdvanceAfterDays);
      
      stuckApplications = await ApplicantApplication.count({
        where: {
          currentStageId: id,
          status: 'active',
          lastStageChange: { [Op.lt]: cutoffDate }
        }
      });
    }

    res.status(200).json({
      success: true,
      data: {
        stage: stage.name,
        currentApplications,
        totalApplications,
        avgTimeInDays,
        stuckApplications,
        autoAdvanceAfterDays: stage.autoAdvanceAfterDays
      }
    });
  } catch (err) {
    console.error('Error fetching stage stats:', err);
    next(new ErrorResponse('Error fetching stage stats', 500));
  }
});
