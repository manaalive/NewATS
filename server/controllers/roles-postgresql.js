const { Role } = require('../models/sequelize');
const { syncRolePermissions, syncUserPermissions } = require('../utils/permissionSyncSequelize');

// @desc    Get all roles
// @route   GET /api/roles
// @access  Private/Admin
exports.getRoles = async (req, res, next) => {
  try {
    console.log('Fetching roles from PostgreSQL...');
    
    const roles = await Role.findAll({
      order: [['name', 'ASC']]
    });

    console.log(`Found ${roles.length} roles`);

    res.status(200).json({ 
      success: true, 
      count: roles.length,
      data: roles 
    });
  } catch (err) {
    console.error('Error fetching roles:', err);
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Get single role
// @route   GET /api/roles/:id
// @access  Private/Admin
exports.getRole = async (req, res, next) => {
  try {
    const role = await Role.findByPk(req.params.id);

    if (!role) {
      return res.status(404).json({
        success: false,
        error: `Role not found with id of ${req.params.id}`
      });
    }

    res.status(200).json({ success: true, data: role });
  } catch (err) {
    console.error('Error fetching role:', err);
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Create role
// @route   POST /api/roles
// @access  Private/Admin
exports.createRole = async (req, res, next) => {
  try {
    console.log('=== ROLE CREATION START (PostgreSQL) ===');
    console.log('Request body:', req.body);

    const { name, description, permissions } = req.body;

    // Validate required fields
    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a role name'
      });
    }

    // Check if role already exists
    const existingRole = await Role.findOne({
      where: { name }
    });

    if (existingRole) {
      return res.status(400).json({
        success: false,
        error: 'Role with this name already exists'
      });
    }

    // Create role
    const roleData = {
      name,
      description: description || '',
      permissions: permissions || []
    };

    const role = await Role.create(roleData);
    console.log('Role created successfully:', role.id);
    
    // Auto-sync user permissions for this role (if any users have this role)
    console.log('🔄 Auto-syncing user permissions for new role:', role.name);
    try {
      const syncResult = await syncRolePermissions(role.name);
      if (syncResult.success) {
        console.log(`✅ Auto-sync completed: ${syncResult.usersProcessed} users updated`);
      } else {
        console.error('❌ Auto-sync failed:', syncResult.error);
      }
    } catch (syncError) {
      console.error('❌ Auto-sync error:', syncError.message);
      // Don't fail the role creation if sync fails
    }
    
    console.log('=== ROLE CREATION END ===');

    res.status(201).json({ 
      success: true, 
      data: role,
      message: 'Role created and user permissions synchronized successfully'
    });
  } catch (err) {
    console.error('Error creating role:', err);
    
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        success: false,
        error: 'Role with this name already exists'
      });
    }
    
    if (err.name === 'SequelizeValidationError') {
      const messages = err.errors.map(e => e.message);
      return res.status(400).json({
        success: false,
        error: messages.join(', ')
      });
    }

    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Update role
// @route   PUT /api/roles/:id
// @access  Private/Admin
exports.updateRole = async (req, res, next) => {
  try {
    console.log('🚨🚨🚨 ROLE UPDATE CONTROLLER CALLED 🚨🚨🚨');
    console.log('=== ROLE UPDATE START (PostgreSQL) ===');
    console.log('Role ID:', req.params.id);
    console.log('Request body:', req.body);
    console.log('Timestamp:', new Date().toISOString());

    const role = await Role.findByPk(req.params.id);
    if (!role) {
      return res.status(404).json({
        success: false,
        error: `Role not found with id of ${req.params.id}`
      });
    }

    const { name, description, permissions } = req.body;
    const updateData = {};

    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (permissions !== undefined) updateData.permissions = permissions;

    await role.update(updateData);

    console.log('Role updated successfully');
    
    // Auto-sync ALL user permissions (not just this role)
    console.log('🔄 Auto-syncing ALL user permissions after role update...');
    try {
      const syncResult = await syncUserPermissions(); // Sync ALL users
      if (syncResult.success) {
        console.log(`✅ Auto-sync completed: ${syncResult.usersProcessed}/${syncResult.totalUsers} users updated`);
        console.log(`   - Permissions added: ${syncResult.permissionsAdded}`);
        console.log(`   - Permissions removed: ${syncResult.permissionsRemoved}`);
      } else {
        console.error('❌ Auto-sync failed:', syncResult.error);
      }
    } catch (syncError) {
      console.error('❌ Auto-sync error:', syncError.message);
      // Don't fail the role update if sync fails
    }
    
    console.log('=== ROLE UPDATE END ===');

    // Get fresh role data with permissions
    const updatedRole = await Role.findByPk(req.params.id);

    // Format response with proper JSON structure
    const response = {
      success: true,
      data: {
        role: updatedRole.get({ plain: true }),
        permissions: updatedRole.permissions || []
      },
      message: 'Role updated and user permissions synchronized successfully'
    };

    console.log('Sending response:', JSON.stringify(response, null, 2));
    res.status(200).json(response);
  } catch (err) {
    console.error('Error updating role:', err);
    
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        success: false,
        error: 'Role name already exists'
      });
    }
    
    if (err.name === 'SequelizeValidationError') {
      const messages = err.errors.map(e => e.message);
      return res.status(400).json({
        success: false,
        error: messages.join(', ')
      });
    }

    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Delete role
// @route   DELETE /api/roles/:id
// @access  Private/Admin
exports.deleteRole = async (req, res, next) => {
  try {
    const role = await Role.findByPk(req.params.id);

    if (!role) {
      return res.status(404).json({
        success: false,
        error: `Role not found with id of ${req.params.id}`
      });
    }

    await role.destroy();

    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    console.error('Error deleting role:', err);
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Sync permissions for all users
// @route   POST /api/roles/sync-permissions
// @access  Private/Admin
exports.syncAllPermissions = async (req, res, next) => {
  try {
    console.log('🔄 Manual sync of all user permissions requested');
    
    const syncResult = await syncUserPermissions();
    
    if (syncResult.success) {
      res.status(200).json({
        success: true,
        data: syncResult,
        message: `Successfully synchronized permissions for ${syncResult.usersProcessed} users`
      });
    } else {
      res.status(500).json({
        success: false,
        error: syncResult.error || 'Failed to sync permissions',
        message: syncResult.message
      });
    }
  } catch (err) {
    console.error('Error syncing permissions:', err);
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: 'Failed to sync user permissions'
    });
  }
};

// @desc    Sync permissions for specific role
// @route   POST /api/roles/:id/sync-permissions
// @access  Private/Admin
exports.syncRolePermissionsEndpoint = async (req, res, next) => {
  try {
    const role = await Role.findByPk(req.params.id);
    if (!role) {
      return res.status(404).json({
        success: false,
        error: `Role not found with id of ${req.params.id}`
      });
    }

    console.log(`🔄 Manual sync of permissions for role: ${role.name}`);
    
    const syncResult = await syncRolePermissions(role.name);
    
    if (syncResult.success) {
      res.status(200).json({
        success: true,
        data: syncResult,
        message: `Successfully synchronized permissions for ${syncResult.usersProcessed} users with role "${role.name}"`
      });
    } else {
      res.status(500).json({
        success: false,
        error: syncResult.error || 'Failed to sync permissions',
        message: syncResult.message
      });
    }
  } catch (err) {
    console.error('Error syncing role permissions:', err);
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: 'Failed to sync role permissions'
    });
  }
};
