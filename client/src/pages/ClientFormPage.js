import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import ClientForm from '../components/ClientForm';
import { Box, Typography, Container } from '@mui/material';

function ClientFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);

  const { user, token, loading: authLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    // Wait for auth to load first
    if (authLoading) return;

    // Redirect if not authenticated
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    // Check roles after authentication is confirmed
    console.log('Checking user roles:', {
      user: user,
      hasAdmin: hasRole('admin'),
      hasRecruiter: hasRole('recruiter'),
      hasManager: hasRole('manager'),
      hasHiringManager: hasRole('hiring-manager'),
      userRole: user?.role,
      userRoles: user?.roles
    });
    
    if (!hasRole('admin') && !hasRole('recruiter') && !hasRole('manager') && !hasRole('hiring-manager')) {
      console.log('User does not have required role, redirecting to dashboard');
      navigate('/dashboard');
      return;
    }

    const fetchClient = async () => {
      if (id) {
        try {
          const res = await axios.get(`/api/clients/${id}`);
          const clientData = res.data.data;
          // Ensure defaultCurrency is properly set for the form
          if (clientData.defaultCurrency) {
            clientData.defaultCurrency = 
              clientData.defaultCurrency.id || clientData.defaultCurrency;
          } else {
            clientData.defaultCurrency = '';
          }
          setClient(clientData);
        } catch (err) {
          console.error('Error fetching client:', err);
          toast.error('Failed to load client data');
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };

    fetchClient();
  }, [id, navigate, hasRole, authLoading, isAuthenticated]);

  // Show loading if auth is still initializing
  if (authLoading) {
    return (
      <Box sx={{ p: 4 }}>
        <Typography>Loading authentication...</Typography>
      </Box>
    );
  }

  // Redirect if not authenticated
  if (!isAuthenticated) {
    return null; // Will redirect in useEffect
  }

  const handleSubmit = async (clientData) => {
    try {
      console.log('Current user:', user);
      console.log('Auth token from context:', token);
      console.log('User roles:', user?.roles || user?.role);
      
      const authToken = token || user?.token;
      if (!authToken) {
        toast.error('Authentication token missing. Please login again.');
        navigate('/login');
        return;
      }

      const config = {
        headers: {
          Authorization: `Bearer ${authToken}`
        }
      };

      const dataToSend = {
        ...clientData,
        addedBy: user.id || user.id
      };

      console.log('Submitting client data:', { dataToSend, config });

      let response;
      if (id) {
        response = await axios.put(`/api/clients/${id}`, dataToSend, config);
        console.log('Update response:', response.data);
        toast.success('Client updated successfully');
      } else {
        response = await axios.post('/api/clients', dataToSend, config);
        console.log('Create response:', response.data);
        toast.success('Client created successfully');
      }
      
      // Navigate only if we got a successful response
      if (response && response.data && response.data.success) {
        console.log('Successful operation, navigating to clients list');
        navigate('/clients');
      } else if (response && response.data) {
        console.log('Successful operation, navigating to clients list');
        navigate('/clients');
      } else {
        console.error('Unexpected response format:', response);
        toast.error('Operation completed but received unexpected response');
      }
    } catch (err) {
      console.error('Error submitting client:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
        headers: err.config?.headers
      });
      
      if (err.response?.status === 401) {
        toast.error('Session expired. Please login again.');
      } else {
        toast.error(err.response?.data?.message || 'Operation failed');
      }
    }
  };

  if (loading) {
    return (
      <Box sx={{ p: 4 }}>
        <Typography>Loading client data...</Typography>
      </Box>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <ClientForm
        onSubmit={handleSubmit}
        client={client}
        onCancel={() => navigate('/clients')}
        isEdit={!!id}
      />
    </Container>
  );
}

export default ClientFormPage;
