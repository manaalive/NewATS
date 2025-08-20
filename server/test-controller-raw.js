require('dotenv').config();
const { initializeModels } = require('./models/sequelize/index');

async function testControllerRaw() {
  try {
    console.log('🔍 Testing controller function without asyncHandler...');
    
    // Initialize models first
    await initializeModels();
    console.log('✅ Models initialized');
    
    // Get models directly
    const models = require('./models/sequelize');
    const { Applicant } = models;
    
    console.log('📊 Testing direct controller logic...');
    
    // Replicate the controller logic directly
    const applicants = await Applicant.findAll({
      order: [['createdAt', 'DESC']]
    });

    console.log(`✅ Found ${applicants.length} applicants`);

    // Transform data to plain objects
    const transformedApplicants = applicants.map(applicant => {
      const applicantData = applicant.get({ plain: true });
      
      // Initialize empty applications array for compatibility
      applicantData.applications = [];
      
      return applicantData;
    });

    console.log('✅ Successfully retrieved applicant data');

    const response = {
      success: true,
      count: transformedApplicants.length,
      data: transformedApplicants
    };

    console.log(`📊 Response ready with ${response.count} applicants`);
    console.log('📋 Sample applicant names:');
    response.data.slice(0, 3).forEach((applicant, index) => {
      console.log(`  ${index + 1}. ${applicant.name} (ID: ${applicant.id}) - Status: ${applicant.status}`);
    });
    
    console.log('✅ Controller logic test successful');
    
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

testControllerRaw();
