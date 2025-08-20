require('dotenv').config();
const { initializeModels } = require('./models/sequelize/index');

async function testControllerDirect() {
  try {
    console.log('🔍 Testing controller function directly...');
    
    // Initialize models first
    await initializeModels();
    console.log('✅ Models initialized');
    
    // Import the controller after models are initialized
    const { getApplicants } = require('./controllers/applicants-postgresql');
    
    // Mock request and response objects
    const mockReq = {
      query: {},
      user: { id: 1 }
    };
    
    let responseData = null;
    let statusCode = null;
    
    const mockRes = {
      status: (code) => {
        statusCode = code;
        return mockRes;
      },
      json: (data) => {
        responseData = data;
        console.log(`📊 Response Status: ${statusCode}`);
        console.log(`📊 Response Count: ${data.count}`);
        if (data.data && data.data.length > 0) {
          console.log('📋 Sample applicants:');
          data.data.slice(0, 3).forEach((applicant, index) => {
            console.log(`  ${index + 1}. ${applicant.name} (ID: ${applicant.id}) - Status: ${applicant.status}`);
          });
        }
        return mockRes;
      }
    };
    
    const mockNext = (error) => {
      console.error('❌ Controller error:', error);
    };
    
    // Call the controller function
    await getApplicants(mockReq, mockRes, mockNext);
    
    if (responseData) {
      console.log(`✅ Controller returned ${responseData.count} applicants`);
    } else {
      console.log('❌ No response data received from controller');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    process.exit(0);
  }
}

testControllerDirect();
