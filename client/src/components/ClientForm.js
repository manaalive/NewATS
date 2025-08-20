import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  MenuItem,
  CircularProgress,
  Alert,
  Snackbar,
  Divider,
  TextareaAutosize,
  FormControl,
  InputLabel,
  Select,
  Switch,
  FormControlLabel,
  IconButton,
  Chip
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import axios from 'axios';
import { toast } from 'react-toastify';
import EndClientsAssociationDialog from './EndClientsAssociationDialog';
import FourColumnBlock from './shared/FourColumnBlock';
import TwoColumnBlock from './shared/TwoColumnBlock';
import SingleColumnBlock from './shared/SingleColumnBlock';

const clientTypes = [
  { value: 'End Client', label: 'End Client', description: 'Direct customer organization' },
  { value: 'SI', label: 'SI', description: 'System Integrator' },
  { value: 'MSP', label: 'MSP', description: 'Managed Service Provider' }
];

const industries = [
  { value: 'Technology', label: 'Technology' },
  { value: 'Healthcare', label: 'Healthcare' },
  { value: 'Finance', label: 'Finance' },
  { value: 'Manufacturing', label: 'Manufacturing' },
  { value: 'Retail', label: 'Retail' },
  { value: 'Education', label: 'Education' },
  { value: 'Government', label: 'Government' },
  { value: 'Other', label: 'Other' }
];

