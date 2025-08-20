const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const ApplicantApplication = sequelize.define('ApplicantApplication', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  applicantId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'applicant_id'
  },
  jobId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'job_id'
  },
  currentStageId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'current_stage_id'
  },
  status: {
    type: DataTypes.ENUM('active', 'withdrawn', 'rejected', 'hired'),
    defaultValue: 'active'
  },
  appliedDate: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'applied_date'
  },
  lastStageChange: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'last_stage_change'
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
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
  tableName: 'applicant_applications',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      unique: true,
      fields: ['applicant_id', 'job_id']
    },
    {
      fields: ['applicant_id']
    },
    {
      fields: ['job_id']
    },
    {
      fields: ['current_stage_id']
    },
    {
      fields: ['status']
    }
  ]
});

// Instance methods
ApplicantApplication.prototype.changeStage = async function(newStageId, changedById, reason, notes) {
  const transaction = await sequelize.transaction();
  
  try {
    const oldStageId = this.currentStageId;
    
    // Update the application's current stage
    await this.update({
      currentStageId: newStageId,
      lastStageChange: new Date(),
      notes: notes || this.notes
    }, { transaction });
    
    // Create stage history record
    await sequelize.models.ApplicationStageHistory.create({
      applicationId: this.id,
      fromStageId: oldStageId,
      toStageId: newStageId,
      changedById: changedById,
      changeReason: reason,
      notes: notes
    }, { transaction });
    
    await transaction.commit();
    return this;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

ApplicantApplication.prototype.getStageHistory = async function() {
  return await sequelize.models.ApplicationStageHistory.findAll({
    where: { applicationId: this.id },
    include: [
      {
        model: sequelize.models.WorkflowStage,
        as: 'fromStage',
        attributes: ['id', 'name', 'color']
      },
      {
        model: sequelize.models.WorkflowStage,
        as: 'toStage',
        attributes: ['id', 'name', 'color']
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

// Class methods
ApplicantApplication.findWithWorkflowData = async function(options = {}) {
  return await this.findAll({
    ...options,
    include: [
      {
        model: sequelize.models.Applicant,
        as: 'applicant',
        attributes: ['id', 'name', 'email', 'phone', 'status']
      },
      {
        model: sequelize.models.Job,
        as: 'job',
        attributes: ['id', 'title', 'description']
      },
      {
        model: sequelize.models.WorkflowStage,
        as: 'currentStage',
        attributes: ['id', 'name', 'color', 'order']
      }
    ]
  });
};

ApplicantApplication.getApplicationsByStage = async function(stageId) {
  return await this.findAll({
    where: { 
      currentStageId: stageId,
      status: 'active'
    },
    include: [
      {
        model: sequelize.models.Applicant,
        as: 'applicant',
        attributes: ['id', 'name', 'email', 'phone']
      },
      {
        model: sequelize.models.Job,
        as: 'job',
        attributes: ['id', 'title']
      }
    ]
  });
};

ApplicantApplication.getApplicationsByJob = async function(jobId) {
  return await this.findAll({
    where: { jobId: jobId },
    include: [
      {
        model: sequelize.models.Applicant,
        as: 'applicant',
        attributes: ['id', 'name', 'email', 'phone', 'status']
      },
      {
        model: sequelize.models.WorkflowStage,
        as: 'currentStage',
        attributes: ['id', 'name', 'color', 'order']
      }
    ],
    order: [['appliedDate', 'DESC']]
  });
};

module.exports = ApplicantApplication;
