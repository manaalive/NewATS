const axios = require('axios');
require('dotenv').config({ path: './server/.env' });

// Test script to debug applicants API issue
async function debugApplicantsIssue() {
  console.log('🔍 Starting applicants API debug...');
  
  try {
    // First, let's check if we can connect to the database directly
    const { Sequelize } = require('sequelize');
    const sequelize = new Sequelize(
      process.env.DB_NAME,
      process.env.DB_USER,
      process.env.DB_PASSWORD,
      {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: 'postgres',
        logging: console.log
      }
    );

    console.log('📊 Testing database connection...');
    await sequelize.authenticate();
    console.log('✅ Database connection successful');

    // Check how many applicants are in the database
    console.log('📊 Checking applicants count in database...');
    const [results] = await sequelize.query('SELECT COUNT(*) as count FROM "Applicants"');
    console.log(`📊 Total applicants in database: ${results[0].count}`);

    // Get sample applicant data
    console.log('📊 Getting sample applicant data...');
    const [applicants] = await sequelize.query('SELECT id, name, email, phone, status, "createdAt" FROM "Applicants" LIMIT 5');
    console.log('📊 Sample applicants:', applicants);

    // Check applications table
    console.log('📊 Checking applicant applications...');
    const [applications] = await sequelize.query('SELECT COUNT(*) as count FROM "ApplicantApplications"');
    console.log(`📊 Total applications in database: ${applications[0].count}`);

    // Check if there are any permission or role issues
    console.log('📊 Checking users and roles...');
    const [users] = await sequelize.query('SELECT id, name, email, role FROM "Users" LIMIT 5');
    console.log('📊 Sample users:', users);

    await sequelize.close();

    // Now test the API endpoint directly
    console.log('🌐 Testing API endpoint...');
    
    // We need to get a valid token first
    console.log('🔐 Getting authentication token...');
    
    // Try to login as admin
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'admin@example.com', // Adjust this to your admin email
      password: 'admin123' // Adjust this to your admin password
    }).catch(err => {
      console.log('❌ Login failed, trying alternative credentials...');
      return null;
    });

    if (!loginResponse) {
      console.log('❌ Could not authenticate. Please check your admin credentials.');
      console.log('💡 You may need to create an admin user or check the login endpoint.');
      return;
    }

    const token = loginResponse.data.token;
    console.log('✅ Authentication successful');

    // Test the applicants endpoint
    console.log('🌐 Testing /api/applicants endpoint...');
    const applicantsResponse = await axios.get('http://localhost:5000/api/applicants', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    console.log('✅ API Response Status:', applicantsResponse.status);
    console.log('📊 API Response Data:', JSON.stringify(applicantsResponse.data, null, 2));

    // Test the workflow endpoint
    console.log('🌐 Testing /api/applicants/workflow endpoint...');
    const workflowResponse = await axios.get('http://localhost:5000/api/applicants/workflow', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    console.log('✅ Workflow API Response Status:', workflowResponse.status);
    console.log('📊 Workflow API Response Data:', JSON.stringify(workflowResponse.data, null, 2));

  } catch (error) {
    console.error('❌ Error during debug:', error.message);
    if (error.response) {
      console.error('📊 Response Status:', error.response.status);
      console.error('📊 Response Data:', error.response.data);
    }
    if (error.sql) {
      console.error('📊 SQL Error:', error.sql);
    }
  }
}

// Run the debug
debugApplicantsIssue();
