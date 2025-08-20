const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const WorkflowStage = sequelize.define('WorkflowStage', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Stage name is required'
      }
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  order: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'stage_order',
    validate: {
      min: {
        args: [1],
        msg: 'Order must be at least 1'
      }
    }
  },
  isInitial: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_initial'
  },
  isFinal: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_final'
  },
  isDefault: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_default'
  },
  color: {
    type: DataTypes.STRING,
    defaultValue: '#007bff',
    validate: {
      is: {
        args: /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/,
        msg: 'Please provide a valid hex color'
      }
    }
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'created_at'
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'updated_at'
  }
}, {
  tableName: 'workflow_stages',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      fields: ['order']
    },
    {
      fields: ['is_active', 'order']
    },
    {
      fields: ['is_default']
    }
  ],
  hooks: {
    beforeSave: async (workflowStage, options) => {
      // Ensure only one default stage
      if (workflowStage.isDefault && workflowStage.changed('isDefault')) {
        await WorkflowStage.update(
          { isDefault: false },
          { 
            where: { 
              id: { [sequelize.Sequelize.Op.ne]: workflowStage.id } 
            },
            transaction: options.transaction
          }
        );
      }
    }
  }
});

// Class methods
WorkflowStage.getDefaultStage = async function() {
  return await this.findOne({
    where: { isDefault: true, isActive: true }
  });
};

WorkflowStage.getOrderedStages = async function() {
  return await this.findAll({
    where: { isActive: true },
    order: [['order', 'ASC']]
  });
};

WorkflowStage.findActive = async function() {
  return await this.findAll({
    where: { isActive: true },
    order: [['order', 'ASC']]
  });
};

WorkflowStage.getStageWithTransitions = async function(stageId) {
  return await this.findByPk(stageId, {
    include: [
      {
        model: sequelize.models.WorkflowStageTransition,
        as: 'allowedTransitions',
        include: [
          {
            model: WorkflowStage,
            as: 'targetStage',
            attributes: ['id', 'name', 'color', 'order']
          }
        ]
      }
    ]
  });
};

WorkflowStage.getStageAnalytics = async function(stageId) {
  const stage = await this.findByPk(stageId);
  if (!stage) return null;

  // Get applications count in this stage
  const applicationsCount = await sequelize.models.ApplicantApplication.count({
    where: { currentStage: stageId, status: 'active' }
  });

  return {
    ...stage.toJSON(),
    applicationsCount
  };
};

// Instance methods
WorkflowStage.prototype.canTransitionTo = async function(targetStageId) {
  const transitions = await sequelize.models.WorkflowStageTransition.findAll({
    where: { fromStageId: this.id, toStageId: targetStageId }
  });
  
  if (transitions.length === 0) {
    // If no specific transitions defined, check if there are any restrictions
    const hasAnyTransitions = await sequelize.models.WorkflowStageTransition.count({
      where: { fromStageId: this.id }
    });
    
    // If no transitions defined at all, allow all transitions
    return hasAnyTransitions === 0;
  }
  
  return transitions.length > 0;
};

WorkflowStage.prototype.getApplicationsCount = async function() {
  return await sequelize.models.ApplicantApplication.count({
    where: { currentStage: this.id, status: 'active' }
  });
};

WorkflowStage.prototype.getAverageTimeInStage = async function() {
  const { Op } = require('sequelize');
  
  const stageHistories = await sequelize.models.ApplicationStageHistory.findAll({
    where: { 
      stageId: this.id,
      exitedAt: { [Op.not]: null }
    },
    attributes: ['enteredAt', 'exitedAt']
  });

  if (stageHistories.length === 0) return 0;

  const totalTime = stageHistories.reduce((sum, history) => {
    const timeInStage = new Date(history.exitedAt) - new Date(history.enteredAt);
    return sum + timeInStage;
  }, 0);

  return Math.round(totalTime / stageHistories.length / (1000 * 60 * 60 * 24)); // Return in days
};

module.exports = WorkflowStage;
