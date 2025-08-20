const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const Currency = sequelize.define('Currency', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  code: {
    type: DataTypes.STRING(3),
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: {
        msg: 'Please add a currency code'
      },
      len: {
        args: [3, 3],
        msg: 'Currency code must be exactly 3 characters'
      },
      isUppercase: {
        msg: 'Currency code must be uppercase'
      }
    }
  },
  name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Please add a currency name'
      },
      len: {
        args: [1, 50],
        msg: 'Currency name cannot be more than 50 characters'
      }
    }
  },
  symbol: {
    type: DataTypes.STRING(5),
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
  tableName: 'currencies',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Class methods
Currency.findActive = async function() {
  return await this.findAll({
    where: { isActive: true },
    order: [['code', 'ASC']]
  });
};

Currency.findByCode = async function(code) {
  return await this.findOne({
    where: { code: code.toUpperCase() }
  });
};

Currency.createIfNotExists = async function(currencyData) {
  const [currency, created] = await this.findOrCreate({
    where: { code: currencyData.code.toUpperCase() },
    defaults: {
      ...currencyData,
      code: currencyData.code.toUpperCase()
    }
  });
  return { currency, created };
};

// Virtual for _id field (for frontend compatibility)
Currency.prototype.toJSON = function() {
  const values = Object.assign({}, this.get());
  values._id = values.id; // Add _id for frontend compatibility
  return values;
};

module.exports = Currency;
