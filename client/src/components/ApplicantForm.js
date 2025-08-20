import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { toast } from 'react-toastify';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  MenuItem,
  CircularProgress,
  Divider,
  TextareaAutosize,
  FormControl,
  InputLabel,
  Select,
  Autocomplete,
  Chip
} from '@mui/material';
import applicantService from '../services/applicantService';
import currencyService from '../services/currencyService';
import payRateTypeService from '../services/payRateTypeService';
import locationService from '../services/locationService';
import jobService from '../services/jobService';
import idGenerationService from '../services/idGenerationService';
import FourColumnBlock from './shared/FourColumnBlock';
import TwoColumnBlock from './shared/TwoColumnBlock';
import SingleColumnBlock from './shared/SingleColumnBlock';

const workAuthorizationStatuses = [
  { value: 'authorized', label: 'Authorized to work' },
  { value: 'visa_required', label: 'Visa required' },
  { value: 'citizen', label: 'US Citizen' },
  { value: 'permanent_resident', label: 'Permanent Resident' }
];

const applicationStatuses = [
  { value: 'new', label: 'New' },
  { value: 'reviewed', label: 'Reviewed' },
  { value: 'interview', label: 'Interview' },
  { value: 'hired', label: 'Hired' },
  { value: 'rejected', label: 'Rejected' }
];

