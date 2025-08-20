import axios from 'axios';

const API_URL = '/api/applicants';
//const API_URL = process.env.REACT_APP_API_URL +  'applicants';

// Get all applicants (optionally filtered by jobId)
const getApplicants = async (token, jobId = null) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    withCredentials: true
  };

  const url = jobId ? `${API_URL}?jobId=${jobId}` : API_URL;
  
  try {
    const response = await axios.get(url, config);
    return response.data;
  } catch (err) {
    handleApiError(err);
  }
};

// Get single applicant
const getApplicant = async (applicantId, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    withCredentials: true
  };

  try {
    const response = await axios.get(`${API_URL}/${applicantId}`, config);
    return response.data;
  } catch (err) {
    handleApiError(err);
  }
};

// Create new applicant
const createApplicant = async (applicantData, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'multipart/form-data'
    },
    withCredentials: true
  };

  try {
    const response = await axios.post(API_URL, applicantData, config);
    return response.data;
  } catch (err) {
    handleApiError(err);
  }
};

// Update applicant
const updateApplicant = async (applicantId, applicantData, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'multipart/form-data'
    },
    withCredentials: true
  };

  try {
    const response = await axios.put(`${API_URL}/${applicantId}`, applicantData, config);
    return response.data;
  } catch (err) {
    handleApiError(err);
  }
};

// Delete applicant
const deleteApplicant = async (applicantId, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    withCredentials: true
  };

  try {
    const response = await axios.delete(`${API_URL}/${applicantId}`, config);
    return response.data;
  } catch (err) {
    handleApiError(err);
  }
};

// Add note to applicant
const addNote = async (applicantId, noteText, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    withCredentials: true
  };

  try {
    const response = await axios.post(
      `${API_URL}/${applicantId}/notes`,
      { text: noteText },
      config
    );
    return response.data;
  } catch (err) {
    handleApiError(err);
  }
};

// Get applicants with workflow information
const getApplicantsWithWorkflow = async (token, filters = {}) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    withCredentials: true
  };

  const params = new URLSearchParams();
  if (filters.jobId) params.append('jobId', filters.jobId);
  if (filters.stageId) params.append('stageId', filters.stageId);
  if (filters.status) params.append('status', filters.status);

  const url = `${API_URL}/workflow${params.toString() ? `?${params.toString()}` : ''}`;

  try {
    const response = await axios.get(url, config);
    return response.data;
  } catch (err) {
    handleApiError(err);
  }
};

// Get applicant workflow status
const getApplicantWorkflow = async (applicantId, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    withCredentials: true
  };

  try {
    const response = await axios.get(`${API_URL}/${applicantId}/workflow`, config);
    return response.data;
  } catch (err) {
    handleApiError(err);
  }
};

// Update applicant workflow stage
const updateApplicantWorkflowStage = async (applicantId, applicationId, stageId, notes, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    withCredentials: true
  };

  try {
    const response = await axios.put(
      `${API_URL}/${applicantId}/workflow/${applicationId}/stage`,
      { stageId, notes },
      config
    );
    return response.data;
  } catch (err) {
    handleApiError(err);
  }
};

// Create application for existing applicant
const createApplicationForApplicant = async (applicantId, jobId, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    withCredentials: true
  };

  try {
    const response = await axios.post(`${API_URL}/${applicantId}/apply/${jobId}`, {}, config);
    return response.data;
  } catch (err) {
    handleApiError(err);
  }
};

// Handle API errors consistently
  const handleApiError = (err) => {
    console.error('API Error:', err);
    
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
    
    throw new Error(err.message || 'Failed to process your request. Please try again later.');
  };

const applicantService = {
  getApplicants,
  getApplicant,
  createApplicant,
  updateApplicant,
  deleteApplicant,
  addNote,
  getApplicantsWithWorkflow,
  getApplicantWorkflow,
  updateApplicantWorkflowStage,
  createApplicationForApplicant
};

export default applicantService;
