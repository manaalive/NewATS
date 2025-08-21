import axios from 'axios';
import authHeader from './authHeader';

const API_URL = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api/');

const getAllUsers = async (token) => {
  try {
    const response = await axios.get(`${API_URL}users`, { 
      headers: authHeader(token) 
    });
    // Handle both direct array response and wrapped response formats
    const users = Array.isArray(response.data) ? 
      response.data : 
      (response.data.data || []);
    // Return all users since User model doesn't have isActive field
    return users;
  } catch (error) {
    console.error('Error fetching users:', {
      message: error.message,
      response: error.response?.data,
      stack: error.stack
    });
    return []; // Return empty array instead of throwing error
  }
};

const getRecruiters = async (token) => {
  try {
    const headers = authHeader(token);
    console.log('Making recruiters request with headers:', headers);
    const response = await axios.get(`${API_URL}users/recruiters`, {
      headers: headers
    });
    console.log('Recruiters API response:', response.data);
    return Array.isArray(response.data) ? 
      response.data : 
      (response.data.data || []);
  } catch (error) {
    console.error('Error fetching recruiters:', {
      message: error.message,
      response: error.response?.data,
      stack: error.stack
    });
    return [];
  }
};

export default {
  getAllUsers,
  getRecruiters
};
