import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { 
  Box,
  Typography,
  Button,
  TextField,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  FormHelperText,
  Grid,
  Paper,
  Breadcrumbs,
  Link
} from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import BusinessIcon from '@mui/icons-material/Business';
import { createLead } from '../services/leadService';
import { toast } from 'react-toastify';
import currencyService from '../services/currencyService';
import useFetch from '../hooks/useFetch';
import FourColumnBlock from '../components/shared/FourColumnBlock';
import TwoColumnBlock from '../components/shared/TwoColumnBlock';

const industryOptions = [
  { value: 'Technology', label: 'Technology' },
  { value: 'Finance', label: 'Finance' },
  { value: 'Healthcare', label: 'Healthcare' },
  { value: 'Manufacturing', label: 'Manufacturing' },
  { value: 'Retail', label: 'Retail' },
  { value: 'Education', label: 'Education' },
  { value: 'Others', label: 'Others' }
];

const clientTypeOptions = [
  { value: 'MSP', label: 'MSP' },
  { value: 'SI', label: 'SI' },
  { value: 'End Client', label: 'End Client' }
];

const leadStatusOptions = [
  { value: 'DNC', label: 'Do Not Contact' },
  { value: 'Negotiating', label: 'Negotiating' },
  { value: 'New Lead', label: 'New Lead' },
  { value: 'Working', label: 'Working' }
];

const validationSchema = Yup.object().shape({
  name: Yup.string()
    .required('Name is required')
    .max(100, 'Name must be less than 100 characters'),
  email: Yup.string()
    .email('Invalid email')
    .max(100, 'Email must be less than 100 characters'),
  contactPerson: Yup.string()
    .max(100, 'Contact person must be less than 100 characters'),
  address: Yup.string()
    .max(200, 'Address must be less than 200 characters'),
  phone: Yup.string()
    .matches(/^[0-9-+() ]+$/, 'Phone number can only contain numbers and symbols')
    .max(20, 'Phone must be less than 20 characters'),
  website: Yup.string()
    .url('Invalid URL')
    .max(100, 'Website must be less than 100 characters'),
  endClient: Yup.string()
    .max(100, 'End client must be less than 100 characters'),
  industry: Yup.string()
    .required('Industry is required'),
  clientType: Yup.string()
    .required('Client type is required'),
  defaultCurrency: Yup.string(),
  leadStatus: Yup.string()
    .required('Lead status is required'),
  description: Yup.string()
    .max(500, 'Description must be less than 500 characters'),
  assignedTo: Yup.string()
});

