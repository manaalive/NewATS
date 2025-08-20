const axios = require('axios');

async function testWorkflowAPI() {
  try {
    console.log('Testing workflow API endpoint...');
    
    // Test the endpoint that's failing
    const response = await axios.get('http://localhost:5000/api/applicants/3/workflow', {
      headers: {
        'Authorization': 'Bearer your-token-here' // You'll need to replace with actual token
      }
    });
    
    console.log('✅ API Response:', response.data);
  } catch (error) {
    console.error('❌ API Error:', error.response?.data || error.message);
    console.error('Status:', error.response?.status);
    console.error('Headers:', error.response?.headers);
  }
}

testWorkflowAPI();
