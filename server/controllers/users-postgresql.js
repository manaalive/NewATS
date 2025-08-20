const { User, Role, UserPermission } = require('../models/sequelize');
const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
exports.getUsers = async (req, res, next) => {
  try {
    console.log('Fetching users from PostgreSQL...');
    
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      include: [
        {
          model: User,
          as: 'supervisor',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    console.log(`Found ${users.length} users`);

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private/Admin
exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] },
      include: [
        {
          model: User,
          as: 'supervisor',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: `User not found with id of ${req.params.id}`
      });
    }

    res.status(200).json({ success: true, data: user });
  } catch (err) {
    console.error('Error fetching user:', err);
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Create new user
// @route   POST /api/users
// @access  Private/Admin
exports.createUser = async (req, res, next) => {
  try {
    console.log('=== USER CREATION START (PostgreSQL) ===');
    console.log('Request body:', req.body);
    console.log('User creating:', req.user?.role);

    const { name, email, password, role, supervisorId, isActive } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide name, email, and password'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      where: { email: email.toLowerCase() }
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'User with this email already exists'
      });
    }

    // Create user (password will be hashed by the model hook)
    const userData = {
      name,
      email: email.toLowerCase(),
      password,
      role: role || 'hr',
      supervisorId: supervisorId || null,
      isActive: isActive !== undefined ? isActive : true
    };

    const user = await User.create(userData);
    console.log('User created successfully:', user.id);

    // Return user without password
    const userResponse = await User.findByPk(user.id, {
      attributes: { exclude: ['password'] },
      include: [
        {
          model: User,
          as: 'supervisor',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    console.log('=== USER CREATION END ===');

    res.status(201).json({ success: true, data: userResponse });
  } catch (err) {
    console.error('Error creating user:', err);
    
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        success: false,
        error: 'User with this email already exists'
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

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private/Admin
exports.updateUser = async (req, res, next) => {
  try {
    console.log('=== USER UPDATE START (PostgreSQL) ===');
    console.log('User ID:', req.params.id);
    console.log('Request body:', req.body);

    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: `User not found with id of ${req.params.id}`
      });
    }

    const { name, email, password, role, supervisorId, isActive } = req.body;
    const updateData = {};

    // Handle each field explicitly
    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email.toLowerCase();
    if (role !== undefined) updateData.role = role;
    if (supervisorId !== undefined) updateData.supervisorId = supervisorId;
    if (isActive !== undefined) updateData.isActive = isActive;

    // Handle password update separately
    if (password && password.trim() !== '') {
      console.log('Password update requested');
      if (password.length < 6) {
        return res.status(400).json({
          success: false,
          error: 'Password must be at least 6 characters'
        });
      }
      updateData.password = password; // Will be hashed by model hook
    }

    console.log('Update data:', { ...updateData, password: updateData.password ? '***HIDDEN***' : undefined });

    await user.update(updateData);

    // Return updated user without password
    const updatedUser = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] },
      include: [
        {
          model: User,
          as: 'supervisor',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    console.log('User updated successfully');
    console.log('=== USER UPDATE END ===');

    res.status(200).json({ success: true, data: updatedUser });
  } catch (err) {
    console.error('Error updating user:', err);
    
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        success: false,
        error: 'Email already exists'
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

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: `User not found with id of ${req.params.id}`
      });
    }

    await user.destroy();

    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    console.error('Error deleting user:', err);
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Get all recruiters
// @route   GET /api/users/recruiters
// @access  Private
exports.getRecruiters = async (req, res, next) => {
  try {
    const recruiters = await User.findAll({
      where: {
        role: {
          [Op.in]: ["admin", "hr", "recruiter", "hiring_manager", "manager"]
        }
      },
      attributes: ['id', 'name', 'email'],
      order: [['name', 'ASC']]
    });

    res.status(200).json({
      success: true,
      count: recruiters.length,
      data: recruiters
    });
  } catch (err) {
    console.error('Error fetching recruiters:', err);
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Toggle user active status
// @route   PUT /api/users/:id/toggle-status
// @access  Private/Admin
exports.toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: `User not found with id of ${req.params.id}`
      });
    }

    await user.update({ isActive: !user.isActive });

    const updatedUser = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] },
      include: [
        {
          model: User,
          as: 'supervisor',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    res.status(200).json({ 
      success: true, 
      data: updatedUser,
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`
    });
  } catch (err) {
    console.error('Error toggling user status:', err);
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Get users with hierarchical filtering
// @route   GET /api/users/hierarchy
// @access  Private
exports.getUsersHierarchy = async (req, res, next) => {
  try {
    let whereClause = {};
    
    // Admin users can see all users
    if (req.user.role !== 'admin') {
      // For non-admin users, implement hierarchy logic here
      // This is a simplified version - you may need to adjust based on your permission system
      whereClause = {
        [Op.or]: [
          { id: req.user.id },
          { supervisorId: req.user.id }
        ]
      };
    }

    const users = await User.findAll({
      where: whereClause,
      attributes: { exclude: ['password'] },
      include: [
        {
          model: User,
          as: 'supervisor',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (err) {
    console.error('Error fetching users hierarchy:', err);
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Get subordinates of a user
// @route   GET /api/users/:id/subordinates
// @access  Private
exports.getSubordinates = async (req, res, next) => {
  try {
    const userId = req.params.id;
    
    const subordinates = await User.findAll({
      where: { supervisorId: userId },
      attributes: { exclude: ['password'] },
      order: [['name', 'ASC']]
    });

    res.status(200).json({
      success: true,
      count: subordinates.length,
      data: subordinates
    });
  } catch (err) {
    console.error('Error fetching subordinates:', err);
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Update user profile (self-service)
// @route   PUT /api/users/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const updateData = {};
    
    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email.toLowerCase();
    
    if (password && password.trim() !== '') {
      if (password.length < 6) {
        return res.status(400).json({
          success: false,
          error: 'Password must be at least 6 characters'
        });
      }
      updateData.password = password; // Will be hashed by model hook
    }

    const user = await User.findByPk(req.user.id);
    await user.update(updateData);

    const updatedUser = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] },
      include: [
        {
          model: User,
          as: 'supervisor',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    res.status(200).json({ success: true, data: updatedUser });
  } catch (err) {
    console.error('Error updating profile:', err);
    
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        success: false,
        error: 'Email already exists'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Assign role to user
// @route   PUT /api/users/:id/role
// @access  Private/Admin
exports.assignRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: `User not found with id of ${req.params.id}`
      });
    }

    await user.update({ role });

    const updatedUser = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] },
      include: [
        {
          model: User,
          as: 'supervisor',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    res.status(200).json({ success: true, data: updatedUser });
  } catch (err) {
    console.error('Error assigning role:', err);
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

// @desc    Get user permissions
// @route   GET /api/users/:id/permissions
// @access  Private
exports.getUserPermissions = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, {
      include: [
        {
          model: UserPermission,
          as: 'permissions',
          attributes: ['permission']
        }
      ]
    });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: `User not found with id of ${req.params.id}`
      });
    }

    // Check if requesting user can view permissions
    const canViewPermissions = req.user.id.toString() === req.params.id || 
                              req.user.role === 'admin';

    if (!canViewPermissions) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view user permissions'
      });
    }

    const permissions = user.permissions ? user.permissions.map(p => p.permission) : [];

    res.status(200).json({
      success: true,
      data: {
        userId: user.id,
        role: user.role,
        permissions: permissions,
        isAdmin: user.role === 'admin'
      }
    });
  } catch (err) {
    console.error('Error fetching user permissions:', err);
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};
