const { User, UserPermission } = require('../models/sequelize');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const validator = require('validator');
const fs = require('fs');
const path = require('path');
const { generateResetToken } = require('../middleware/auth-postgresql');
const sendEmail = require('../utils/sendEmail');
const { Op } = require('sequelize');

// Ensure logs directory exists
const logDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir);
}

// Get current user
exports.getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] },
      include: [
        {
          model: UserPermission,
          as: 'permissions',
          attributes: ['permission']
        }
      ]
    });

    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    // Format permissions for compatibility
    const permissions = user.permissions ? user.permissions.map(p => p.permission) : [];

    res.json({
      ...user.toJSON(),
      permissions,
      roles: [user.role] // Add roles array for frontend compatibility
    });
  } catch (err) {
    console.error('Get me error:', err.message);
    res.status(500).json({ 
      msg: 'Server Error',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// Update profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;
    const updates = {};

    if (name) updates.name = name;
    if (email) {
      if (!validator.isEmail(email)) {
        return res.status(400).json({ msg: 'Invalid email' });
      }
      updates.email = email;
    }

    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }

    await user.update(updates);

    // Fetch updated user without password
    const updatedUser = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });

    res.json({
      ...updatedUser.toJSON(),
      roles: [updatedUser.role]
    });
  } catch (err) {
    console.error('Update profile error:', err.message);
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ msg: 'Email already exists' });
    }
    res.status(500).json({ 
      msg: 'Server Error',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// Reset password
exports.resetPassword = async (req, res) => {
  try {
    // Verify token exists
    if (!req.body.token) {
      return res.status(400).json({ msg: 'Reset token is required' });
    }

    // Get hashed token
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.body.token)
      .digest('hex');
    
    const user = await User.findOne({
      where: {
        resetPasswordToken,
        resetPasswordExpire: {
          [Op.gt]: new Date()
        }
      }
    });

    if (!user) {
      return res.status(400).json({ msg: 'Invalid or expired token' });
    }

    // Generate new secure password and hash
    const newPassword = req.body.password || crypto.randomBytes(8).toString('hex');
    
    // Force $2b$ hash version
    const salt = await bcrypt.genSalt(10, 'b');
    const newPasswordHash = await bcrypt.hash(newPassword, salt);
    
    // Verify $2b$ hash was created
    if (!newPasswordHash.startsWith('$2b$')) {
      throw new Error('Password hashing failed');
    }
    
    // Update user password and clear reset tokens
    await user.update({
      password: newPasswordHash,
      resetPasswordToken: null,
      resetPasswordExpire: null
    });

    // Generate new auth token
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE
    });

    res.json({ 
      msg: 'Password updated successfully in the Talent Flow system',
      token,
      success: true
    });

  } catch (err) {
    console.error('Password reset error:', {
      message: err.message,
      stack: err.stack,
      token: req.body.token,
      time: new Date()
    });
    res.status(500).json({ 
      msg: 'Server error',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// Forgot password
exports.forgotPassword = async (req, res) => {
  try {
    if (!req.body.email) {
      return res.status(400).json({ msg: 'Email is required' });
    }

    const user = await User.findOne({ 
      where: { email: req.body.email.toLowerCase() }
    });
    
    if (!user) {
      return res.status(404).json({ msg: 'No user with that email' });
    }

    const { resetToken, resetPasswordToken, resetPasswordExpire } = generateResetToken();
    
    if (!resetToken || !resetPasswordToken || !resetPasswordExpire) {
      throw new Error('Token generation failed');
    }
    
    try {
      await user.update({
        resetPasswordToken,
        resetPasswordExpire
      });
    } catch (err) {
      throw new Error('Failed to save reset token');
    }

    const resetUrl = `${req.headers.origin || 'http://localhost:3000'}/api/auth/reset-password?token=${resetToken}`;
    
    try {
      await sendEmail({
        email: user.email,
        subject: 'Password Reset Request',
        html: `
          <h3>Password Reset</h3>
          <p>You requested a password reset. Click the link below to continue:</p>
          <a href="${resetUrl}">${resetUrl}</a>
          <p>This link will expire in 10 minutes.</p>
        `
      });
    } catch (err) {
      await user.update({
        resetPasswordToken: null,
        resetPasswordExpire: null
      });
      return res.status(500).json({ msg: 'Email could not be sent' });
    }

    res.json({ 
      msg: 'Password reset token generated',
      token: resetToken // For development only - remove in production
    });

  } catch (err) {
    console.error('Forgot password error:', {
      message: err.message,
      stack: err.stack,
      time: new Date().toISOString(),
      requestBody: req.body
    });
    res.status(500).json({ 
      msg: 'Server error',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// Register user
exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    console.log('Registration attempt:', { name, email, role: role || 'default' });

    // Validation
    if (!name || !email || !password) {
      console.log('Validation failed - missing fields');
      return res.status(400).json({ msg: 'Please enter all fields' });
    }

    if (!validator.isEmail(email)) {
      console.log('Validation failed - invalid email');
      return res.status(400).json({ msg: 'Invalid email' });
    }

    // Validate role if provided
    if (role && !['admin', 'hr', 'recruiter', 'hiring_manager'].includes(role)) {
      console.log('Validation failed - invalid role');
      return res.status(400).json({ msg: 'Invalid role specified' });
    }

    // Check if user exists
    console.log('Checking for existing user with email:', email);
    const existingUser = await User.findOne({ 
      where: { email: email.toLowerCase() }
    });
    
    if (existingUser) {
      console.log('User already exists with email:', email);
      return res.status(400).json({ msg: 'User already exists' });
    }

    // Create new user (password will be hashed by the model hook)
    const newUser = {
      name,
      email: email.toLowerCase(),
      password, // Will be hashed by beforeSave hook
      role: role || 'hr' // Default to 'hr'
    };
    
    console.log('Creating new user:', {
      ...newUser,
      password: 'WILL_BE_HASHED' // Don't log actual password
    });

    const user = await User.create(newUser);
    console.log('User created successfully:', user.id);

    // Create token
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE
    });

    res.status(201).json({ 
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        roles: [user.role]
      }
    });

  } catch (err) {
    console.error('Registration error:', err.message, err.stack);
    
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ msg: 'User already exists' });
    }
    
    if (err.name === 'SequelizeValidationError') {
      const messages = err.errors.map(e => e.message);
      return res.status(400).json({ msg: messages.join(', ') });
    }
    
    res.status(500).json({ 
      msg: 'Server error',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ msg: 'Please enter all fields' });
    }

    // Check if user exists and include password field
    console.log('Finding user with email:', email);
    const user = await User.findOne({ 
      where: { email: email.toLowerCase() },
      include: [
        {
          model: UserPermission,
          as: 'permissions',
          attributes: ['permission']
        }
      ]
    });
    
    console.log('Found user:', {
      id: user?.id,
      email: user?.email,
      hasPassword: !!user?.password
    });
    
    if (!user) {
      console.log('User not found');
      return res.status(400).json({ msg: 'Invalid credentials' });
    }
    
    if (!user.password) {
      console.error('User has no password hash stored');
      return res.status(500).json({ msg: 'Account configuration error - please contact support' });
    }

    // Verify password using model method
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      console.log('Password verification failed');
      return res.status(400).json({ msg: 'Invalid credentials' });
    }

    // Update last login
    await user.update({ lastLogin: new Date() });

    // Format permissions for compatibility
    const permissions = user.permissions ? user.permissions.map(p => p.permission) : [];

    // Create token
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE
    });

    res.json({ 
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        roles: [user.role], // Add roles array for frontend compatibility
        permissions
      }
    });

  } catch (err) {
    const errorDetails = {
      message: err.message,
      stack: err.stack,
      requestBody: { email: req.body.email }, // Don't log password
      timestamp: new Date().toISOString()
    };
    
    console.error('Login error:', errorDetails);
    
    // Write to log file
    const logFile = path.join(logDir, 'auth_errors.log');
    fs.appendFileSync(logFile, JSON.stringify(errorDetails) + '\n');
    
    res.status(500).json({ 
      msg: 'Server error',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};
