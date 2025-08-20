// Test script to check server startup issues
require('dotenv').config();

console.log('🔍 Testing server startup components...');

async function testServerStartup() {
  try {
    // Test 1: Environment variables
    console.log('1. Testing environment variables...');
    console.log('USE_POSTGRESQL:', process.env.USE_POSTGRESQL);
    console.log('DB_NAME:', process.env.DB_NAME);
    console.log('DB_USER:', process.env.DB_USER);
    console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? '***' : 'MISSING');
    
    // Test 2: Database connection
    console.log('2. Testing database connection...');
    const { testConnection } = require('./config/database');
    await testConnection();
    
    // Test 3: Models initialization
    console.log('3. Testing models initialization...');
    const { initializeModels } = require('./models/sequelize');
    const models = await initializeModels();
    console.log('✅ Models initialized successfully');
    
    // Test 4: Applicant model
    console.log('4. Testing Applicant model...');
    const { Applicant } = models;
    const count = await Applicant.count();
    console.log(`✅ Applicant model working, found ${count} records`);
    
    // Test 5: Controller
    console.log('5. Testing controller...');
    const controller = require('./controllers/applicants-postgresql');
    console.log('✅ Controller loaded successfully');
    
    // Test 6: Routes
    console.log('6. Testing routes...');
    const routes = require('./routes/applicants');
    console.log('✅ Routes loaded successfully');
    
    // Test 7: Auth middleware
    console.log('7. Testing auth middleware...');
    const authMiddleware = require('./middleware/auth-postgresql');
    console.log('✅ Auth middleware loaded successfully');
    
    console.log('🎉 All components loaded successfully!');
    
  } catch (error) {
    console.error('❌ Error during startup test:', error);
    console.error('Stack trace:', error.stack);
  }
}

testServerStartup();
