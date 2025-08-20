import axios from 'axios';
import authHeader from './authHeader';

const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const API_URL = `${baseUrl.replace(/\/+$/, '')}/priorities`;

const getPriorities = async (token) => {
  if (!token) {
    console.warn('No token provided to getPriorities');
    return [];
  }

  try {
    const response = await axios.get(API_URL, { 
      headers: authHeader(token),
      validateStatus: (status) => status < 500
    });

    if (response.status === 401) {
      console.warn('Unauthorized request for priorities');
      return [];
    }

    // Handle different response formats
    if (Array.isArray(response.data)) {
      return response.data;
    } else if (response.data && Array.isArray(response.data.data)) {
      return response.data.data;
    }
    return [];
  } catch (error) {
    console.error('Error fetching priorities:', error);
    if (error.response?.status === 401) {
      return [];
    }
    throw error;
  }
};

const createPriority = async (data, token) => {
  try {
    console.log('Creating priority with data:', data);
    const response = await axios.post(API_URL, data, {
      headers: authHeader(token)
    });
    return response.data;
  } catch (error) {
    console.error('Error creating priority:', error);
    console.error('Error response:', error.response?.data);
    throw error;
  }
};

const updatePriority = async (id, data, token) => {
  try {
    const response = await axios.put(`${API_URL}/${id}`, data, {
      headers: authHeader(token)
    });
    return response.data;
  } catch (error) {
    console.error('Error updating priority:', error);
    throw error;
  }
};

const deletePriority = async (id, token) => {
  try {
    const response = await axios.delete(`${API_URL}/${id}`, {
      headers: authHeader(token)
    });
    return response.data;
  } catch (error) {
    console.error('Error deleting priority:', error);
    throw error;
  }
};

export default {
  getPriorities,
  createPriority,
  updatePriority,
  deletePriority
};
