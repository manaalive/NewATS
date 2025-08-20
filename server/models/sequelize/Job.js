const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const Job = sequelize.define('Job', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  jobId: {
    type: DataTypes.STRING(50),
    allowNull: true,
    unique: true,
    field: 'job_id'
  },
  title: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Please add a job title'
      },
      len: {
        args: [1, 100],
        msg: 'Title cannot be more than 100 characters'
      }
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Please add a description'
      }
    }
  },
  typeOfEmployment: {
    type: DataTypes.STRING(50),
    allowNull: true,
    field: 'type_of_employment'
  },
  experienceLevel: {
    type: DataTypes.STRING(50),
    allowNull: true,
    field: 'experience_level'
  },
  visibility: {
    type: DataTypes.ENUM('Public', 'Private'),
    defaultValue: 'Public'
  },
  category: {
    type: DataTypes.ENUM('IT', 'Health Care', 'Miscellaneous'),
    allowNull: true
  },
  remoteWork: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'remote_work'
  },
  deadline: {
    type: DataTypes.DATE,
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Please add an application deadline'
      },
      isDate: {
        msg: 'Please provide a valid deadline date'
      }
    }
  },
  // Salary fields (flattened from nested object)
  salaryMin: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    field: 'salary_min'
  },
  salaryMax: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    field: 'salary_max'
  },
  hourlyRate: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    field: 'hourly_rate'
  },
  // Foreign keys - NOW MATCHING EXACT DATABASE SCHEMA
  jobTypeId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'job_type_id'
  },
  statusId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'status_id'
  },
  locationId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'location_id'
  },
  currencyId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'currency_id'
  },
  payRateTypeId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'pay_rate_type_id'
  },
  hiringManagerId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'hiring_manager_id'
  },
  clientId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'client_id'
  },
  endClientId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'end_client_id'
  },
  priorityId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'priority_id'
  },
  workStatusId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'work_status_id'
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
  tableName: 'jobs',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  hooks: {
    beforeCreate: async (job, options) => {
      // Generate jobId if category is present
      if (job.category && !job.jobId) {
        try {
          const SequenceCounter = require('./SequenceCounter');
          
          const categoryEntityMap = {
            'IT': 'job-IT',
            'Health Care': 'job-HC',
            'Miscellaneous': 'job-MS'
          };

          const entityType = categoryEntityMap[job.category];
          
          if (entityType) {
            const result = await SequenceCounter.getNextSequence(entityType);
            job.jobId = result.id;
          }
        } catch (error) {
          console.error('Error generating jobId:', error);
          // Continue without jobId if generation fails
        }
      }
    }
  }
});

// Class methods
Job.findActive = async function() {
  return await this.findAll({
    include: [
      {
        model: sequelize.models.JobType,
        as: 'jobTypeInfo',
        attributes: ['id', 'name']
      },
      {
        model: sequelize.models.JobStatus,
        as: 'statusInfo',
        attributes: ['id', 'name', 'color']
      },
      {
        model: sequelize.models.JobLocation,
        as: 'locationInfo',
        attributes: ['id', 'name', 'city', 'state', 'isRemote']
      },
      {
        model: sequelize.models.Client,
        as: 'clientInfo',
        attributes: ['id', 'name', 'industry']
      },
      {
        model: sequelize.models.User,
        as: 'hiringManagerInfo',
        attributes: ['id', 'name', 'email']
      }
    ],
    order: [['createdAt', 'DESC']]
  });
};

Job.findByClient = async function(clientId) {
  return await this.findAll({
    where: { client: clientId },
    include: [
      {
        model: sequelize.models.JobType,
        as: 'jobTypeInfo',
        attributes: ['id', 'name']
      },
      {
        model: sequelize.models.JobStatus,
        as: 'statusInfo',
        attributes: ['id', 'name', 'color']
      }
    ],
    order: [['createdAt', 'DESC']]
  });
};

