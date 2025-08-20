const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');
const bcrypt = require('bcryptjs');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Please add a name'
      },
      len: {
        args: [1, 50],
        msg: 'Name cannot be more than 50 characters'
      }
    }
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: {
        msg: 'Please add a valid email'
      },
      notEmpty: {
        msg: 'Please add an email'
      }
    },
    set(value) {
      this.setDataValue('email', value.toLowerCase());
    }
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      len: {
        args: [6, 255],
        msg: 'Password must be at least 6 characters'
      }
    }
  },
  role: {
    type: DataTypes.STRING(50),
    allowNull: false,
    defaultValue: 'hr',
    validate: {
      notEmpty: {
        msg: 'Please specify a role'
      }
    }
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  },
  lastLogin: {
    type: DataTypes.DATE,
    field: 'last_login'
  },
  loginAttempts: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'login_attempts'
  },
  lockUntil: {
    type: DataTypes.DATE,
    field: 'lock_until'
  },
  supervisorId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'supervisor_id',
    references: {
      model: 'users',
      key: 'id'
    }
  },
  resetPasswordToken: {
    type: DataTypes.STRING(255),
    field: 'reset_password_token'
  },
  resetPasswordExpire: {
    type: DataTypes.DATE,
    field: 'reset_password_expire'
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
  tableName: 'users',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  hooks: {
    beforeSave: async (user, options) => {
      // Only hash password if it's been modified and doesn't start with $2b$
      if (user.changed('password') && !user.password.startsWith('$2b$')) {
        console.log('Hashing password for user:', user.email);
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
        console.log('Password hashed successfully');
      }
    },
    afterSave: async (user, options) => {
      // Verify password was properly hashed
      if (!user.password.startsWith('$2b$')) {
        console.error('CRITICAL: Password not properly hashed for user:', user.email);
        throw new Error('Password not properly hashed in database');
      }
      console.log('Database verification passed - password properly hashed');
    }
  }
});

// Instance methods
User.prototype.matchPassword = async function(candidatePassword) {
  console.log('Comparing passwords for user:', this.email);
  
  try {
    if (!this.password) {
      console.error('Password comparison failed - no hash stored for user');
      return false;
    }

    if (!candidatePassword) {
      console.error('Password comparison failed - no candidate password provided');
      return false;
    }

    // Verify hash format
    if (!this.password.startsWith('$2b$')) {
      console.error('Invalid password hash format:', this.password.substring(0, 10));
      return false;
    }

    const isMatch = await bcrypt.compare(candidatePassword, this.password);
    
    if (!isMatch) {
      console.error('Password mismatch for user:', this.email);
    } else {
      console.log('Password match successful for user:', this.email);
    }
    
    return isMatch;
  } catch (err) {
    console.error('Error comparing passwords:', {
      message: err.message,
      user: this.email
    });
    throw err;
  }
};

// Class methods
User.findByEmail = async function(email) {
  return await this.findOne({
    where: { email: email.toLowerCase() },
    include: [
      {
        model: sequelize.models.UserPermission,
        as: 'permissions',
        attributes: ['permission']
      }
    ]
  });
};

User.findActiveUsers = async function() {
  return await this.findAll({
    where: { isActive: true },
    attributes: { exclude: ['password'] }
  });
};

// Virtual for roles array (for compatibility)
User.prototype.toJSON = function() {
  const values = Object.assign({}, this.get());
  values.roles = [values.role];
  values._id = values.id; // Add _id for frontend compatibility
  delete values.password; // Never include password in JSON
  return values;
};

module.exports = User;
