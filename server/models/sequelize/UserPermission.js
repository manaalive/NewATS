const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const UserPermission = sequelize.define('UserPermission', {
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
  permission: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Permission cannot be empty'
      },
      len: {
        args: [1, 100],
        msg: 'Permission cannot be more than 100 characters'
      }
    }
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'created_at'
  }
}, {
  tableName: 'user_permissions',
  timestamps: false,
  indexes: [
    {
      fields: ['user_id']
    },
    {
      fields: ['permission']
    }
  ]
});

// Class methods
UserPermission.findByUserId = async function(userId) {
  return await this.findAll({
    where: { userId },
    attributes: ['permission']
  });
};

UserPermission.addPermissionToUser = async function(userId, permission) {
  const existingPermission = await this.findOne({
    where: { userId, permission }
  });
  
  if (!existingPermission) {
    return await this.create({ userId, permission });
  }
  
  return existingPermission;
};

UserPermission.removePermissionFromUser = async function(userId, permission) {
  return await this.destroy({
    where: { userId, permission }
  });
};

UserPermission.setUserPermissions = async function(userId, permissions) {
  // Remove all existing permissions for the user
  await this.destroy({
    where: { userId }
  });
  
  // Add new permissions
  if (permissions && permissions.length > 0) {
    const permissionRecords = permissions.map(permission => ({
      userId,
      permission
    }));
    
    return await this.bulkCreate(permissionRecords);
  }
  
  return [];
};

module.exports = UserPermission;
