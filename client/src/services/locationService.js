import axios from 'axios';
import authHeader from './authHeader';

// Ensure base URL doesn't end with slash and endpoint starts with slash
const API_BASE = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
const API_URL = `${API_BASE}/joblocations`;

const getAllLocations = async (params = {}) => {
  const response = await axios.get(API_URL, { 
    headers: authHeader(),
    params
  });
  return response.data;
};

const getLocation = async (id) => {
  const response = await axios.get(`${API_URL}/${id}`, { 
    headers: authHeader() 
  });
  return response.data;
};

const createLocation = async (locationData) => {
  const response = await axios.post(API_URL, locationData, { 
    headers: authHeader() 
  });
  return response.data;
};

const updateLocation = async (id, locationData) => {
  const response = await axios.put(`${API_URL}/${id}`, locationData, { 
    headers: authHeader() 
  });
  return response.data;
};

const deleteLocation = async (id) => {
  const response = await axios.delete(`${API_URL}/${id}`, { 
    headers: authHeader() 
  });
  return response.data;
};

export default {
  getAllLocations,
  getLocation,
  createLocation,
  updateLocation,
  deleteLocation
};
