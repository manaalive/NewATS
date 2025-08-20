// Test script to simulate the exact API call from frontend
require('dotenv').config();

async function testApiCall() {
  try {
    console.log('🔍 Testing API call simulation...');
    
    // Initialize models first (like the server does)
    const { initializeModels } = require('./models/sequelize');
    await initializeModels();
    
    // Load the controller
    const controller = require('./controllers/applicants-postgresql');
    
    // Create mock request with admin user (like the frontend sends)
    const mockReq = {
      user: {
        id: 1,
        role: 'admin',
        permissions: ['applicant:read', 'applicant:read:all']
      },
      method: 'GET',
      originalUrl: '/api/applicants',
      path: '/api/applicants'
    };
    
    // Create mock response
    let responseData = null;
    let statusCode = null;
    
    const mockRes = {
      status: (code) => {
        statusCode = code;
        return {
          json: (data) => {
            responseData = data;
            console.log(`📊 Response Status: ${statusCode}`);
            console.log(`📊 Response Count: ${data.count || 'N/A'}`);
            console.log(`📊 Response Success: ${data.success}`);
            if (data.data && Array.isArray(data.data)) {
              console.log(`📊 Actual Records Returned: ${data.data.length}`);
              console.log('📊 First few applicant names:');
              data.data.slice(0, 3).forEach((applicant, index) => {
                console.log(`  ${index + 1}. ${applicant.name} (ID: ${applicant.id})`);
              });
            }
            return mockRes;
          }
        };
      }
    };
    
    // Create mock next function
    const mockNext = (err) => {
      console.error('❌ Controller Error:', err.message);
      console.error('❌ Error Stack:', err.stack);
    };
    
    console.log('🚀 Calling getApplicants controller...');
    await controller.getApplicants(mockReq, mockRes, mockNext);
    
    if (responseData) {
      console.log('✅ API call completed successfully');
      return responseData;
    } else {
      console.log('❌ No response data received');
      return null;
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    console.error('❌ Stack trace:', error.stack);
    return null;
  }
}

// Run the test
testApiCall().then(() => {
  console.log('🏁 Test completed');
  process.exit(0);
}).catch(err => {
  console.error('💥 Test crashed:', err);
  process.exit(1);
});
