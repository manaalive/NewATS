const { User, Role, UserPermission, sequelize } = require('../models/sequelize');

/**
 * Sync user permissions with their assigned role permissions (Sequelize version)
 * @param {string} roleName - Optional: sync only users with this role
 * @returns {Object} - Sync results
 */
async function syncUserPermissions(roleName = null) {
  try {
    console.log('🔄 Starting Sequelize user permission synchronization...');
    
    // Get all users (or users with specific role)
    const whereClause = roleName ? { role: roleName } : {};
    const users = await User.findAll({
      where: whereClause,
      attributes: ['id', 'name', 'email', 'role'],
      include: [{
        model: UserPermission,
        as: 'permissions',
        attributes: ['permission'],
        required: false
      }]
    });
    
    if (users.length === 0) {
      console.log('ℹ️ No users found to sync');
      return { success: true, usersProcessed: 0, message: 'No users found to sync' };
    }
    
    console.log(`👥 Found ${users.length} users to sync`);
    
    // Get all roles with their permissions
    const roles = await Role.findAll({
      attributes: ['name', 'permissions']
    });
    
    // Create role permissions map
    const rolePermissionsMap = {};
    roles.forEach(role => {
      rolePermissionsMap[role.name.toLowerCase()] = role.permissions || [];
    });
    
    let usersProcessed = 0;
    let totalPermissionsAdded = 0;
    let totalPermissionsRemoved = 0;
    
    // Process each user
    for (const user of users) {
      const userRole = user.role.toLowerCase();
      const expectedPermissions = rolePermissionsMap[userRole] || [];
      
      // Get current user permissions from UserPermission table
      const currentPermissions = user.permissions ? user.permissions.map(p => p.permission) : [];
      
      // Find permissions to add and remove
      const permissionsToAdd = expectedPermissions.filter(p => !currentPermissions.includes(p));
      const permissionsToRemove = currentPermissions.filter(p => !expectedPermissions.includes(p));
      
      if (permissionsToAdd.length > 0 || permissionsToRemove.length > 0) {
        console.log(`🔧 Syncing ${user.name} (${user.role})`);
        console.log(`   ➕ Adding: ${permissionsToAdd.length} permissions`);
        console.log(`   ➖ Removing: ${permissionsToRemove.length} permissions`);
        
        // Use transaction for atomic updates
        await sequelize.transaction(async (t) => {
          // Remove all existing permissions for this user
          await UserPermission.destroy({
            where: { userId: user.id },
            transaction: t
          });
          
          // Add new permissions
          if (expectedPermissions.length > 0) {
            const permissionRecords = expectedPermissions.map(permission => ({
              userId: user.id,
              permission: permission
            }));
            
            await UserPermission.bulkCreate(permissionRecords, { transaction: t });
          }
        });
        
        totalPermissionsAdded += permissionsToAdd.length;
        totalPermissionsRemoved += permissionsToRemove.length;
        usersProcessed++;
      } else {
        console.log(`✅ ${user.name} (${user.role}) - already in sync`);
      }
    }
    
    console.log('🎉 Permission synchronization completed!');
    console.log(`📊 Summary:`);
    console.log(`   - Users processed: ${usersProcessed}/${users.length}`);
    console.log(`   - Permissions added: ${totalPermissionsAdded}`);
    console.log(`   - Permissions removed: ${totalPermissionsRemoved}`);
    
    return {
      success: true,
      usersProcessed,
      totalUsers: users.length,
      permissionsAdded: totalPermissionsAdded,
      permissionsRemoved: totalPermissionsRemoved,
      message: `Successfully synced ${usersProcessed} users`
    };
    
  } catch (error) {
    console.error('❌ Error syncing user permissions:', error);
    return {
      success: false,
      error: error.message,
      message: 'Failed to sync user permissions'
    };
  }
}

/**
 * Sync permissions for users with a specific role
 * @param {string} roleName - Role name to sync
 * @returns {Object} - Sync results
 */
async function syncRolePermissions(roleName) {
  return await syncUserPermissions(roleName);
}

module.exports = {
  syncUserPermissions,
  syncRolePermissions
};
