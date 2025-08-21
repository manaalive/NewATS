import axios from 'axios';
import authHeader from './authHeader';

const API_URL = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api/') + 'leads/';

const createLead = async (leadData) => {
  const response = await axios.post(API_URL, leadData, { headers: authHeader() });
  return response.data;
};

const getLeads = async (params = {}) => {
  const response = await axios.get(API_URL, { 
    headers: authHeader(),
    params
  });
  return response.data;
};

const getLead = async (leadId) => {
  const response = await axios.get(API_URL + leadId, { headers: authHeader() });
  return response.data;
};

const updateLead = async (leadId, leadData) => {
  const response = await axios.put(API_URL + leadId, leadData, { headers: authHeader() });
  return response.data;
};

const deleteLead = async (leadId) => {
  const response = await axios.delete(API_URL + leadId, { headers: authHeader() });
  return response.data;
};

export {
  createLead,
  getLeads,
  getLead,
  updateLead,
  deleteLead
};

export default {
  createLead,
  getLeads,
  getLead,
  updateLead,
  deleteLead
};
