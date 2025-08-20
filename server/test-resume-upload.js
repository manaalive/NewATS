const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

// Create a test file for upload
const testFilePath = path.join(__dirname, 'test-resume.pdf');
const testFileContent = Buffer.from('This is a test PDF file content for resume upload testing');

// Create test file
fs.writeFileSync(testFilePath, testFileContent);

async function testResumeUpload() {
  try {
    console.log('🧪 Testing resume upload functionality...');
    
    // First, let's try to login to get a token
    console.log('🔐 Attempting to login...');
    
    const loginResponse = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'admin@ats.com',
      password: 'admin123'
    });
    
    const token = loginResponse.data.token;
    console.log('✅ Login successful, token obtained');
    
    // Create FormData for the applicant
    const formData = new FormData();
    
    // Add required fields
    formData.append('name', 'Test Resume Upload User');
    formData.append('email', 'test-resume@example.com');
    formData.append('phone', '1234567890');
    formData.append('status', 'new');
    formData.append('jobIds', '1'); // Assuming job ID 1 exists
    
    // Add the resume file
    formData.append('resume', fs.createReadStream(testFilePath), {
      filename: 'test-resume.pdf',
      contentType: 'application/pdf'
    });
    
    console.log('📤 Sending create applicant request with resume...');
    
    // Test create applicant with resume
    const createResponse = await axios.post('http://localhost:5000/api/applicants', formData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        ...formData.getHeaders()
      }
    });
    
    console.log('✅ Create applicant response:', createResponse.data);
    const applicantId = createResponse.data.data.id;
    
    // Now test updating the applicant with a new resume
    console.log('📤 Testing update applicant with new resume...');
    
    const updateFormData = new FormData();
    updateFormData.append('name', 'Test Resume Upload User Updated');
    updateFormData.append('email', 'test-resume@example.com');
    updateFormData.append('phone', '1234567890');
    updateFormData.append('status', 'reviewed');
    updateFormData.append('jobIds', '1');
    
    // Create a new test file for update
    const updateTestFilePath = path.join(__dirname, 'test-resume-updated.pdf');
    const updateTestFileContent = Buffer.from('This is an UPDATED test PDF file content for resume upload testing');
    fs.writeFileSync(updateTestFilePath, updateTestFileContent);
    
    updateFormData.append('resume', fs.createReadStream(updateTestFilePath), {
      filename: 'test-resume-updated.pdf',
      contentType: 'application/pdf'
    });
    
    const updateResponse = await axios.put(`http://localhost:5000/api/applicants/${applicantId}`, updateFormData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        ...updateFormData.getHeaders()
      }
    });
    
    console.log('✅ Update applicant response:', updateResponse.data);
    
    // Verify the resume was saved by getting the applicant
    console.log('🔍 Verifying resume was saved...');
    
    const getResponse = await axios.get(`http://localhost:5000/api/applicants/${applicantId}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('📋 Applicant data:', {
      id: getResponse.data.data.id,
      name: getResponse.data.data.name,
      resume: getResponse.data.data.resume
    });
    
    if (getResponse.data.data.resume) {
      console.log('✅ SUCCESS: Resume field is populated:', getResponse.data.data.resume);
      
      // Check if the file exists in uploads directory (one level up from server)
      const uploadedFilePath = path.join(__dirname, '..', 'uploads', getResponse.data.data.resume);
      if (fs.existsSync(uploadedFilePath)) {
        console.log('✅ SUCCESS: Resume file exists in uploads directory');
      } else {
        console.log('❌ ERROR: Resume file not found in uploads directory');
      }
    } else {
      console.log('❌ ERROR: Resume field is empty or null');
    }
    
    // Clean up test files
    fs.unlinkSync(testFilePath);
    fs.unlinkSync(updateTestFilePath);
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
    
    // Clean up test files even on error
    try {
      fs.unlinkSync(testFilePath);
      fs.unlinkSync(path.join(__dirname, 'test-resume-updated.pdf'));
    } catch (cleanupError) {
      // Ignore cleanup errors
    }
  }
}

// Run the test
testResumeUpload();
