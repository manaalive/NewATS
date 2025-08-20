const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const Priority = sequelize.define('Priority', {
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
        msg: 'Please add a priority name'
      },
      len: {
        args: [1, 50],
        msg: 'Priority name cannot be more than 50 characters'
      }
    }
  },
  level: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: {
        args: 1,
        msg: 'Priority level must be at least 1'
      },
      max: {
        args: 10,
        msg: 'Priority level cannot exceed 10'
      }
    }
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
  tableName: 'priorities',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Class methods
Priority.findActive = async function() {
  return await this.findAll({
    where: { isActive: true },
    order: [['level', 'DESC'], ['name', 'ASC']]
  });
};

Priority.findByName = async function(name) {
  return await this.findOne({
    where: { name }
  });
};

Priority.findByLevel = async function(level) {
  return await this.findOne({
    where: { level }
  });
};

Priority.createIfNotExists = async function(priorityData) {
  const [priority, created] = await this.findOrCreate({
    where: { name: priorityData.name },
    defaults: priorityData
  });
  return { priority, created };
};

// Virtual for _id field (for frontend compatibility)
Priority.prototype.toJSON = function() {
  const values = Object.assign({}, this.get());
  values._id = values.id; // Add _id for frontend compatibility
  return values;
};

module.exports = Priority;
