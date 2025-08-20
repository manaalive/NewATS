import axios from 'axios';

//const API_URL = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api/') + 'jobstatuses';
const API_URL = process.env.REACT_APP_API_URL + 'jobstatuses';
const handleResponse = (response) => {
  if (response.data && response.data.success !== undefined) {
    return response.data;
  }
  return { 
    success: true,
    data: response.data 
  };
};

const handleError = (error) => {
  if (error.response) {
    return {
      success: false,
      message: error.response.data.message || 'Request failed',
      status: error.response.status
    };
  }
  return {
    success: false,
    message: error.message || 'Network error'
  };
};

const getJobStatuses = async (token) => {
  try {
    const response = await axios.get(API_URL, { 
      headers: { Authorization: `Bearer ${token}` } 
    });
    return handleResponse(response);
  } catch (error) {
    return handleError(error);
  }
};

const getJobStatus = async (id, token) => {
  try {
    const response = await axios.get(`${API_URL}/${id}`, { 
      headers: { Authorization: `Bearer ${token}` } 
    });
    return handleResponse(response);
  } catch (error) {
    return handleError(error);
  }
};

const createJobStatus = async (name, description, isActive, token) => {
  try {
    console.log('Creating job status with:', { name, description, isActive });
    const response = await axios.post(API_URL, 
      { 
        name, 
        description, 
        isActive: Boolean(isActive) // Ensure boolean value
      }, 
      { 
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        } 
      }
    );
    console.log('Create response:', response.data);
    return handleResponse(response);
  } catch (error) {
    return handleError(error);
  }
};

const updateJobStatus = async (id, name, description, isActive, token) => {
  try {
    console.log('Making update request to:', `${API_URL}/${id}`);
    const payload = { 
      name, 
      description, 
      isActive 
    };
    console.log('Request payload:', payload);
    
    const config = {
      headers: { 
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    };
    
    const response = await axios.put(`${API_URL}/${id}`, payload, config);
    console.log('Update response:', response.data);
    return handleResponse(response);
  } catch (error) {
    console.error('Update error:', error.response?.data || error.message);
    return handleError(error);
  }
};

const deleteJobStatus = async (id, token) => {
  try {
    console.log('Deleting job status with ID:', id);
    const response = await axios.delete(`${API_URL}/${id}`, { 
      headers: { 
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      } 
    });
    console.log('Delete response:', response.data);
    return handleResponse(response);
  } catch (error) {
    console.error('Delete error:', error.response?.data || error.message);
    return handleError(error);
  }
};

export default {
  getJobStatuses,
  getJobStatus,
  createJobStatus,
  updateJobStatus,
  deleteJobStatus
};
