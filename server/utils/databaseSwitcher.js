/**
 * Database Switcher Utility
 * Allows switching between MongoDB and PostgreSQL during migration
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

// Check which database to use
const usePostgreSQL = process.env.USE_POSTGRESQL === 'true';
const migrationMode = process.env.MIGRATION_MODE === 'true';

console.log(`🔄 Database Configuration:`, {
  usePostgreSQL,
  migrationMode,
  environment: process.env.NODE_ENV || 'development'
});

// Database-specific imports
let dbModels, dbAuth, dbMiddleware;

if (usePostgreSQL) {
  console.log('📊 Using PostgreSQL database');
  dbModels = require('../models/sequelize');
  dbAuth = require('../controllers/auth-postgresql');
  dbMiddleware = require('../middleware/auth-postgresql');
} else {
  console.log('📊 Using MongoDB database');
  dbModels = {
    User: require('../models/User'),
    Role: require('../models/Role')
  };
  dbAuth = require('../controllers/auth');
  dbMiddleware = require('../middleware/auth');
}

// Export the appropriate modules
module.exports = {
  // Database configuration
  usePostgreSQL,
  migrationMode,
  
  // Models
  User: dbModels.User,
  Role: dbModels.Role,
  UserPermission: dbModels.UserPermission,
  
  // Controllers
  authController: dbAuth,
  
  // Middleware
  authMiddleware: dbMiddleware,
  
  // Initialization function
  initializeDatabase: async () => {
    try {
      if (usePostgreSQL) {
        console.log('🔄 Initializing PostgreSQL connection...');
        const { initializeModels } = require('../models/sequelize');
        await initializeModels();
        console.log('✅ PostgreSQL initialized successfully');
      } else {
        console.log('🔄 Using existing MongoDB connection...');
        // MongoDB is already initialized in server/index.js
        console.log('✅ MongoDB connection active');
      }
    } catch (error) {
      console.error('❌ Database initialization failed:', error);
      throw error;
    }
  },
  
  // Utility functions
  getDatabaseType: () => usePostgreSQL ? 'PostgreSQL' : 'MongoDB',
  
  // Migration helpers
  isMigrationMode: () => migrationMode,
  
  // Switch database (for testing purposes)
  switchToPostgreSQL: () => {
    process.env.USE_POSTGRESQL = 'true';
    console.log('🔄 Switched to PostgreSQL mode');
  },
  
  switchToMongoDB: () => {
    process.env.USE_POSTGRESQL = 'false';
    console.log('🔄 Switched to MongoDB mode');
  }
};