function ClientForm({ client, onSubmit, onCancel, isEdit = false }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    // Basic Information
    name: '',
    email: '',
    contactPerson: '',
    phone: '',
    website: '',
    
    // Address Information
    address: '',
    city: '',
    state: '',
    country: '',
    zipCode: '',
    
    // Configuration
    industry: '',
    clientType: 'MSP',
    defaultCurrency: '',
    isActive: true,
    
    // Additional Information
    description: '',
    notes: ''
  });

  const [currencies, setCurrencies] = useState([]);
  const [endClients, setEndClients] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [errors, setErrors] = useState({});

  // Fetch currencies on mount
  useEffect(() => {
    const fetchCurrencies = async () => {
      try {
        setDataLoading(true);
        const response = await axios.get('/api/currencies');
        setCurrencies(response.data.data || []);
      } catch (err) {
        console.error('Error fetching currencies:', err);
        setError('Failed to load currencies');
      } finally {
        setDataLoading(false);
      }
    };

    fetchCurrencies();
  }, []);

  // Set form data when client prop changes
  useEffect(() => {
    if (client) {
      setFormData({
        name: client.name || '',
        email: client.email || '',
        contactPerson: client.contactPerson || '',
        phone: client.phone || '',
        website: client.website || '',
        address: client.address || '',
        city: client.city || '',
        state: client.state || '',
        country: client.country || '',
        zipCode: client.zipCode || '',
        industry: client.industry || '',
        clientType: client.clientType || 'MSP',
        defaultCurrency: client.defaultCurrency?.id || client.defaultCurrency || '',
        isActive: client.isActive !== undefined ? client.isActive : true,
        description: client.description || '',
        notes: client.notes || ''
      });
      setEndClients(client.endClients || []);
    }
  }, [client]);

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

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name?.trim()) newErrors.name = 'Client name is required';
    if (!formData.email?.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Invalid email format';
    if (!formData.address?.trim()) newErrors.address = 'Address is required';
    if (!formData.industry) newErrors.industry = 'Industry is required';
    if (!formData.defaultCurrency) newErrors.defaultCurrency = 'Default currency is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      setError('Please fix validation errors');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      const submitData = { ...formData };
      if (isEdit && client) {
        submitData.endClients = endClients;
      }
      
      await onSubmit(submitData);
      setSuccess(true);
    } catch (err) {
      const errorMsg = err.message || 'Failed to save client';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      navigate('/clients');
    }
  };

  const handleOpenAssociationDialog = () => {
    setDialogOpen(true);
  };

  const handleCloseAssociationDialog = () => {
    setDialogOpen(false);
  };

  const handleEndClientsUpdate = (updatedEndClients) => {
    setEndClients(updatedEndClients);
    setDialogOpen(false);
  };

  const handleRemoveEndClient = async (endClientId) => {
    if (!window.confirm('Are you sure you want to remove this end client association?')) {
      return;
    }

    try {
      await axios.delete(`/api/clients/${client.id}/endclients/${endClientId}`);
      setEndClients(prev => prev.filter(ec => ec.id !== endClientId));
      toast.success('End client association removed successfully');
    } catch (err) {
      console.error('Error removing end client:', err);
      toast.error('Failed to remove end client association');
    }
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
      <Snackbar
        open={success}
        autoHideDuration={6000}
        onClose={() => setSuccess(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={() => setSuccess(false)} severity="success" sx={{ width: '100%' }}>
          Client {isEdit ? 'updated' : 'created'} successfully!
        </Alert>
      </Snackbar>
      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={() => setError(null)} severity="error" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>

      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 600 }}>
          {isEdit ? 'Edit Client' : 'Add New Client'}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {isEdit ? 'Update the client details below.' : 'Enter the details to add a new client to your system.'}
        </Typography>
      </Box>

      <Paper sx={{ p: 4 }}>
        {/* Basic Information */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
            Basic Information
          </Typography>
          
          <FourColumnBlock>
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Client Name
              </Typography>
              <TextField
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                error={Boolean(errors.name)}
                helperText={errors.name}
                fullWidth
                size="small"
                placeholder="e.g., Acme Corp"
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
                placeholder="e.g., contact@acmecorp.com"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f8f9fa',
                  },
                }}
              />
            </Box>
            
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Contact Person
              </Typography>
              <TextField
                value={formData.contactPerson}
                onChange={(e) => handleInputChange('contactPerson', e.target.value)}
                fullWidth
                size="small"
                placeholder="e.g., John Doe"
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
                fullWidth
                size="small"
                placeholder="e.g., (555) 123-4567"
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
              Website
            </Typography>
            <TextField
              value={formData.website}
              onChange={(e) => handleInputChange('website', e.target.value)}
              fullWidth
              size="small"
              placeholder="e.g., https://www.acmecorp.com"
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: '#f8f9fa',
                },
              }}
            />
          </Box>
        </Box>

        <Divider sx={{ my: 4 }} />

        {/* Address Information */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
            Address Information
          </Typography>
          
          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
              Address
            </Typography>
            <TextareaAutosize
              value={formData.address}
              onChange={(e) => handleInputChange('address', e.target.value)}
              placeholder="Enter full address..."
              minRows={3}
              style={{
                width: '100%',
                padding: '12px',
                border: errors.address ? '1px solid #d32f2f' : '1px solid #e0e0e0',
                borderRadius: '4px',
                backgroundColor: '#f8f9fa',
                fontFamily: 'inherit',
                fontSize: '14px',
                resize: 'vertical'
              }}
            />
            {errors.address && (
              <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                {errors.address}
              </Typography>
            )}
          </Box>
          
          <FourColumnBlock>
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                City
              </Typography>
              <TextField
                value={formData.city}
                onChange={(e) => handleInputChange('city', e.target.value)}
                fullWidth
                size="small"
                placeholder="e.g., Springfield"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f8f9fa',
                  },
                }}
              />
            </Box>
            
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                State
              </Typography>
              <TextField
                value={formData.state}
                onChange={(e) => handleInputChange('state', e.target.value)}
                fullWidth
                size="small"
                placeholder="e.g., IL"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f8f9fa',
                  },
                }}
              />
            </Box>
            
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Country
              </Typography>
              <TextField
                value={formData.country}
                onChange={(e) => handleInputChange('country', e.target.value)}
                fullWidth
                size="small"
                placeholder="e.g., USA"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f8f9fa',
                  },
                }}
              />
            </Box>
            
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Zip Code
              </Typography>
              <TextField
                value={formData.zipCode}
                onChange={(e) => handleInputChange('zipCode', e.target.value)}
                fullWidth
                size="small"
                placeholder="e.g., 62704"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f8f9fa',
                  },
                }}
              />
            </Box>
          </FourColumnBlock>
        </Box>

        <Divider sx={{ my: 4 }} />

        {/* Client Configuration */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
            Client Configuration
          </Typography>
          
          <FourColumnBlock>
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Client Type
              </Typography>
              <TextField
                select
                value={formData.clientType}
                onChange={(e) => handleInputChange('clientType', e.target.value)}
                fullWidth
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f8f9fa',
                  },
                }}
              >
                {clientTypes.map((type) => (
                  <MenuItem key={type.value} value={type.value}>
                    <Box>
                      <Typography variant="body2">{type.label}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {type.description}
                      </Typography>
                    </Box>
                  </MenuItem>
                ))}
              </TextField>
            </Box>
            
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Industry
              </Typography>
              <TextField
                select
                value={formData.industry}
                onChange={(e) => handleInputChange('industry', e.target.value)}
                error={Boolean(errors.industry)}
                helperText={errors.industry}
                fullWidth
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: '#f8f9fa',
                  },
                }}
              >
                <MenuItem value="">Select Industry</MenuItem>
                {industries.map((industry) => (
                  <MenuItem key={industry.value} value={industry.value}>
                    {industry.label}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
            
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Default Currency
              </Typography>
              <TextField
                select
                value={formData.defaultCurrency}
                onChange={(e) => handleInputChange('defaultCurrency', e.target.value)}
                error={Boolean(errors.defaultCurrency)}
                helperText={errors.defaultCurrency}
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
            
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Status
              </Typography>
              <Box
                sx={{
                  p: 1.5,
                  border: '1px solid #e0e0e0',
                  borderRadius: '4px',
                  backgroundColor: '#f8f9fa',
                  minHeight: '40px',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.isActive}
                      onChange={(e) => handleInputChange('isActive', e.target.checked)}
                      color="primary"
                    />
                  }
                  label={formData.isActive ? 'Active' : 'Inactive'}
                />
              </Box>
            </Box>
          </FourColumnBlock>
        </Box>

        <Divider sx={{ my: 4 }} />

        {/* Additional Information */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
            Additional Information
          </Typography>
          
          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
              Description
            </Typography>
            <TextareaAutosize
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Brief description of the client..."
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
              Notes
            </Typography>
            <TextareaAutosize
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              placeholder="Add any relevant notes about the client..."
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

        {/* Associated End Clients - Only show for SI/MSP in edit mode */}
        {isEdit && (formData.clientType === 'SI' || formData.clientType === 'MSP') && (
          <>
            <Divider sx={{ my: 4 }} />
            
            <Box 
              sx={{ 
                mb: 4,
                p: 3,
                backgroundColor: '#e3f2fd',
                borderRadius: '8px',
                border: '1px solid #bbdefb'
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, color: '#1565c0' }}>
                  Associated End Clients ({endClients.length})
                </Typography>
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={handleOpenAssociationDialog}
                  sx={{
                    backgroundColor: '#1976d2',
                    '&:hover': {
                      backgroundColor: '#1565c0',
                    }
                  }}
                >
                  Add End Client
                </Button>
              </Box>
              
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                End clients associated with this {formData.clientType}. This section is only available for MSP and SI client types.
              </Typography>

              {endClients.length === 0 ? (
                <Box sx={{ 
                  textAlign: 'center', 
                  py: 4,
                  border: '1px solid #90caf9',
                  borderRadius: '4px',
                  backgroundColor: '#f3f9ff'
                }}>
                  <Typography variant="body2" color="text.secondary">
                    No end clients associated yet
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {endClients.map((endClient) => (
                    <Box
                      key={endClient.id}
                      sx={{
                        p: 2,
                        border: '1px solid #90caf9',
                        borderRadius: '4px',
                        backgroundColor: '#f3f9ff',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <Box>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {endClient.client?.name || 'Unknown'}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Contact: {endClient.client?.contactPerson || 'N/A'}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {endClient.client?.email || 'No email'}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Chip
                          label={endClient.isActive ? 'Active' : 'Inactive'}
                          size="small"
                          color={endClient.isActive ? 'success' : 'default'}
                        />
                        <IconButton
                          size="small"
                          onClick={() => handleRemoveEndClient(endClient.id)}
                          sx={{ color: 'error.main' }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </Box>
                  ))}
                </Box>
              )}
            </Box>
          </>
        )}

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
            {loading ? <CircularProgress size={20} color="inherit" /> : (isEdit ? 'Update Client' : 'Save Client')}
          </Button>
        </Box>
      </Paper>

      {/* End Clients Association Dialog */}
      {dialogOpen && (
        <EndClientsAssociationDialog
          open={dialogOpen}
          onClose={handleCloseAssociationDialog}
          client={client}
          currentEndClients={endClients}
          onUpdate={handleEndClientsUpdate}
        />
      )}
    </Box>
  );
}

export default ClientForm;
