const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const JobLocation = sequelize.define('JobLocation', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: {
        msg: 'Please add a location name'
      },
      len: {
        args: [1, 100],
        msg: 'Location name cannot be more than 100 characters'
      }
    }
  },
  city: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  state: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  country: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  isRemote: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_remote'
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
  tableName: 'job_locations',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Class methods
JobLocation.findActive = async function() {
  return await this.findAll({
    where: { isActive: true },
    order: [['name', 'ASC']]
  });
};

JobLocation.findByName = async function(name) {
  return await this.findOne({
    where: { name }
  });
};

JobLocation.createIfNotExists = async function(locationData) {
  const [location, created] = await this.findOrCreate({
    where: { name: locationData.name },
    defaults: locationData
  });
  return { location, created };
};

// Virtual for _id field (for frontend compatibility)
JobLocation.prototype.toJSON = function() {
  const values = Object.assign({}, this.get());
  values._id = values.id; // Add _id for frontend compatibility
  return values;
};

module.exports = JobLocation;
