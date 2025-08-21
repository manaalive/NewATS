import axios from 'axios';

const API_URL = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api/') + 'clients';

// Get all clients
const getClients = async (token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  try {
    const response = await axios.get(API_URL, config);
    console.log('Fetched clients:', response.data);
    // Handle both direct array and nested data array responses
    return Array.isArray(response.data) ? response.data : 
           response.data?.data || [];
  } catch (error) {
    console.error('Error fetching clients:', error.response?.data || error.message);
    throw error;
  }
};

// Create new client
const createClient = async (clientData, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  try {
    console.log('Creating client with data:', clientData);
    const response = await axios.post(API_URL, clientData, config);
    console.log('Client creation response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error creating client:', error.response?.data || error.message);
    throw error;
  }
};

// Update client
const updateClient = async (clientId, clientData, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  try {
    console.log('Updating client with data:', clientData);
    const response = await axios.put(`${API_URL}/${clientId}`, clientData, config);
    console.log('Client update response:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error updating client:', error.response?.data || error.message);
    throw error;
  }
};

// Get end clients for a specific client (MSP/SI)
const getEndClients = async (clientId, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  try {
    const response = await axios.get(`${API_URL}/${clientId}`, config);
    console.log('Fetched client with end clients:', response.data);
    
    // Extract end clients from the client data
    const clientData = response.data?.data || response.data;
    return clientData?.endClients || [];
  } catch (error) {
    console.error('Error fetching end clients:', error.response?.data || error.message);
    throw error;
  }
};

// Get available end clients (clients with type 'End Client')
const getAvailableEndClients = async (token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  try {
    const response = await axios.get(`${API_URL}/available-end-clients`, config);
    console.log('Fetched available end clients:', response.data);
    return response.data?.data || [];
  } catch (error) {
    console.error('Error fetching available end clients:', error.response?.data || error.message);
    throw error;
  }
};

const clientService = {
  getClients,
  createClient,
  updateClient,
  getEndClients,
  getAvailableEndClients
};

export default clientService;
