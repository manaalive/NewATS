const axios = require('axios');

// Test dashboard API endpoints
async function testDashboardAPI() {
  const baseURL = 'http://localhost:5000/api';
  
  // You'll need to get a valid token first - replace this with actual login
  let token = '';
  
  try {
    // First login to get token
    console.log('🔐 Attempting to login...');
    const loginResponse = await axios.post(`${baseURL}/auth/login`, {
      email: 'admin@example.com', // Replace with actual admin credentials
      password: 'password123'     // Replace with actual password
    });
    
    token = loginResponse.data.token;
    console.log('✅ Login successful');
    
  } catch (error) {
    console.log('❌ Login failed, using empty token for testing');
    console.log('Please make sure you have valid admin credentials');
  }
  
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  
  // Test dashboard endpoints
  const endpoints = [
    '/dashboard/stats',
    '/dashboard/job-stats',
    '/dashboard/applicant-stats',
    '/dashboard/workflow-stages',
    '/dashboard/salary-comparison',
    '/dashboard/pay-rate-distribution',
    '/dashboard/application-volume',
    '/dashboard/seasonal-hiring'
  ];
  
  for (const endpoint of endpoints) {
    try {
      console.log(`\n🧪 Testing ${endpoint}...`);
      const response = await axios.get(`${baseURL}${endpoint}`, { headers });
      
      if (response.data.success) {
        console.log(`✅ ${endpoint} - Success`);
        console.log(`📊 Data keys:`, Object.keys(response.data.data || {}));
        
        // Show some sample data for main stats
        if (endpoint === '/dashboard/stats') {
          const data = response.data.data;
          console.log(`   Jobs: ${data.jobs?.total || 0} total, ${data.jobs?.open || 0} open`);
          console.log(`   Users: ${data.users || 0}, Roles: ${data.roles || 0}`);
          console.log(`   Locations: ${data.jobs?.locations?.length || 0}`);
          console.log(`   Priorities: ${data.jobs?.priorities?.length || 0}`);
        }
      } else {
        console.log(`❌ ${endpoint} - Failed:`, response.data.message);
      }
    } catch (error) {
      console.log(`❌ ${endpoint} - Error:`, error.response?.data?.message || error.message);
    }
  }
}

// Run the test
testDashboardAPI().catch(console.error);
