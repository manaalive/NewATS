import axios from 'axios';
import authHeader from './authHeader';

const API_URL = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api/') + 'currencies';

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
      message: error.response.data.message || error.response.data.error || 'Request failed',
      status: error.response.status,
      data: error.response.data
    };
  }
  return {
    success: false,
    message: error.message || 'Network error'
  };
};

const getAll = async () => {
  try {
    console.log('Fetching currencies from:', API_URL);
    const response = await axios.get(API_URL, { 
      headers: authHeader() 
    });
    console.log('Currencies response:', response.data);
    
    // PostgreSQL controller returns: { success: true, count: X, data: [...] }
    if (response.data && response.data.success && Array.isArray(response.data.data)) {
      return response.data.data; // PostgreSQL format
    } else if (Array.isArray(response.data?.data)) {
      return response.data.data; // advancedResults format
    } else if (Array.isArray(response.data)) {
      return response.data; // direct array response
    }
    return [];
  } catch (error) {
    console.error('Error fetching currencies:', error);
    throw error; // Let the calling code handle the error
  }
};

const get = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/${id}`, { 
      headers: authHeader() 
    });
    return handleResponse(response);
  } catch (error) {
    return handleError(error);
  }
};

const create = async (data) => {
  try {
    console.log('Creating currency with:', data);
    const response = await axios.post(API_URL, data, { 
      headers: { 
        ...authHeader(),
        'Content-Type': 'application/json'
      } 
    });
    console.log('Create response:', response.data);
    return handleResponse(response);
  } catch (error) {
    console.error('Create error:', error);
    throw error; // Let the calling code handle the error
  }
};

const update = async (id, data) => {
  try {
    console.log('Updating currency with ID:', id, 'data:', data);
    const response = await axios.put(`${API_URL}/${id}`, data, { 
      headers: { 
        ...authHeader(),
        'Content-Type': 'application/json'
      } 
    });
    console.log('Update response:', response.data);
    return handleResponse(response);
  } catch (error) {
    console.error('Update error:', error);
    throw error; // Let the calling code handle the error
  }
};

const remove = async (id) => {
  try {
    console.log('Deleting currency with ID:', id);
    const response = await axios.delete(`${API_URL}/${id}`, { 
      headers: { 
        ...authHeader(),
        'Content-Type': 'application/json'
      } 
    });
    console.log('Delete response:', response.data);
    return handleResponse(response);
  } catch (error) {
    console.error('Delete error:', error);
    throw error; // Let the calling code handle the error
  }
};

export default {
  getAll,
  get,
  create,
  update,
  remove
};
