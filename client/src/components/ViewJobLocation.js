import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Snackbar,
  Chip
} from '@mui/material';
import {
  Edit as EditIcon,
  ArrowBack as ArrowBackIcon
} from '@mui/icons-material';
import axios from 'axios';
import { usePermissions } from '../hooks/usePermissions';

function ViewJobLocation() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasPermission } = usePermissions();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [jobLocation, setJobLocation] = useState(null);

  useEffect(() => {
    if (!id) return;

    const fetchJobLocation = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/api/joblocations/${id}`);
        
        if (response?.data?.data) {
          setJobLocation(response.data.data);
        } else {
          setError('Job location not found');
        }
      } catch (err) {
        console.error('Error fetching job location:', err);
        setError('Failed to load job location data');
      } finally {
        setLoading(false);
      }
    };

    fetchJobLocation();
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

  if (error || !jobLocation) {
    return (
      <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
        <Alert severity="error" sx={{ mb: 3 }}>
          {error || 'Job location not found'}
        </Alert>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/joblocations')}
        >
          Back to Job Locations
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
          View Job Location
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          View the job location details below. All fields are read-only.
        </Typography>
      </Box>

      <Paper sx={{ p: 4 }}>
        {/* Basic Information */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
            Job Location Information
          </Typography>
          
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 3, mb: 3 }}>
            <ReadOnlyField
              label="Country"
              value={jobLocation.country}
              placeholder="e.g., United States"
            />
            
            <ReadOnlyField
              label="State"
              value={jobLocation.state}
              placeholder="e.g., New York"
            />
            
            <ReadOnlyField
              label="Location"
              value={jobLocation.location}
              placeholder="e.g., New York City"
            />
          </Box>
          
          <ReadOnlyStatusField
            label="Status"
            isActive={jobLocation.isActive}
          />
        </Box>

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
          <Button
            onClick={() => navigate('/joblocations')}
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
            Back to Job Locations
          </Button>
          {hasPermission('joblocation:write') && (
            <Button
              onClick={() => navigate(`/joblocations?edit=${id}`)}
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
              Edit Job Location
            </Button>
          )}
        </Box>
      </Paper>
    </Box>
  );
}

export default ViewJobLocation;
