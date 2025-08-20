// Simple test to get applicants without complex associations
require('dotenv').config();

async function testSimpleApplicants() {
  try {
    console.log('🔍 Testing simple applicants query...');
    
    // Get models directly (they should be initialized by server startup)
    const models = require('./models/sequelize');
    const { Applicant } = models;
    
    console.log('📊 Testing basic Applicant.findAll()...');
    const applicants = await Applicant.findAll({
      order: [['createdAt', 'DESC']],
      limit: 5
    });
    
    console.log(`✅ Found ${applicants.length} applicants`);
    
    if (applicants.length > 0) {
      console.log('📊 Sample applicant data:');
      applicants.forEach((applicant, index) => {
        const data = applicant.get({ plain: true });
        console.log(`  ${index + 1}. ${data.name} (ID: ${data.id}) - Status: ${data.status}`);
      });
    }
    
    // Test the response format
    const response = {
      success: true,
      count: applicants.length,
      data: applicants.map(a => a.get({ plain: true }))
    };
    
    console.log('✅ Response format test successful');
    console.log(`📊 Final response count: ${response.count}`);
    
    return response;
    
  } catch (error) {
    console.error('❌ Error in simple test:', error);
    console.error('❌ Stack trace:', error.stack);
    return null;
  }
}

// Run the test
testSimpleApplicants().then((result) => {
  if (result) {
    console.log('🎉 Simple test completed successfully');
  } else {
    console.log('💥 Simple test failed');
  }
  process.exit(0);
}).catch(err => {
  console.error('💥 Test crashed:', err);
  process.exit(1);
});
