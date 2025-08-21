import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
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
  Paper,
  Breadcrumbs,
  Link
} from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import { getLead, updateLead } from '../services/leadService';
import { toast } from 'react-toastify';
import currencyService from '../services/currencyService';
import useFetch from '../hooks/useFetch';
import FourColumnBlock from '../components/shared/FourColumnBlock';
import TwoColumnBlock from '../components/shared/TwoColumnBlock';
import { useAuth } from '../context/authContext';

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
  name: Yup.string().required('Name is required'),
  email: Yup.string().email('Invalid email').required('Email is required'),
  contactPerson: Yup.string(),
  address: Yup.string(),
  phone: Yup.string(),
  website: Yup.string().url('Invalid URL'),
  endClient: Yup.string(),
  industry: Yup.string().required('Industry is required'),
  clientType: Yup.string().required('Client type is required'),
  defaultCurrency: Yup.string(),
  leadStatus: Yup.string().required('Lead status is required'),
  description: Yup.string(),
  assignedTo: Yup.string()
});

const EditLeadPage = () => {
  const { id: leadId } = useParams();
  const navigate = useNavigate();
  const { data: users } = useFetch('/api/users');
  const [loading, setLoading] = useState(true);
  const [currencies, setCurrencies] = useState([]);
  const [, setCurrencyLoading] = useState(true);
  const [initialValues, setInitialValues] = useState(null);
  const { token } = useAuth();

  useEffect(() => {
    const fetchCurrencies = async () => {
      try {
        console.log('Fetching currencies in EditLeadPage...');
        setCurrencyLoading(true);
        const currenciesData = await currencyService.getAll();
        console.log('Currencies fetched in EditLeadPage:', currenciesData);
        setCurrencies(Array.isArray(currenciesData) ? currenciesData : []);
      } catch (err) {
        console.error('Error fetching currencies in EditLeadPage:', err);
        setCurrencies([]);
      } finally {
        setCurrencyLoading(false);
      }
    };

    if (token) {
      fetchCurrencies();
    }
  }, [token]);

  useEffect(() => {
    const fetchLead = async () => {
      try {
        setLoading(true);
        const response = await getLead(leadId);
        const leadData = response.data;
        setInitialValues({
          name: leadData.name || '',
          email: leadData.email || '',
          contactPerson: leadData.contactPerson || '',
          address: leadData.address || '',
          phone: leadData.phone || '',
          website: leadData.website || '',
          endClient: leadData.endClient || '',
          industry: leadData.industry || '',
          clientType: leadData.clientType || '',
          defaultCurrency: leadData.defaultCurrency || '',
          leadStatus: leadData.leadStatus || '',
          description: leadData.description || '',
          assignedTo: leadData.assignedTo || ''
        });
        setLoading(false);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to load lead');
        navigate('/leads');
      }
    };

    if (leadId) {
      fetchLead();
    }
  }, [leadId, navigate]);

  const handleSubmit = async (values) => {
    try {
      // Transform field names to match server expectations
      const transformedValues = {
        ...values,
        defaultCurrencyId: values.defaultCurrency || null,
        assignedToId: values.assignedTo || null
      };
      
      // Remove the old field names
      delete transformedValues.defaultCurrency;
      delete transformedValues.assignedTo;
      
      // Handle website validation - if empty string, set to null to avoid URL validation error
      if (transformedValues.website === '') {
        transformedValues.website = null;
      }
      
      await updateLead(leadId, transformedValues);
      toast.success('Lead updated successfully');
      navigate('/leads');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update lead');
    }
  };

  if (loading || !initialValues) {
    return (
      <Box sx={{ p: 4 }}>
        <Typography>Loading...</Typography>
      </Box>
    );
  }

  // Note: currencies state is available for dropdown rendering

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
          Edit Lead
        </Typography>
      </Breadcrumbs>

      {/* Page Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
          Edit Lead
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Update lead information and manage details
        </Typography>
      </Box>

      <Paper sx={{ p: 3 }}>
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
          enableReinitialize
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
                  {isSubmitting ? 'Updating...' : 'Update Lead'}
                </Button>
              </Box>
            </Form>
          )}
        </Formik>
      </Paper>
    </Box>
  );
};

export default EditLeadPage;