Job.findByHiringManager = async function(userId) {
  return await this.findAll({
    where: { hiringManager: userId },
    include: [
      {
        model: sequelize.models.JobType,
        as: 'jobTypeInfo',
        attributes: ['id', 'name']
      },
      {
        model: sequelize.models.JobStatus,
        as: 'statusInfo',
        attributes: ['id', 'name', 'color']
      },
      {
        model: sequelize.models.Client,
        as: 'clientInfo',
        attributes: ['id', 'name']
      }
    ],
    order: [['createdAt', 'DESC']]
  });
};

Job.findWithFullDetails = async function(jobId) {
  return await this.findByPk(jobId, {
    include: [
      {
        model: sequelize.models.JobType,
        as: 'jobTypeInfo',
        attributes: ['id', 'name', 'description']
      },
      {
        model: sequelize.models.JobStatus,
        as: 'statusInfo',
        attributes: ['id', 'name', 'color', 'description']
      },
      {
        model: sequelize.models.JobLocation,
        as: 'locationInfo',
        attributes: ['id', 'name', 'city', 'state', 'country', 'isRemote']
      },
      {
        model: sequelize.models.Currency,
        as: 'currencyInfo',
        attributes: ['id', 'code', 'name', 'symbol']
      },
      {
        model: sequelize.models.PayRateType,
        as: 'payRateTypeInfo',
        attributes: ['id', 'name', 'description']
      },
      {
        model: sequelize.models.Client,
        as: 'clientInfo',
        attributes: ['id', 'name', 'industry', 'clientType']
      },
      {
        model: sequelize.models.Client,
        as: 'endClientInfo',
        attributes: ['id', 'name', 'industry']
      },
      {
        model: sequelize.models.User,
        as: 'hiringManagerInfo',
        attributes: ['id', 'name', 'email', 'role']
      },
      {
        model: sequelize.models.Priority,
        as: 'priorityInfo',
        attributes: ['id', 'name', 'level', 'color']
      },
      {
        model: sequelize.models.WorkStatus,
        as: 'workStatusInfo',
        attributes: ['id', 'name', 'description']
      },
      {
        model: sequelize.models.JobSkill,
        as: 'skills',
        attributes: ['skill']
      }
    ]
  });
};

// Instance methods
Job.prototype.toJSON = function() {
  const values = Object.assign({}, this.get());
  
  // Format salary object for compatibility
  values.salary = {
    min: values.salaryMin,
    max: values.salaryMax,
    currency: values.currencyInfo || values.currency,
    payRateType: values.payRateTypeInfo || values.payRateType,
    hourlyRate: values.hourlyRate
  };
  
  // Clean up flattened fields
  delete values.salaryMin;
  delete values.salaryMax;
  delete values.currencyInfo;
  delete values.payRateTypeInfo;
  
  // Format skills array for compatibility
  if (values.skills) {
    values.requiredSkills = values.skills.map(s => s.skill);
    delete values.skills;
  }
  
  // Map relationship fields for compatibility
  if (values.jobTypeInfo) {
    values.jobType = values.jobTypeInfo;
    delete values.jobTypeInfo;
  }
  
  if (values.statusInfo) {
    values.status = values.statusInfo;
    delete values.statusInfo;
  }
  
  if (values.locationInfo) {
    values.location = values.locationInfo;
    delete values.locationInfo;
  }
  
  if (values.clientInfo) {
    values.client = values.clientInfo;
    delete values.clientInfo;
  }
  
  if (values.endClientInfo) {
    values.endClient = values.endClientInfo;
    delete values.endClientInfo;
  }
  
  if (values.hiringManagerInfo) {
    values.hiringManager = values.hiringManagerInfo;
    delete values.hiringManagerInfo;
  }
  
  if (values.priorityInfo) {
    values.priority = values.priorityInfo;
    delete values.priorityInfo;
  }
  
  if (values.workStatusInfo) {
    values.workStatus = values.workStatusInfo;
    delete values.workStatusInfo;
  }
  
  return values;
};

module.exports = Job;
