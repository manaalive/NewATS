require('dotenv').config();
const { initializeModels } = require('./models/sequelize/index');
const { getApplicants } = require('./controllers/applicants-postgresql');

async function testApiEndpoint() {
  try {
    console.log('🔍 Testing API endpoint with _id field...');
    
    // Initialize models first
    await initializeModels();
    console.log('✅ Models initialized');
    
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
          console.log('📋 Sample applicants with _id field:');
          data.data.slice(0, 3).forEach((applicant, index) => {
            console.log(`  ${index + 1}. ${applicant.name} (id: ${applicant.id}, _id: ${applicant._id}) - Status: ${applicant.status}`);
          });
          
          // Verify _id field is present
          const hasIdField = data.data.every(applicant => applicant.id);
          const has_IdField = data.data.every(applicant => applicant._id);
          console.log(`✅ All applicants have 'id' field: ${hasIdField}`);
          console.log(`✅ All applicants have '_id' field: ${has_IdField}`);
          console.log(`✅ Frontend compatibility: ${hasIdField && has_IdField ? 'READY' : 'NEEDS FIX'}`);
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
      console.log(`✅ API endpoint test successful - ${responseData.count} applicants returned`);
    } else {
      console.log('❌ No response data received from API endpoint');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    process.exit(0);
  }
}

testApiEndpoint();
