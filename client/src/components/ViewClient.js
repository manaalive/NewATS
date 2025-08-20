import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import {
  Box,
  Paper,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Snackbar,
  Divider,
  Chip,
  IconButton
} from '@mui/material';
import {
  Edit as EditIcon,
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import axios from 'axios';
import { usePermissions } from '../hooks/usePermissions';
import FourColumnBlock from './shared/FourColumnBlock';
import TwoColumnBlock from './shared/TwoColumnBlock';
import SingleColumnBlock from './shared/SingleColumnBlock';

const clientTypeLabels = {
  'End Client': 'End Client - Direct customer organization',
  'SI': 'SI - System Integrator',
  'MSP': 'MSP - Managed Service Provider'
};

function ViewClient() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasPermission } = usePermissions();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [client, setClient] = useState(null);

  useEffect(() => {
    if (!id) return;

    const fetchClient = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/api/clients/${id}`);
        
        if (response?.data?.data) {
          setClient(response.data.data);
        } else {
          setError('Client not found');
        }
      } catch (err) {
        console.error('Error fetching client:', err);
        setError('Failed to load client data');
      } finally {
        setLoading(false);
      }
    };

    fetchClient();
  }, [id]);

  const ReadOnlyField = ({ label, value, placeholder = "Not provided" }) => (
    <Box>
      <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
        {label}
      </Typography>
      <Box
        sx={{
          p: 1.5,
          border: '1px solid #e0e0e0',
          borderRadius: '4px',
          backgroundColor: '#f8f9fa',
          minHeight: '40px',
          display: 'flex',
          alignItems: 'center',
          fontSize: '14px',
          color: value ? 'text.primary' : 'text.secondary'
        }}
      >
        {value || placeholder}
      </Box>
    </Box>
  );

  const ReadOnlyTextArea = ({ label, value, placeholder = "Not provided" }) => (
    <Box>
      <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
        {label}
      </Typography>
      <Box
        sx={{
          p: 1.5,
          border: '1px solid #e0e0e0',
          borderRadius: '4px',
          backgroundColor: '#f8f9fa',
          minHeight: '100px',
          fontSize: '14px',
          color: value ? 'text.primary' : 'text.secondary',
          whiteSpace: 'pre-wrap'
        }}
      >
        {value || placeholder}
      </Box>
    </Box>
  );

  const ReadOnlyStatusField = ({ label, isActive }) => (
    <Box>
      <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
        {label}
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
        <Chip
          label={isActive ? 'Active' : 'Inactive'}
          size="small"
          color={isActive ? 'success' : 'default'}
        />
      </Box>
    </Box>
  );

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !client) {
    return (
      <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
        <Alert severity="error" sx={{ mb: 3 }}>
          {error || 'Client not found'}
        </Alert>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/clients')}
        >
          Back to Clients
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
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
          View Client
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          View the client details below. All fields are read-only.
        </Typography>
      </Box>

      <Paper sx={{ p: 4 }}>
        {/* Basic Information */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
            Basic Information
          </Typography>
          
          <FourColumnBlock>
            <ReadOnlyField
              label="Client Name"
              value={client.name}
              placeholder="e.g., Acme Corp"
            />
            
            <ReadOnlyField
              label="Email Address"
              value={client.email}
              placeholder="e.g., contact@acmecorp.com"
            />
            
            <ReadOnlyField
              label="Contact Person"
              value={client.contactPerson}
              placeholder="e.g., John Doe"
            />
            
            <ReadOnlyField
              label="Phone Number"
              value={client.phone}
              placeholder="e.g., (555) 123-4567"
            />
          </FourColumnBlock>
          
          <Box sx={{ width: { xs: '100%', md: '25%' }, p: 2 }}>
            <ReadOnlyField
              label="Website"
              value={client.website}
              placeholder="e.g., https://www.acmecorp.com"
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
            <ReadOnlyTextArea
              label="Address"
              value={client.address}
              placeholder="Enter full address..."
            />
          </Box>
          
          <FourColumnBlock>
            <ReadOnlyField
              label="City"
              value={client.city}
              placeholder="e.g., Springfield"
            />
            
            <ReadOnlyField
              label="State"
              value={client.state}
              placeholder="e.g., IL"
            />
            
            <ReadOnlyField
              label="Country"
              value={client.country}
              placeholder="e.g., USA"
            />
            
            <ReadOnlyField
              label="Zip Code"
              value={client.zipCode}
              placeholder="e.g., 62704"
            />
          </FourColumnBlock>
        </Box>

        <Divider sx={{ my: 4 }} />

        {/* Client Configuration */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
            Client Configuration
          </Typography>
          
          <FourColumnBlock>
            <ReadOnlyField
              label="Client Type"
              value={clientTypeLabels[client.clientType] || client.clientType}
              placeholder="Select Type"
            />
            
            <ReadOnlyField
              label="Industry"
              value={client.industry}
              placeholder="Select Industry"
            />
            
            <ReadOnlyField
              label="Default Currency"
              value={client.defaultCurrency ? `${client.defaultCurrency.code} - ${client.defaultCurrency.name}` : ''}
              placeholder="Select Currency"
            />
            
            <ReadOnlyStatusField
              label="Status"
              isActive={client.isActive}
            />
          </FourColumnBlock>
        </Box>

        <Divider sx={{ my: 4 }} />

        {/* Additional Information */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
            Additional Information
          </Typography>
          
          <Box sx={{ mb: 3 }}>
            <ReadOnlyTextArea
              label="Description"
              value={client.description}
              placeholder="Brief description of the client..."
            />
          </Box>
          
          <Box>
            <ReadOnlyTextArea
              label="Notes"
              value={client.notes}
              placeholder="Add any relevant notes about the client..."
            />
          </Box>
        </Box>

        {/* Associated End Clients - Only show for SI/MSP */}
        {(client.clientType === 'SI' || client.clientType === 'MSP') && (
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
                  Associated End Clients ({client.endClients?.length || 0})
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<AddIcon />}
                  disabled
                  sx={{
                    backgroundColor: '#f3f9ff',
                    borderColor: '#90caf9',
                    color: 'text.disabled',
                  }}
                >
                  Add End Client
                </Button>
              </Box>
              
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                End clients associated with this {client.clientType}. This section is only available for MSP and SI client types.
              </Typography>

              {!client.endClients || client.endClients.length === 0 ? (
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
                  {client.endClients.map((endClient) => (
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
                          disabled
                          sx={{ color: 'text.disabled' }}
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
            onClick={() => navigate('/clients')}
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
            Back to Clients
          </Button>
          {hasPermission('client:write') && (
            <Button
              component={Link}
              to={`/clients/edit/${client.id}`}
              variant="contained"
              startIcon={<EditIcon />}
              sx={{
                px: 4,
                py: 1.5,
                backgroundColor: '#1976d2',
                '&:hover': {
                  backgroundColor: '#1565c0',
                }
              }}
            >
              Edit Client
            </Button>
          )}
        </Box>
      </Paper>
    </Box>
  );
}

export default ViewClient;
