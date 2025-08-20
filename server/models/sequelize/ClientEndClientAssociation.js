const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const ClientEndClientAssociation = sequelize.define('ClientEndClientAssociation', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  parentClientId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'parent_client_id',
    references: {
      model: 'clients',
      key: 'id'
    }
  },
  endClientId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'end_client_id',
    references: {
      model: 'clients',
      key: 'id'
    }
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  }
}, {
  tableName: 'client_end_client_associations',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      unique: true,
      fields: ['parent_client_id', 'end_client_id']
    }
  ]
});

// Define associations
ClientEndClientAssociation.associate = function(models) {
  ClientEndClientAssociation.belongsTo(models.Client, {
    foreignKey: 'parentClientId',
    as: 'parentClient'
  });
  
  ClientEndClientAssociation.belongsTo(models.Client, {
    foreignKey: 'endClientId',
    as: 'endClient'
  });
};

module.exports = ClientEndClientAssociation;
