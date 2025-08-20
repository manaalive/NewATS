require('dotenv').config();
const { initializeModels } = require('./models/sequelize/index');

async function testSimpleController() {
  try {
    console.log('🔍 Testing simplified controller function...');
    
    // Initialize models first
    await initializeModels();
    console.log('✅ Models initialized');
    
    // Get models
    const models = require('./models/sequelize');
    const { Applicant } = models;
    
    console.log('📊 Testing basic Applicant.findAll()...');
    
    // Simple query without complex associations
    const applicants = await Applicant.findAll({
      order: [['createdAt', 'DESC']]
    });
    
    console.log(`✅ Found ${applicants.length} applicants`);
    
    if (applicants.length > 0) {
      console.log('📋 Sample applicant data:');
      applicants.slice(0, 3).forEach((applicant, index) => {
        console.log(`  ${index + 1}. ${applicant.name} (ID: ${applicant.id}) - Status: ${applicant.status}`);
      });
    }
    
    // Test the response format
    const response = {
      success: true,
      count: applicants.length,
      data: applicants.map(applicant => applicant.get({ plain: true }))
    };
    
    console.log('✅ Response format test successful');
    console.log(`📊 Final response count: ${response.count}`);
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      sql: error.sql,
      stack: error.stack
    });
  } finally {
    process.exit(0);
  }
}

testSimpleController();
