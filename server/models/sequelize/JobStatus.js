const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const JobStatus = sequelize.define('JobStatus', {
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
        msg: 'Please add a status name'
      },
      len: {
        args: [1, 50],
        msg: 'Status name cannot be more than 50 characters'
      }
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  color: {
    type: DataTypes.STRING(7),
    allowNull: true,
    validate: {
      is: {
        args: /^#[0-9A-F]{6}$/i,
        msg: 'Color must be a valid hex color code'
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
  tableName: 'job_statuses',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Class methods
JobStatus.findActive = async function() {
  return await this.findAll({
    where: { isActive: true },
    order: [['name', 'ASC']]
  });
};

JobStatus.findByName = async function(name) {
  return await this.findOne({
    where: { name }
  });
};

JobStatus.createIfNotExists = async function(statusData) {
  const [status, created] = await this.findOrCreate({
    where: { name: statusData.name },
    defaults: statusData
  });
  return { status, created };
};

// Virtual for _id field (for frontend compatibility)
JobStatus.prototype.toJSON = function() {
  const values = Object.assign({}, this.get());
  values._id = values.id; // Add _id for frontend compatibility
  return values;
};

module.exports = JobStatus;
