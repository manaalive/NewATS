import axios from 'axios';

const API_URL = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api/') + 'id-generation';

// Generate unique ID for different entity types
const generateUniqueId = async (entityType, token) => {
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
    const response = await axios.post(`${API_URL}/generate`, { entityType }, config);
    return response.data;
  } catch (err) {
    console.error('ID Generation API Error:', err);
    if (err.response?.status === 401) {
      throw new Error('Session expired. Please log in again.');
    }
    if (err.response?.data?.message) {
      throw new Error(err.response.data.message);
    }
    throw new Error('Failed to generate unique ID. Please try again.');
  }
};

const idGenerationService = {
  generateUniqueId
};

export default idGenerationService;