const CreateLeadPage = () => {
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const { data: users } = useFetch('/api/users');
  const [loading, setLoading] = useState(true);
  const [currencies, setCurrencies] = useState([]);
  const [currencyLoading, setCurrencyLoading] = useState(true);

  useEffect(() => {
    setLoading(false);
  }, [hasRole, navigate]);

  useEffect(() => {
    const fetchCurrencies = async () => {
      try {
        console.log('Fetching currencies in CreateLeadPage...');
        setCurrencyLoading(true);
        const currenciesData = await currencyService.getAll();
        console.log('Currencies fetched in CreateLeadPage:', currenciesData);
        setCurrencies(Array.isArray(currenciesData) ? currenciesData : []);
      } catch (err) {
        console.error('Error fetching currencies in CreateLeadPage:', err);
        setCurrencies([]);
      } finally {
        setCurrencyLoading(false);
      }
    };

    fetchCurrencies();
  }, []);

  const handleSubmit = async (values) => {
    try {
      await createLead(values);
      toast.success('Lead created successfully');
      navigate('/leads');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create lead');
    }
  };

  if (loading) {
    return (
      <Box sx={{ p: 4 }}>
        <Typography>Loading...</Typography>
      </Box>
    );
  }

  // Ensure currencies is always an array for safe mapping
  const safeCurrencies = Array.isArray(currencies) ? currencies : [];

  return (
    <Box sx={{ p: 3 }}>
      {/* Breadcrumbs */}
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link 
          component="button" 
          variant="body2" 
          onClick={() => navigate('/')}
          sx={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}
        >
          <HomeIcon sx={{ mr: 0.5, fontSize: 16 }} />
          Home
        </Link>
        <Link 
          component="button" 
          variant="body2" 
          onClick={() => navigate('/leads')}
          sx={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}
        >
          Leads
        </Link>
        <Typography variant="body2" color="text.primary">
          Create Lead
        </Typography>
      </Breadcrumbs>

      {/* Page Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
          Create New Lead
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Add new lead information and manage details
        </Typography>
      </Box>

      <Paper sx={{ p: 3 }}>
        <Formik
          initialValues={{
            name: '',
            email: '',
            contactPerson: '',
            address: '',
            phone: '',
            website: '',
            endClient: '',
            industry: '',
            clientType: '',
            defaultCurrency: '',
            leadStatus: 'New Lead',
            description: '',
            assignedTo: ''
          }}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {({ values, errors, touched, handleChange, handleBlur, isSubmitting }) => (
            <Form>
              {/* Contact Info Section */}
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                  Contact Info
                </Typography>
                
                <FourColumnBlock>
                  <TextField
                    fullWidth
                    label="Lead Name"
                    name="name"
                    value={values.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.name && Boolean(errors.name)}
                    helperText={touched.name && errors.name}
                    size="small"
                    required
                  />
                  
                  <TextField
                    fullWidth
                    label="Contact Person"
                    name="contactPerson"
                    value={values.contactPerson}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    size="small"
                  />
                  
                  <TextField
                    fullWidth
                    label="Email"
                    name="email"
                    value={values.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.email && Boolean(errors.email)}
                    helperText={touched.email && errors.email}
                    size="small"
                  />
                  
                  <TextField
                    fullWidth
                    label="Phone Number"
                    name="phone"
                    value={values.phone}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    size="small"
                  />
                </FourColumnBlock>
              </Box>

              {/* Company Details Section */}
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                  Company Details
                </Typography>
                
                <FourColumnBlock>
                  <TextField
                    fullWidth
                    label="Website"
                    name="website"
                    value={values.website}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={touched.website && Boolean(errors.website)}
                    helperText={touched.website && errors.website}
                    size="small"
                  />
                  
                  <FormControl fullWidth size="small" error={touched.industry && Boolean(errors.industry)}>
                    <InputLabel>Industry</InputLabel>
                    <Select
                      name="industry"
                      value={values.industry}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      label="Industry"
                    >
                      {industryOptions.map(option => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                    {touched.industry && errors.industry && (
                      <FormHelperText>{errors.industry}</FormHelperText>
                    )}
                  </FormControl>
                  
                  <FormControl fullWidth size="small" error={touched.clientType && Boolean(errors.clientType)}>
                    <InputLabel>Client Type</InputLabel>
                    <Select
                      name="clientType"
                      value={values.clientType}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      label="Client Type"
                    >
                      <MenuItem value="">Select type</MenuItem>
                      {clientTypeOptions.map(option => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                    {touched.clientType && errors.clientType && (
                      <FormHelperText>{errors.clientType}</FormHelperText>
                    )}
                  </FormControl>
                  
                  <TextField
                    fullWidth
                    label="Address"
                    name="address"
                    value={values.address}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    size="small"
                  />
                </FourColumnBlock>
                
                <FourColumnBlock>
                  <TextField
                    fullWidth
                    label="City"
                    name="city"
                    value={values.city || ''}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    size="small"
                  />
                  
                  <TextField
                    fullWidth
                    label="State"
                    name="state"
                    value={values.state || ''}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    size="small"
                  />
                  
                  <TextField
                    fullWidth
                    label="Zip Code"
                    name="zipCode"
                    value={values.zipCode || ''}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    size="small"
                  />
                  
                  <TextField
                    fullWidth
                    label="Country"
                    name="country"
                    value={values.country || ''}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    size="small"
                  />
                </FourColumnBlock>
              </Box>

              {/* Additional Info Section */}
              <Box sx={{ mb: 4 }}>
                <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                  Additional Info
                </Typography>
                
                <TwoColumnBlock>
                  <FormControl fullWidth size="small" error={touched.leadStatus && Boolean(errors.leadStatus)}>
                    <InputLabel>Lead Status</InputLabel>
                    <Select
                      name="leadStatus"
                      value={values.leadStatus}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      label="Lead Status"
                    >
                      {leadStatusOptions.map(option => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                    {touched.leadStatus && errors.leadStatus && (
                      <FormHelperText>{errors.leadStatus}</FormHelperText>
                    )}
                  </FormControl>
                  
                  <FormControl fullWidth size="small">
                    <InputLabel>Assigned To</InputLabel>
                    <Select
                      name="assignedTo"
                      value={values.assignedTo}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      label="Assigned To"
                    >
                      <MenuItem value="">Select User</MenuItem>
                      {Array.isArray(users?.data) ? (
                        users.data.map(user => (
                          <MenuItem key={user.id || user.id} value={user.id || user.id}>
                            {user.name}
                          </MenuItem>
                        ))
                      ) : (
                        <MenuItem disabled>No users available</MenuItem>
                      )}
                    </Select>
                  </FormControl>
                </TwoColumnBlock>
                
                <Box sx={{ mt: 3 }}>
                  <TextField
                    fullWidth
                    label="Description"
                    name="description"
                    value={values.description}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    multiline
                    rows={4}
                    placeholder="Enter lead description..."
                    size="small"
                  />
                </Box>
              </Box>

              {/* Action Buttons */}
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, pt: 2 }}>
                <Button
                  variant="outlined"
                  onClick={() => navigate('/leads')}
                  size="large"
                >
                  Back
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={isSubmitting}
                  size="large"
                >
                  {isSubmitting ? 'Creating...' : 'Create Lead'}
                </Button>
              </Box>
            </Form>
          )}
        </Formik>
      </Paper>
    </Box>
  );
};

export default CreateLeadPage;
