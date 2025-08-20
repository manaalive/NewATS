const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const ApplicationStageHistory = sequelize.define('ApplicationStageHistory', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  applicationId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'application_id'
  },
  fromStageId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'from_stage_id'
  },
  toStageId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'to_stage_id'
  },
  changedById: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'changed_by_id'
  },
  changeReason: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'change_reason'
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  changedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'changed_at'
  }
}, {
  tableName: 'application_stage_history',
  timestamps: false,
  indexes: [
    {
      fields: ['application_id']
    },
    {
      fields: ['from_stage_id']
    },
    {
      fields: ['to_stage_id']
    },
    {
      fields: ['changed_by_id']
    },
    {
      fields: ['changed_at']
    }
  ]
});

// Class methods
ApplicationStageHistory.getHistoryForApplication = async function(applicationId) {
  return await this.findAll({
    where: { applicationId },
    include: [
      {
        model: sequelize.models.WorkflowStage,
        as: 'fromStage',
        attributes: ['id', 'name', 'color', 'order']
      },
      {
        model: sequelize.models.WorkflowStage,
        as: 'toStage',
        attributes: ['id', 'name', 'color', 'order']
      },
      {
        model: sequelize.models.User,
        as: 'changedBy',
        attributes: ['id', 'name', 'email']
      }
    ],
    order: [['changedAt', 'DESC']]
  });
};

ApplicationStageHistory.getStageTransitionStats = async function(fromStageId, toStageId, dateRange = {}) {
  const { Op } = require('sequelize');
  
  let whereClause = {};
  if (fromStageId) whereClause.fromStageId = fromStageId;
  if (toStageId) whereClause.toStageId = toStageId;
  
  if (dateRange.startDate || dateRange.endDate) {
    whereClause.changedAt = {};
    if (dateRange.startDate) whereClause.changedAt[Op.gte] = dateRange.startDate;
    if (dateRange.endDate) whereClause.changedAt[Op.lte] = dateRange.endDate;
  }
  
  return await this.count({
    where: whereClause
  });
};

ApplicationStageHistory.getAverageTimeInStage = async function(stageId, dateRange = {}) {
  const { Op } = require('sequelize');
  
  // Get all entries where someone entered this stage
  const entries = await this.findAll({
    where: {
      toStageId: stageId,
      ...(dateRange.startDate && { changedAt: { [Op.gte]: dateRange.startDate } }),
      ...(dateRange.endDate && { changedAt: { [Op.lte]: dateRange.endDate } })
    },
    attributes: ['applicationId', 'changedAt']
  });
  
  if (entries.length === 0) return 0;
  
  // For each entry, find when they left this stage (if they did)
  const durations = [];
  
  for (const entry of entries) {
    const exit = await this.findOne({
      where: {
        applicationId: entry.applicationId,
        fromStageId: stageId,
        changedAt: { [Op.gt]: entry.changedAt }
      },
      order: [['changedAt', 'ASC']]
    });
    
    if (exit) {
      const duration = new Date(exit.changedAt) - new Date(entry.changedAt);
      durations.push(duration);
    }
  }
  
  if (durations.length === 0) return 0;
  
  const averageDuration = durations.reduce((sum, duration) => sum + duration, 0) / durations.length;
  return Math.round(averageDuration / (1000 * 60 * 60 * 24)); // Return in days
};

module.exports = ApplicationStageHistory;
