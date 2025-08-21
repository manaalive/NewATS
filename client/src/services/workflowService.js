import axios from 'axios';

const API_URL = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api/') + 'workflow';

// Get all workflow stages
const getStages = async (token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    withCredentials: true
  };

  try {
    const response = await axios.get(`${API_URL}/stages`, config);
    return response.data;
  } catch (err) {
    handleApiError(err);
  }
};

// Create new workflow stage
const createStage = async (stageData, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    withCredentials: true
  };

  try {
    const response = await axios.post(`${API_URL}/stages`, stageData, config);
    return response.data;
  } catch (err) {
    handleApiError(err);
  }
};

// Update workflow stage
const updateStage = async (stageId, stageData, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    withCredentials: true
  };

  try {
    const response = await axios.put(`${API_URL}/stages/${stageId}`, stageData, config);
    return response.data;
  } catch (err) {
    handleApiError(err);
  }
};

// Delete workflow stage
const deleteStage = async (stageId, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    withCredentials: true
  };

  try {
    const response = await axios.delete(`${API_URL}/stages/${stageId}`, config);
    return response.data;
  } catch (err) {
    handleApiError(err);
  }
};

// Get workflow analytics
const getAnalytics = async (token, filters = {}) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    withCredentials: true
  };

  const params = new URLSearchParams();
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);
  if (filters.jobId) params.append('jobId', filters.jobId);

  const url = `${API_URL}/analytics${params.toString() ? `?${params.toString()}` : ''}`;

  try {
    const response = await axios.get(url, config);
    return response.data;
  } catch (err) {
    handleApiError(err);
  }
};

// Get job pipeline
const getJobPipeline = async (jobId, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    withCredentials: true
  };

  try {
    const response = await axios.get(`${API_URL}/pipeline/${jobId}`, config);
    return response.data;
  } catch (err) {
    handleApiError(err);
  }
};

// Get stage statistics
const getStageStats = async (stageId, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    withCredentials: true
  };

  try {
    const response = await axios.get(`${API_URL}/stages/${stageId}/stats`, config);
    return response.data;
  } catch (err) {
    handleApiError(err);
  }
};

// Handle API errors consistently
const handleApiError = (err) => {
  console.error('Workflow API Error:', err);
  
  if (err.response?.status === 401) {
    throw new Error('Session expired. Please log in again.');
  }
  
  // Handle validation errors
  if (err.response?.status === 400 && err.response.data?.errors) {
    const errorMessages = err.response.data.errors.map(e => e.msg || e.message);
    throw new Error(`Validation failed: ${errorMessages.join(', ')}`);
  }
  
  if (err.response?.data?.message) {
    throw new Error(err.response.data.message);
  }
  
  if (err.response?.data?.error) {
    throw new Error(err.response.data.error);
  }
  
  throw new Error(err.message || 'Failed to process workflow request. Please try again later.');
};

const workflowService = {
  getStages,
  createStage,
  updateStage,
  deleteStage,
  getAnalytics,
  getJobPipeline,
  getStageStats
};

export default workflowService;
