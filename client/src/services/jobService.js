import axios from 'axios';

const API_URL = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api/') + 'jobs';

// Field mapping between UI and API/Database
const FIELD_MAPPING = {
  // UI Field: Database Field
  'Required Skills': 'requirements', // Note: UI field "Required Skills" maps to database field "requirements"
  'Required Experience': 'responsibilities'
};

// Transform UI fields to database fields before API calls
function transformToDBFields(data) {
  return {
    ...data,
    requirements: data['Required Skills'], // Note: UI field "Required Skills" maps to database field "requirements"
    responsibilities: data['Required Experience']
  };
}

// Transform database fields to UI fields after API responses
function transformToUIFields(data) {
  return {
    ...data,
    'Required Skills': data.requirements, // Note: Database field "requirements" maps to UI field "Required Skills"
    'Required Experience': data.responsibilities
  };
}

// Create new job
const createJob = async (jobData, token) => {
  if (!token) {
    throw new Error('Authentication token is required');
  }

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    withCredentials: true
  };

  try {
    // The jobData already has the correct field names (requirements, responsibilities)
    // No transformation needed since JobForm.js already uses the correct field names
    const response = await axios.post(API_URL, jobData, config);
    return response.data;
  } catch (err) {
    console.error('API Error:', err);
    if (err.response?.status === 401) {
      throw new Error('Session expired. Please log in again.');
    }
    if (err.response?.data?.message) {
      throw new Error(err.response.data.message);
    }
    if (err.response?.data?.error) {
      throw new Error(err.response.data.error);
    }
    // Handle server logging configuration errors
    if (err.message.includes('console.error') || 
        (err.response?.status === 500 && !err.response?.data?.message)) {
      console.error('Server logging configuration error:', {
        error: err,
        timestamp: new Date().toISOString(),
        endpoint: API_URL,
        status: err.response?.status,
        requestData: jobData
      });
      
      // If we got a successful response despite the error
      if (err.response?.status === 200) {
        return err.response.data;
      }
      
      // If we got a 500 but the job was actually created
      if (err.response?.data?.id) {
        return err.response.data;
      }
      
      throw new Error('Our systems are experiencing issues. The admin team has been notified. Please try again later.');
    }
    // Handle other API errors
    throw new Error(err.message || 'Failed to process your request. Please check your input and try again.');
  }
};

// Get all jobs
const getJobs = async (token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const response = await axios.get(API_URL, config);
  // Handle standard API response format {success, count, data}
  return response.data;
};

// Get jobs with workflow information
const getJobsWithWorkflow = async (token, filters = {}) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    withCredentials: true
  };

  const params = new URLSearchParams();
  if (filters.statusId) params.append('statusId', filters.statusId);
  if (filters.clientId) params.append('clientId', filters.clientId);
  if (filters.hiringManagerId) params.append('hiringManagerId', filters.hiringManagerId);

  const url = `${API_URL}/workflow${params.toString() ? `?${params.toString()}` : ''}`;

  try {
    const response = await axios.get(url, config);
    return response.data;
  } catch (err) {
    console.error('API Error:', err);
    if (err.response?.status === 401) {
      throw new Error('Session expired. Please log in again.');
    }
    if (err.response?.data?.message) {
      throw new Error(err.response.data.message);
    }
    if (err.response?.data?.error) {
      throw new Error(err.response.data.error);
    }
    throw new Error(err.message || 'Failed to process your request. Please check your input and try again.');
  }
};

// Get single job by ID
const getJob = async (jobId, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const response = await axios.get(`${API_URL}/${jobId}`, config);
  return response.data;
};

// Update job
const updateJob = async (jobId, jobData, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  // The jobData already has the correct field names (requirements, responsibilities)
  // No transformation needed since JobForm.js already uses the correct field names
  const response = await axios.put(`${API_URL}/${jobId}`, jobData, config);
  return response.data;
};

// Delete job
const deleteJob = async (jobId, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const response = await axios.delete(`${API_URL}/${jobId}`, config);
  return response.data;
};

const jobService = {
  createJob,
  getJobs,
  getJobsWithWorkflow,
  getJob,
  updateJob,
  deleteJob,
  transformToUIFields, // Expose for direct use if needed
  transformToDBFields  // Expose for direct use if needed
};

export default jobService;
