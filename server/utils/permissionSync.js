const { User, UserPermission } = require('../models/sequelize');
const { Pool } = require('pg');

// Database configuration
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'ats_system',
  user: process.env.DB_USER || 'ats_user',
  password: process.env.DB_PASSWORD || 'ats_password',
});

/**
 * Sync user permissions with their assigned role permissions
 * @param {string} roleName - Optional: sync only users with this role
 * @returns {Object} - Sync results
 */
async function syncUserPermissions(roleName = null) {
  const client = await pool.connect();
  
  try {
    console.log('🔄 Starting user permission synchronization...');
    
    // Get all users (or users with specific role)
    let userQuery = `
      SELECT u.id, u.name, u.email, u.role
      FROM users u
      WHERE u.role IS NOT NULL
    `;
    
    const queryParams = [];
    if (roleName) {
      userQuery += ` AND LOWER(u.role) = LOWER($1)`;
      queryParams.push(roleName);
    }
    
    const usersResult = await client.query(userQuery, queryParams);
    const users = usersResult.rows;
    
    if (users.length === 0) {
      console.log('ℹ️ No users found to sync');
      return { success: true, usersProcessed: 0, message: 'No users found to sync' };
    }
    
    console.log(`👥 Found ${users.length} users to sync`);
    
    // Get role permissions for all roles
    const rolePermissionsResult = await client.query(`
      SELECT 
        r.name as role_name,
        rp.permission
      FROM roles r
      LEFT JOIN role_permissions rp ON r.id = rp.role_id
      ORDER BY r.name, rp.permission
    `);
    
    // Group permissions by role
    const rolePermissionsMap = {};
    rolePermissionsResult.rows.forEach(row => {
      if (!rolePermissionsMap[row.role_name.toLowerCase()]) {
        rolePermissionsMap[row.role_name.toLowerCase()] = [];
      }
      if (row.permission) {
        rolePermissionsMap[row.role_name.toLowerCase()].push(row.permission);
      }
    });
    
    let usersProcessed = 0;
    let totalPermissionsAdded = 0;
    let totalPermissionsRemoved = 0;
    
    // Process each user
    for (const user of users) {
      const userRole = user.role.toLowerCase();
      const expectedPermissions = rolePermissionsMap[userRole] || [];
      
      // Get current user permissions
      const currentPermissionsResult = await client.query(`
        SELECT permission FROM user_permissions WHERE user_id = $1
      `, [user.id]);
      
      const currentPermissions = currentPermissionsResult.rows.map(row => row.permission);
      
      // Find permissions to add and remove
      const permissionsToAdd = expectedPermissions.filter(p => !currentPermissions.includes(p));
      const permissionsToRemove = currentPermissions.filter(p => !expectedPermissions.includes(p));
      
      if (permissionsToAdd.length > 0 || permissionsToRemove.length > 0) {
        console.log(`🔧 Syncing ${user.name} (${user.role})`);
        console.log(`   ➕ Adding: ${permissionsToAdd.length} permissions`);
        console.log(`   ➖ Removing: ${permissionsToRemove.length} permissions`);
        
        // Remove outdated permissions
        if (permissionsToRemove.length > 0) {
          await client.query(`
            DELETE FROM user_permissions 
            WHERE user_id = $1 AND permission = ANY($2)
          `, [user.id, permissionsToRemove]);
          totalPermissionsRemoved += permissionsToRemove.length;
        }
        
        // Add new permissions
        if (permissionsToAdd.length > 0) {
          const insertValues = permissionsToAdd.map((permission, index) => 
            `($1, $${index + 2})`
          ).join(', ');
          
          const insertQuery = `
            INSERT INTO user_permissions (user_id, permission)
            VALUES ${insertValues}
            ON CONFLICT (user_id, permission) DO NOTHING
          `;
          
          await client.query(insertQuery, [user.id, ...permissionsToAdd]);
          totalPermissionsAdded += permissionsToAdd.length;
        }
        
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
  } finally {
    client.release();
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
