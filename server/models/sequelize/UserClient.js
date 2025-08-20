const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const UserClient = sequelize.define('UserClient', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'user_id',
    references: {
      model: 'users',
      key: 'id'
    }
  },
  clientId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'client_id',
    references: {
      model: 'clients',
      key: 'id'
    }
  },
  addedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'added_at'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  }
}, {
  tableName: 'user_clients',
  timestamps: false,
  indexes: [
    {
      unique: true,
      fields: ['user_id', 'client_id']
    },
    {
      fields: ['user_id']
    },
    {
      fields: ['client_id']
    }
  ]
});

// Class methods
UserClient.findByUser = async function(userId) {
  return await this.findAll({
    where: { userId, isActive: true },
    include: [
      {
        model: sequelize.models.Client,
        as: 'client',
        attributes: ['id', 'name', 'industry', 'clientType']
      }
    ]
  });
};

UserClient.findByClient = async function(clientId) {
  return await this.findAll({
    where: { clientId, isActive: true },
    include: [
      {
        model: sequelize.models.User,
        as: 'user',
        attributes: ['id', 'name', 'email', 'role']
      }
    ]
  });
};

UserClient.addUserToClient = async function(userId, clientId) {
  const [userClient, created] = await this.findOrCreate({
    where: { userId, clientId },
    defaults: { userId, clientId, isActive: true }
  });
  
  if (!created && !userClient.isActive) {
    await userClient.update({ isActive: true });
  }
  
  return userClient;
};

UserClient.removeUserFromClient = async function(userId, clientId) {
  return await this.update(
    { isActive: false },
    { where: { userId, clientId } }
  );
};

UserClient.setUserClients = async function(userId, clientIds) {
  // Deactivate all existing relationships
  await this.update(
    { isActive: false },
    { where: { userId } }
  );
  
  // Add/reactivate specified relationships
  if (clientIds && clientIds.length > 0) {
    const promises = clientIds.map(clientId => 
      this.addUserToClient(userId, clientId)
    );
    return await Promise.all(promises);
  }
  
  return [];
};

module.exports = UserClient;
