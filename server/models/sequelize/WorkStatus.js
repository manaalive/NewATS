const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const WorkStatus = sequelize.define('WorkStatus', {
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
        msg: 'Please add a work status name'
      },
      len: {
        args: [1, 50],
        msg: 'Work status name cannot be more than 50 characters'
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
  tableName: 'work_statuses',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Class methods
WorkStatus.findActive = async function() {
  return await this.findAll({
    where: { isActive: true },
    order: [['name', 'ASC']]
  });
};

WorkStatus.findByName = async function(name) {
  return await this.findOne({
    where: { name }
  });
};

WorkStatus.createIfNotExists = async function(statusData) {
  const [workStatus, created] = await this.findOrCreate({
    where: { name: statusData.name },
    defaults: statusData
  });
  return { workStatus, created };
};

// Virtual for _id field (for frontend compatibility)
WorkStatus.prototype.toJSON = function() {
  const values = Object.assign({}, this.get());
  values._id = values.id; // Add _id for frontend compatibility
  return values;
};

module.exports = WorkStatus;
