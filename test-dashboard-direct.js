const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'server', '.env') });

const dashboardController = require('./server/controllers/dashboard');

// Mock response object
const createMockRes = () => {
  const res = {
    status: function(code) {
      this.statusCode = code;
      return this;
    },
    json: function(data) {
      console.log(`Response ${this.statusCode}:`, JSON.stringify(data, null, 2));
      return this;
    }
  };
  return res;
};

// Mock next function
const mockNext = (err) => {
  if (err) {
    console.error('Error:', err.message);
  }
};

async function testDashboardEndpoints() {
  console.log('Testing Dashboard Endpoints...\n');

  try {
    // Test 1: Dashboard Stats
    console.log('=== Testing Dashboard Stats ===');
    const mockReq1 = {};
    const mockRes1 = createMockRes();
    await dashboardController.getDashboardStats(mockReq1, mockRes1, mockNext);
    
    console.log('\n=== Testing Salary Comparison ===');
    const mockReq2 = {};
    const mockRes2 = createMockRes();
    await dashboardController.getSalaryComparison(mockReq2, mockRes2, mockNext);
    
    console.log('\n=== Testing Application Volume ===');
    const mockReq3 = {};
    const mockRes3 = createMockRes();
    await dashboardController.getApplicationVolume(mockReq3, mockRes3, mockNext);
    
    console.log('\n=== Testing Seasonal Hiring ===');
    const mockReq4 = {};
    const mockRes4 = createMockRes();
    await dashboardController.getSeasonalHiring(mockReq4, mockRes4, mockNext);
    
    console.log('\n=== Testing Workflow Stage Stats ===');
    const mockReq5 = {};
    const mockRes5 = createMockRes();
    await dashboardController.getWorkflowStageStats(mockReq5, mockRes5, mockNext);
    
  } catch (error) {
    console.error('Test failed:', error);
  }
  
  // Close database connection
  const { sequelize } = require('./server/config/database');
  await sequelize.close();
  console.log('\nDatabase connection closed.');
}

testDashboardEndpoints();
