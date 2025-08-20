import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { CRUDTemplate } from './shared/CRUDTemplate';
import {
  TextField,
  Typography,
  Button,
  Box,
  FormHelperText,
  MenuItem,
  CircularProgress,
  Alert,
  Snackbar,
  Chip
} from '@mui/material';
import jobService from '../services/jobService';
import applicantService from '../services/applicantService';

const statusOptions = [
  { value: 'new', label: 'New', color: 'default' },
  { value: 'reviewed', label: 'Reviewed', color: 'info' },
  { value: 'interview', label: 'Interview', color: 'warning' },
  { value: 'hired', label: 'Hired', color: 'success' },
  { value: 'rejected', label: 'Rejected', color: 'error' }
];

function ApplicantForm() {
  const { token } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    job: '',
    status: 'new',
    resume: null
  });

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const [errors, setErrors] = useState({
    name: null,
    email: null,
    phone: null,
    job: null,
    resume: null
  });

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const jobs = await jobService.getJobs(token);
        setJobs(jobs);
      } catch (err) {
        console.error('Error fetching jobs:', err);
        setError('Failed to load jobs');
      } finally {
        setJobsLoading(false);
      }
    };

    const fetchApplicant = async () => {
      try {
        const response = await applicantService.getApplicant(id, token);
        const applicant = response.data;
        setFormData({
          name: applicant.name,
          email: applicant.email,
          phone: applicant.phone,
          job: applicant.job?.id || applicant.job || '',
          status: applicant.status,
          resume: null
        });
      } catch (err) {
        console.error('Error fetching applicant:', err);
        setError('Failed to load applicant data');
      }
    };

    fetchJobs();
    if (isEditMode) {
      fetchApplicant();
    }
  }, [id, isEditMode, token]);

  const validateField = (fieldName, value) => {
    const newErrors = {...errors};
    
    switch(fieldName) {
      case 'name':
        newErrors.name = !value || (typeof value === 'string' && !value.trim()) ? 
          'Name is required' : null;
        break;
      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        newErrors.email = !value || (typeof value === 'string' && !value.trim()) ? 
          'Email is required' : 
          !emailRegex.test(value) ? 'Invalid email format' : null;
        break;
      case 'phone':
        const phoneValue = value?.toString?.() || '';
        newErrors.phone = !phoneValue.trim() ? 'Phone number is required' : null;
        break;
      case 'job':
        newErrors.job = !value ? 'Job is required' : null;
        break;
      case 'resume':
        newErrors.resume = !value && !isEditMode ? 'Resume is required' : null;
        break;
      default:
        break;
    }
    
    setErrors(newErrors);
    return !newErrors[fieldName];
  };

  const validateForm = () => {
    validateField('name', formData.name);
    validateField('email', formData.email);
    validateField('phone', formData.phone);
    validateField('job', formData.job);
    validateField('resume', formData.resume);
    
    return Object.values(errors).every(err => !err);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      console.error('Validation failed:', errors);
      return;
    }
    
    const requiredFields = ['name', 'email', 'phone', 'job'];
    const missingFields = requiredFields.filter(field => !formData[field]?.trim());
    
    if (missingFields.length > 0) {
      console.error('Missing required fields:', missingFields);
      setError(`Please fill in all required fields: ${missingFields.join(', ')}`);
      return;
    }
    
    if (!isEditMode && !formData.resume) {
      console.error('Resume is required for new applicants');
      setError('Please upload a resume');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      const applicantData = new FormData();
      for (let [key, value] of Object.entries(formData)) {
        if (value !== null && value !== undefined && value !== '') {
          applicantData.append(key, value);
        }
      }

      if (isEditMode) {
        await applicantService.updateApplicant(id, applicantData, token);
      } else {
        await applicantService.createApplicant(formData.job, applicantData, token);
      }
      
      setSuccess(true);
      setTimeout(() => navigate('/applicants'), 2000);
    } catch (err) {
      console.error('Error saving applicant:', err);
      setError(err.response?.data?.message || 'Failed to save applicant');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    setFormData({...formData, resume: e.target.files[0]});
  };

  const handleCloseSnackbar = () => {
    setSuccess(false);
    setError(null);
  };

  return (
    <CRUDTemplate
      title={isEditMode ? "Edit Applicant" : "Add Applicant"}
      onSave={handleSubmit}
      saveButtonProps={{
        disabled: loading || jobsLoading,
        startIcon: loading ? <CircularProgress size={20} /> : null
      }}
    >
      <Snackbar
        open={success}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity="success" sx={{ width: '100%' }}>
          Applicant {isEditMode ? 'updated' : 'added'} successfully!
        </Alert>
      </Snackbar>
      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>

      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Basic Information
        </Typography>
        <TextField
          label="Full Name"
          value={formData.name}
          onChange={(e) => {
            setFormData({...formData, name: e.target.value});
            validateField('name', e.target.value);
          }}
          error={Boolean(errors.name)}
          helperText={errors.name}
          fullWidth
          sx={{ mb: 2 }}
        />
        <TextField
          label="Email"
          type="email"
          value={formData.email}
          onChange={(e) => {
            setFormData({...formData, email: e.target.value});
            validateField('email', e.target.value);
          }}
          error={Boolean(errors.email)}
          helperText={errors.email}
          fullWidth
          sx={{ mb: 2 }}
        />
        <TextField
          label="Phone"
          value={formData.phone}
          onChange={(e) => {
            setFormData({...formData, phone: e.target.value});
            validateField('phone', e.target.value);
          }}
          error={Boolean(errors.phone)}
          helperText={errors.phone}
          fullWidth
          sx={{ mb: 2 }}
        />
      </Box>

      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Job & Status
        </Typography>
        <TextField
          select
          label="Job"
          value={formData.job}
          onChange={(e) => {
            setFormData({...formData, job: e.target.value});
            validateField('job', e.target.value);
          }}
          error={Boolean(errors.job)}
          helperText={errors.job}
          fullWidth
          sx={{ mb: 2 }}
        >
          <MenuItem value="">
            <em>Select a job</em>
          </MenuItem>
          {jobs.map(job => (
            <MenuItem key={job.id} value={job.id}>
              {job.title || 'Untitled Job'}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="Status"
          value={formData.status}
          onChange={(e) => setFormData({...formData, status: e.target.value})}
          fullWidth
          sx={{ mb: 2 }}
        >
          {statusOptions.map(option => (
            <MenuItem key={option.value} value={option.value}>
              <Chip 
                label={option.label} 
                color={option.color} 
                size="small"
                sx={{ mr: 1 }}
              />
            </MenuItem>
          ))}
        </TextField>
      </Box>

      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Resume
        </Typography>
        <Button
          variant="outlined"
          component="label"
          fullWidth
        >
          Upload Resume
          <input
            type="file"
            hidden
            onChange={handleFileChange}
            accept=".pdf,.doc,.docx"
          />
        </Button>
        {formData.resume && (
          <Typography variant="body2" sx={{ mt: 1 }}>
            Selected file: {formData.resume.name}
          </Typography>
        )}
        {errors.resume && (
          <FormHelperText error sx={{ mt: 1 }}>
            {errors.resume}
          </FormHelperText>
        )}
      </Box>
    </CRUDTemplate>
  );
}

export default ApplicantForm;
