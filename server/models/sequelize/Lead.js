const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const Lead = sequelize.define('Lead', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [1, 255]
    }
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      isEmail: true,
      len: [0, 255]
    }
  },
  contactPerson: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      len: [0, 255]
    }
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      len: [0, 50]
    }
  },
  website: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      isUrl: true,
      len: [0, 255]
    }
  },
  endClient: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      len: [0, 255]
    }
  },
  industry: {
    type: DataTypes.ENUM('Technology', 'Finance', 'Healthcare', 'Manufacturing', 'Retail', 'Education', 'Others'),
    allowNull: true,
    defaultValue: 'Others'
  },
  clientType: {
    type: DataTypes.ENUM('MSP', 'SI', 'End Client'),
    allowNull: true,
    defaultValue: 'End Client'
  },
  leadStatus: {
    type: DataTypes.ENUM('DNC', 'Negotiating', 'New Lead', 'Working'),
    allowNull: false,
    defaultValue: 'New Lead'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  defaultCurrencyId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'currencies',
      key: 'id'
    }
  },
  assignedToId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  createdAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'createdAt'
  },
  updatedAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    field: 'updatedAt'
  }
}, {
  tableName: 'leads',
  timestamps: true,
  createdAt: 'createdAt',
  updatedAt: 'updatedAt',
  underscored: false, // Keep camelCase field names
  indexes: [
    {
      fields: ['name']
    },
    {
      fields: ['email']
    },
    {
      fields: ['leadStatus']
    },
    {
      fields: ['industry']
    },
    {
      fields: ['assignedToId']
    }
  ]
});

module.exports = Lead;