function ApplicantForm() {
  const { token } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);

  const [formData, setFormData] = useState({
    // Personal & Contact Information
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    socialMediaLink: '',
    
    // Demographics & Identification
    uniqueId: '',
    location: '',
    dateOfBirth: '',
    ssnLastFour: '',
    driversLicense: '',
    
    // Application & Compensation
    tagToJobIds: [],
    expectedPayRate: '',
    payRateType: '',
    currency: '',
    source: '',
    resume: null,
    
    // Status & Authorization
    workAuthorizationStatus: '',
    applicationStatus: '',
    
    // Professional History & Notes
    candidateEmployerDetails: '',
    notesComments: ''
  });

  const [locations, setLocations] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [payRateTypes, setPayRateTypes] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [errors, setErrors] = useState({});


  // Fetch data on mount
  useEffect(() => {
    let isMounted = true;
    
    const fetchData = async () => {
      try {
        setDataLoading(true);
        
        // Fetch data with individual error handling for each API
        const dataPromises = [
          locationService.getAllLocations().catch(err => {
            console.warn('Could not fetch locations (permission denied):', err.message);
            return null;
          }),
          currencyService.getAll(token).catch(err => {
            console.warn('Could not fetch currencies (permission denied):', err.message);
            return null;
          }),
          payRateTypeService.getAll(token).catch(err => {
            console.warn('Could not fetch pay rate types (permission denied):', err.message);
            return null;
          }),
          jobService.getJobs(token).catch(err => {
            console.warn('Could not fetch jobs (permission denied):', err.message);
            return null;
          })
        ];
        
        const [locationsData, currenciesData, payRateTypesData, jobsData] = await Promise.all(dataPromises);
        
        if (isMounted) {
          // Handle locations
          if (locationsData?.data) {
            setLocations(locationsData.data);
          }
          
          // Handle currencies
          if (Array.isArray(currenciesData)) {
            console.log('Setting currencies:', currenciesData);
            setCurrencies(currenciesData);
          }
          
          // Handle pay rate types
          if (Array.isArray(payRateTypesData)) {
            console.log('Setting pay rate types:', payRateTypesData);
            setPayRateTypes(payRateTypesData);
          }
          
          // Handle jobs
          if (jobsData?.data) {
            setJobs(jobsData.data);
          }
        }
      } catch (err) {
        if (isMounted) {
          console.error('Error fetching data:', err);
          // Don't show error for permission issues, just log them
          if (!err.message.includes('403') && !err.message.includes('Forbidden')) {
            toast.error('Failed to load some form data. Some features may be limited.');
          }
        }
      } finally {
        if (isMounted) {
          setDataLoading(false);
        }
      }
    };

    fetchData();
    return () => { isMounted = false };
  }, [token]);

  // Generate unique ID only once when first attempting to save
  const generateUniqueIdForSubmission = async () => {
    try {
      const response = await idGenerationService.generateUniqueId('applicant', token);
      const generatedId = response.data.id;
      
      // Store the generated ID in form data so it persists across page reloads
      setFormData(prev => ({
        ...prev,
        uniqueId: generatedId
      }));
      
      return generatedId;
    } catch (error) {
      console.error('Error generating unique ID:', error);
      throw new Error('Failed to generate unique ID. Please try again.');
    }
  };

  // Fetch applicant when in edit mode
  useEffect(() => {
    if (!isEditMode || !token) return;
    let isMounted = true;

    const fetchApplicant = async () => {
      try {
        const response = await applicantService.getApplicant(id, token);
        
        if (!isMounted || !response?.data) return;

        const applicant = response.data;
        
        setFormData({
          firstName: applicant.name?.split(' ')[0] || '',
          lastName: applicant.name?.split(' ').slice(1).join(' ') || '',
          email: applicant.email || '',
          phone: applicant.phone || '',
          socialMediaLink: applicant.socialMediaLinks?.[0]?.url || '',
          uniqueId: applicant.uniqueId || '',
          location: applicant.location?.id || applicant.location || '',
          dateOfBirth: applicant.dateOfBirth ? applicant.dateOfBirth.split('T')[0] : '',
          ssnLastFour: applicant.ssn || '',
          driversLicense: applicant.driversLicense || '',
          tagToJobIds: applicant.jobs?.map(j => j.id || j) || [],
          expectedPayRate: applicant.expectedPay || '',
          payRateType: applicant.payRateType?.id || applicant.payRateType || '',
          currency: applicant.currency?.id || applicant.currency || '',
          source: applicant.source || '',
          resume: null, // This should only be a File object when user selects a new file
          existingResumeFilename: applicant.resume || null,
          workAuthorizationStatus: applicant.workAuthorizationStatus || '',
          applicationStatus: applicant.status || 'new',
          candidateEmployerDetails: applicant.candidateEmployerDetails || '',
          notesComments: applicant.notesComments || ''
        });
      } catch (err) {
        if (isMounted) {
          toast.error('Failed to load applicant data');
        }
      }
    };

    fetchApplicant();
    return () => { isMounted = false };
  }, [id, isEditMode, token]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const handleFileChange = (e) => {
    if (e.target && e.target.files && e.target.files[0]) {
      setFormData(prev => ({
        ...prev,
        resume: e.target.files[0]
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.firstName?.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName?.trim()) newErrors.lastName = 'Last name is required';
    if (!formData.email?.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Invalid email format';
    if (!formData.phone?.trim()) newErrors.phone = 'Phone is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      toast.error('Please fix validation errors');
      return;
    }
    
    try {
      setLoading(true);
      
      const applicantData = new FormData();
      
      // Combine first and last name
      const fullName = `${formData.firstName?.trim()} ${formData.lastName?.trim()}`.trim();
      applicantData.append('name', fullName);
      
      // Basic fields
      applicantData.append('email', formData.email?.trim() || '');
      applicantData.append('phone', formData.phone?.toString()?.trim() || '');
      applicantData.append('status', formData.applicationStatus || 'new');
      
      // Additional fields
      if (formData.socialMediaLink) {
        const socialMediaLinks = [{
          platform: 'LinkedIn', // Default platform
          url: formData.socialMediaLink
        }];
        applicantData.append('socialMediaLinks', JSON.stringify(socialMediaLinks));
      }
      
      if (formData.dateOfBirth) applicantData.append('dateOfBirth', formData.dateOfBirth);
      if (formData.ssnLastFour) applicantData.append('ssn', formData.ssnLastFour);
      if (formData.driversLicense) applicantData.append('driversLicense', formData.driversLicense);
      if (formData.location) applicantData.append('location', formData.location);
      if (formData.source) applicantData.append('source', formData.source);
      if (formData.expectedPayRate) applicantData.append('expectedPay', formData.expectedPayRate);
      if (formData.currency) applicantData.append('currency', formData.currency);
      if (formData.payRateType) applicantData.append('payRateType', formData.payRateType);
      if (formData.workAuthorizationStatus) applicantData.append('workAuthorizationStatus', formData.workAuthorizationStatus);
      if (formData.candidateEmployerDetails) applicantData.append('candidateEmployerDetails', formData.candidateEmployerDetails);
      if (formData.notesComments) applicantData.append('notesComments', formData.notesComments);
      
      // Job IDs - ensure we have at least one valid job ID
      if (formData.tagToJobIds && formData.tagToJobIds.length > 0) {
        // Multiple job selection - append each job ID
        formData.tagToJobIds.forEach(jobId => {
          applicantData.append('jobIds', jobId);
        });
      } else {
        toast.error('Please select at least one job for this applicant');
        return;
      }
      
      if (formData.resume) {
        applicantData.append('resume', formData.resume);
      }

      if (isEditMode) {
        await applicantService.updateApplicant(id, applicantData, token);
        toast.success('Applicant updated successfully');
      } else {
        // Generate unique ID only if it doesn't already exist
        let uniqueId = formData.uniqueId;
        if (!uniqueId) {
          uniqueId = await generateUniqueIdForSubmission();
        }
        applicantData.append('uniqueId', uniqueId);
        await applicantService.createApplicant(applicantData, token);
        toast.success('Applicant created successfully');
      }
      
      navigate('/applicants');
    } catch (err) {
      const errorMsg = err.message.startsWith('Validation failed:') 
        ? err.message.replace('Validation failed: ', '')
        : err.message;
      toast.error(errorMsg || 'Failed to save applicant');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/applicants');
  };

  if (dataLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
          {isEditMode ? 'Edit Applicant' : 'Add New Applicant'}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {isEditMode ? 'Update the applicant details below.' : 'Enter the details to add a new applicant to your system.'}
        </Typography>
      </Box>

      <Paper sx={{ p: 4 }}>
        {/* Personal & Contact Information */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
            Personal & Contact Information
          </Typography>
          
          <FourColumnBlock>
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                First Name
              </Typography>
              <TextField
                value={formData.firstName}
                onChange={(e) => handleInputChange('firstName', e.target.value)}
                error={Boolean(errors.firstName)}
                helperText={errors.firstName}
                fullWidth
                size="small"
                placeholder="e.g., Jane"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f8f9fa',
                  },
                }}
              />
            </Box>
            
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Last Name
              </Typography>
              <TextField
                value={formData.lastName}
                onChange={(e) => handleInputChange('lastName', e.target.value)}
                error={Boolean(errors.lastName)}
                helperText={errors.lastName}
                fullWidth
                size="small"
                placeholder="e.g., Doe"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f8f9fa',
                  },
                }}
              />
            </Box>
            
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Email Address
              </Typography>
              <TextField
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                error={Boolean(errors.email)}
                helperText={errors.email}
                fullWidth
                size="small"
                placeholder="e.g., jane.doe@example.com"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f8f9fa',
                  },
                }}
              />
            </Box>
            
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Phone Number
              </Typography>
              <TextField
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                error={Boolean(errors.phone)}
                helperText={errors.phone}
                fullWidth
                size="small"
                placeholder="e.g., (123) 456-7890"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f8f9fa',
                  },
                }}
              />
            </Box>
          </FourColumnBlock>
          
          <Box sx={{ width: { xs: '100%', md: '25%' }, p: 2 }}>
            <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
              Social Media Link
            </Typography>
            <TextField
              value={formData.socialMediaLink}
              onChange={(e) => handleInputChange('socialMediaLink', e.target.value)}
              fullWidth
              size="small"
              placeholder="e.g., https://linkedin.com/in/janedoe"
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: '#f8f9fa',
                },
              }}
            />
          </Box>
        </Box>

        <Divider sx={{ my: 4 }} />

        {/* Demographics & Identification */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
            Demographics & Identification
          </Typography>
          
          <FourColumnBlock>
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Unique ID
              </Typography>
              <TextField
                value={formData.uniqueId}
                onChange={(e) => handleInputChange('uniqueId', e.target.value)}
                fullWidth
                size="small"
                placeholder={isEditMode ? "Existing ID" : "Will be auto-generated on save (e.g., 25-IT-00001)"}
                disabled={true}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f8f9fa',
                  },
                }}
              />
            </Box>
            
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Location
              </Typography>
              <TextField
                select
                value={formData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                fullWidth
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f8f9fa',
                  },
                }}
              >
                <MenuItem value="">e.g., New York, NY</MenuItem>
                {locations.map((location) => (
                  <MenuItem key={location.id} value={location.id}>
                    {location.name}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
            
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Date of Birth
              </Typography>
              <TextField
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                fullWidth
                size="small"
                InputLabelProps={{ shrink: true }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f8f9fa',
                  },
                }}
              />
            </Box>
            
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                SSN (Last Four Digits)
              </Typography>
              <TextField
                value={formData.ssnLastFour}
                onChange={(e) => handleInputChange('ssnLastFour', e.target.value)}
                fullWidth
                size="small"
                placeholder="e.g., 1234"
                inputProps={{ maxLength: 4 }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f8f9fa',
                  },
                }}
              />
            </Box>
          </FourColumnBlock>
          
          <Box sx={{ width: { xs: '100%', md: '25%' }, p: 2 }}>
            <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
              Driver's License (If Available)
            </Typography>
            <TextField
              value={formData.driversLicense}
              onChange={(e) => handleInputChange('driversLicense', e.target.value)}
              fullWidth
              size="small"
              placeholder="e.g., A1234567"
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: '#f8f9fa',
                },
              }}
            />
          </Box>
        </Box>

        <Divider sx={{ my: 4 }} />

        {/* Application & Compensation */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
            Application & Compensation
          </Typography>
          
          <FourColumnBlock>
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Tag to Job ID(s)
              </Typography>
              <Autocomplete
                multiple
                options={jobs}
                getOptionLabel={(option) => option.title}
                value={jobs.filter(job => formData.tagToJobIds.includes(job.id))}
                onChange={(event, newValue) => {
                  handleInputChange('tagToJobIds', newValue.map(job => job.id));
                }}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      variant="outlined"
                      label={option.title}
                      size="small"
                      {...getTagProps({ index })}
                      key={option.id}
                    />
                  ))
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder="Search and select jobs..."
                    size="small"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: '#f8f9fa',
                      },
                    }}
                  />
                )}
                filterOptions={(options, { inputValue }) => {
                  return options.filter(option =>
                    option.title.toLowerCase().includes(inputValue.toLowerCase())
                  );
                }}
                noOptionsText="No jobs found"
                size="small"
              />
            </Box>
            
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Expected Pay Rate
              </Typography>
              <TextField
                type="number"
                value={formData.expectedPayRate}
                onChange={(e) => handleInputChange('expectedPayRate', e.target.value)}
                fullWidth
                size="small"
                placeholder="e.g., 75000"
                inputProps={{ min: 0, step: 0.01 }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f8f9fa',
                  },
                }}
              />
            </Box>
            
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Pay Rate Type
              </Typography>
              <TextField
                select
                value={formData.payRateType}
                onChange={(e) => handleInputChange('payRateType', e.target.value)}
                fullWidth
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f8f9fa',
                  },
                }}
              >
                <MenuItem value="">Select Type</MenuItem>
                {payRateTypes.map((type) => (
                  <MenuItem key={type.id} value={type.id}>
                    {type.name}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
            
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Currency
              </Typography>
              <TextField
                select
                value={formData.currency}
                onChange={(e) => handleInputChange('currency', e.target.value)}
                fullWidth
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f8f9fa',
                  },
                }}
              >
                <MenuItem value="">Select Currency</MenuItem>
                {currencies.map((currency) => (
                  <MenuItem key={currency.id} value={currency.id}>
                    {currency.code} - {currency.name}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
          </FourColumnBlock>
          
          <TwoColumnBlock>
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Source
              </Typography>
              <TextField
                value={formData.source}
                onChange={(e) => handleInputChange('source', e.target.value)}
                fullWidth
                size="small"
                placeholder="e.g., LinkedIn, Referral"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f8f9fa',
                  },
                }}
              />
            </Box>
            
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Upload Resume
              </Typography>
              {formData.existingResumeFilename && !formData.resume && (
                <Box sx={{ mb: 1, p: 1, backgroundColor: '#e8f5e8', borderRadius: 1, border: '1px solid #4caf50' }}>
                  <Typography variant="body2" sx={{ color: '#2e7d32', fontWeight: 500 }}>
                    Current Resume: {formData.existingResumeFilename}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#2e7d32' }}>
                    Upload a new file to replace the current resume
                  </Typography>
                </Box>
              )}
              <Button
                variant="outlined"
                component="label"
                fullWidth
                sx={{ 
                  height: '40px',
                  backgroundColor: '#f8f9fa',
                  borderColor: '#e0e0e0',
                  color: 'text.secondary',
                  '&:hover': {
                    backgroundColor: '#e9ecef',
                    borderColor: '#b0b0b0',
                  }
                }}
              >
                {formData.resume && formData.resume.name ? 
                  `New file selected: ${formData.resume.name}` : 
                  (formData.existingResumeFilename ? 'Choose New File' : 'Choose File | No file chosen')
                }
                <input
                  type="file"
                  hidden
                  onChange={handleFileChange}
                  accept=".pdf,.doc,.docx"
                />
              </Button>
            </Box>
          </TwoColumnBlock>
        </Box>

        <Divider sx={{ my: 4 }} />

        {/* Status & Authorization */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
            Status & Authorization
          </Typography>
          
          <TwoColumnBlock>
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Work Authorization Status
              </Typography>
              <TextField
                select
                value={formData.workAuthorizationStatus}
                onChange={(e) => handleInputChange('workAuthorizationStatus', e.target.value)}
                fullWidth
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f8f9fa',
                  },
                }}
              >
                <MenuItem value="">Select Status</MenuItem>
                {workAuthorizationStatuses.map((status) => (
                  <MenuItem key={status.value} value={status.value}>
                    {status.label}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
            
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Application Status
              </Typography>
              <TextField
                select
                value={formData.applicationStatus}
                onChange={(e) => handleInputChange('applicationStatus', e.target.value)}
                fullWidth
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f8f9fa',
                  },
                }}
              >
                <MenuItem value="">Select Status</MenuItem>
                {applicationStatuses.map((status) => (
                  <MenuItem key={status.value} value={status.value}>
                    {status.label}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
          </TwoColumnBlock>
        </Box>

        <Divider sx={{ my: 4 }} />

        {/* Professional History & Notes */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
            Professional History & Notes
          </Typography>
          
          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
              Candidate Employer Details (if any)
            </Typography>
            <TextareaAutosize
              value={formData.candidateEmployerDetails}
              onChange={(e) => handleInputChange('candidateEmployerDetails', e.target.value)}
              placeholder="Previous employers, roles, dates..."
              minRows={4}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #e0e0e0',
                borderRadius: '4px',
                backgroundColor: '#f8f9fa',
                fontFamily: 'inherit',
                fontSize: '14px',
                resize: 'vertical'
              }}
            />
          </Box>
          
          <Box>
            <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
              Notes/Comments
            </Typography>
            <TextareaAutosize
              value={formData.notesComments}
              onChange={(e) => handleInputChange('notesComments', e.target.value)}
              placeholder="Add any relevant notes about the applicant..."
              minRows={4}
              style={{
                width: '100%',
                padding: '12px',
                border: '1px solid #e0e0e0',
                borderRadius: '4px',
                backgroundColor: '#f8f9fa',
                fontFamily: 'inherit',
                fontSize: '14px',
                resize: 'vertical'
              }}
            />
          </Box>
        </Box>

        <Divider sx={{ my: 4 }} />

        {/* Communication & Scheduling */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
            Communication & Scheduling
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              sx={{
                backgroundColor: '#f8f9fa',
                borderColor: '#e0e0e0',
                color: 'text.primary',
                '&:hover': {
                  backgroundColor: '#e9ecef',
                  borderColor: '#b0b0b0',
                }
              }}
            >
              Schedule Interview
            </Button>
            <Button
              variant="outlined"
              sx={{
                backgroundColor: '#f8f9fa',
                borderColor: '#e0e0e0',
                color: 'text.primary',
                '&:hover': {
                  backgroundColor: '#e9ecef',
                  borderColor: '#b0b0b0',
                }
              }}
            >
              Send Message
            </Button>
          </Box>
          
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Use these options to facilitate communication and schedule interviews with the applicant.
          </Typography>
        </Box>

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
          <Button
            onClick={handleCancel}
            variant="outlined"
            sx={{
              px: 4,
              py: 1.5,
              borderColor: '#e0e0e0',
              color: 'text.primary',
              '&:hover': {
                backgroundColor: '#f5f5f5',
                borderColor: '#b0b0b0',
              }
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={loading}
            sx={{
              px: 4,
              py: 1.5,
              backgroundColor: '#1976d2',
              '&:hover': {
                backgroundColor: '#1565c0',
              }
            }}
          >
            {loading ? <CircularProgress size={20} color="inherit" /> : 'Save Applicant'}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}

export default ApplicantForm;
