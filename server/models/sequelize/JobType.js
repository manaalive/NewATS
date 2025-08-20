const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const JobType = sequelize.define('JobType', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: {
        msg: 'Please add a job type name'
      },
      len: {
        args: [1, 50],
        msg: 'Job type name cannot be more than 50 characters'
      }
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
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
  tableName: 'job_types',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Class methods
JobType.findActive = async function() {
  return await this.findAll({
    where: { isActive: true },
    order: [['name', 'ASC']]
  });
};

JobType.findByName = async function(name) {
  return await this.findOne({
    where: { name }
  });
};

JobType.createIfNotExists = async function(typeData) {
  const [jobType, created] = await this.findOrCreate({
    where: { name: typeData.name },
    defaults: typeData
  });
  return { jobType, created };
};

// Virtual for _id field (for frontend compatibility)
JobType.prototype.toJSON = function() {
  const values = Object.assign({}, this.get());
  values._id = values.id; // Add _id for frontend compatibility
  return values;
};

module.exports = JobType;
