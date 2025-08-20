const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const PayRateType = sequelize.define('PayRateType', {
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
        msg: 'Please add a pay rate type name'
      },
      len: {
        args: [1, 50],
        msg: 'Pay rate type name cannot be more than 50 characters'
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
  tableName: 'pay_rate_types',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Class methods
PayRateType.findActive = async function() {
  return await this.findAll({
    where: { isActive: true },
    order: [['name', 'ASC']]
  });
};

PayRateType.findByName = async function(name) {
  return await this.findOne({
    where: { name }
  });
};

PayRateType.createIfNotExists = async function(typeData) {
  const [payRateType, created] = await this.findOrCreate({
    where: { name: typeData.name },
    defaults: typeData
  });
  return { payRateType, created };
};

// Virtual for _id field (for frontend compatibility)
PayRateType.prototype.toJSON = function() {
  const values = Object.assign({}, this.get());
  values._id = values.id; // Add _id for frontend compatibility
  return values;
};

module.exports = PayRateType;
