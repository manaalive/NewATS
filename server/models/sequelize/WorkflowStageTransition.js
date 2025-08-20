const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const WorkflowStageTransition = sequelize.define('WorkflowStageTransition', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  fromStageId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'from_stage_id',
    references: {
      model: 'workflow_stages',
      key: 'id'
    }
  },
  toStageId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'to_stage_id',
    references: {
      model: 'workflow_stages',
      key: 'id'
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
  }
}, {
  tableName: 'workflow_stage_transitions',
  timestamps: false,
  indexes: [
    {
      unique: true,
      fields: ['from_stage_id', 'to_stage_id']
    },
    {
      fields: ['from_stage_id']
    },
    {
      fields: ['to_stage_id']
    }
  ]
});

// Class methods
WorkflowStageTransition.findByFromStage = async function(fromStageId) {
  return await this.findAll({
    where: { fromStageId, isActive: true },
    include: [
      {
        model: sequelize.models.WorkflowStage,
        as: 'toStage',
        attributes: ['id', 'name', 'color', 'order']
      }
    ]
  });
};

WorkflowStageTransition.findByToStage = async function(toStageId) {
  return await this.findAll({
    where: { toStageId, isActive: true },
    include: [
      {
        model: sequelize.models.WorkflowStage,
        as: 'fromStage',
        attributes: ['id', 'name', 'color', 'order']
      }
    ]
  });
};

WorkflowStageTransition.addTransition = async function(fromStageId, toStageId) {
  const [transition, created] = await this.findOrCreate({
    where: { fromStageId, toStageId },
    defaults: { fromStageId, toStageId, isActive: true }
  });
  
  if (!created && !transition.isActive) {
    await transition.update({ isActive: true });
  }
  
  return { transition, created };
};

WorkflowStageTransition.removeTransition = async function(fromStageId, toStageId) {
  return await this.update(
    { isActive: false },
    { where: { fromStageId, toStageId } }
  );
};

WorkflowStageTransition.setStageTransitions = async function(fromStageId, toStageIds) {
  // Deactivate all existing transitions from this stage
  await this.update(
    { isActive: false },
    { where: { fromStageId } }
  );
  
  // Add/reactivate specified transitions
  if (toStageIds && toStageIds.length > 0) {
    const promises = toStageIds.map(toStageId => 
      this.addTransition(fromStageId, toStageId)
    );
    return await Promise.all(promises);
  }
  
  return [];
};

WorkflowStageTransition.isTransitionAllowed = async function(fromStageId, toStageId) {
  const transition = await this.findOne({
    where: { fromStageId, toStageId, isActive: true }
  });
  
  if (transition) return true;
  
  // If no specific transitions defined for this stage, allow all
  const hasAnyTransitions = await this.count({
    where: { fromStageId, isActive: true }
  });
  
  return hasAnyTransitions === 0;
};

WorkflowStageTransition.getTransitionMatrix = async function() {
  const transitions = await this.findAll({
    where: { isActive: true },
    include: [
      {
        model: sequelize.models.WorkflowStage,
        as: 'fromStage',
        attributes: ['id', 'name', 'order']
      },
      {
        model: sequelize.models.WorkflowStage,
        as: 'toStage',
        attributes: ['id', 'name', 'order']
      }
    ]
  });
  
  return transitions.reduce((matrix, transition) => {
    const fromId = transition.fromStageId;
    if (!matrix[fromId]) {
      matrix[fromId] = [];
    }
    matrix[fromId].push(transition.toStageId);
    return matrix;
  }, {});
};

module.exports = WorkflowStageTransition;
