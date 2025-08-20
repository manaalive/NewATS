import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Button,
  Chip,
  Divider,
  CircularProgress,
  Alert,
  Breadcrumbs,
  Link,
  Card,
  CardContent
} from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import { getLead } from '../services/leadService';
import { usePermissions } from '../hooks/usePermissions';
import TwoColumnBlock from './shared/TwoColumnBlock';
import FourColumnBlock from './shared/FourColumnBlock';

const ViewLead = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasPermission } = usePermissions();
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchLead = async () => {
      try {
        setLoading(true);
        const response = await getLead(id);
        setLead(response.data);
      } catch (err) {
        console.error('Error fetching lead:', err);
        setError('Failed to load lead details');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchLead();
    }
  }, [id]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/leads')}
          sx={{ mt: 2 }}
        >
          Back to Leads
        </Button>
      </Box>
    );
  }

  if (!lead) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="warning">Lead not found</Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/leads')}
          sx={{ mt: 2 }}
        >
          Back to Leads
        </Button>
      </Box>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'New Lead':
        return 'primary';
      case 'Working':
        return 'success';
      case 'Negotiating':
        return 'warning';
      case 'Lost':
        return 'error';
      default:
        return 'default';
    }
  };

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

  const ReadOnlyStatusField = ({ label, status }) => (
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
          label={status || 'Unknown'}
          color={getStatusColor(status)}
          size="small"
        />
      </Box>
    </Box>
  );

  return (
    <Box sx={{ p: 3 }}>
      {/* Breadcrumbs */}
      <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 2 }}>
        <Link
          color="inherit"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          sx={{ display: 'flex', alignItems: 'center' }}
        >
          <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />
          Home
        </Link>
        <Link
          color="inherit"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            navigate('/leads');
          }}
        >
          Leads
        </Link>
        <Typography color="text.primary">View Lead</Typography>
      </Breadcrumbs>

      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/leads')}
            variant="outlined"
          >
            Back to Leads
          </Button>
          <Typography variant="h4">
            View Lead: {lead.name}
          </Typography>
        </Box>
        {hasPermission('leads:write') && (
          <Button
            startIcon={<EditIcon />}
            variant="contained"
            onClick={() => navigate(`/leads/edit/${id}`)}
          >
            Edit Lead
          </Button>
        )}
      </Box>

      {/* Lead Details Card */}
      <Paper sx={{ p: 4 }}>
        {/* Contact Info */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
            Contact Info
          </Typography>
          
          <FourColumnBlock>
            <ReadOnlyField
              label="Lead Name *"
              value={lead.name}
              placeholder="e.g., Acme Corp"
            />
            
            <ReadOnlyField
              label="Contact Person"
              value={lead.contactPerson}
              placeholder="e.g., John Doe"
            />
            
            <ReadOnlyField
              label="Email"
              value={lead.email}
              placeholder="e.g., contact@acmecorp.com"
            />
            
            <ReadOnlyField
              label="Phone Number"
              value={lead.phone}
              placeholder="e.g., (555) 123-4567"
            />
          </FourColumnBlock>
        </Box>

        <Divider sx={{ my: 4 }} />

        {/* Company Details */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
            Company Details
          </Typography>
          
          <FourColumnBlock>
            <ReadOnlyField
              label="Website"
              value={lead.website}
              placeholder="e.g., https://www.acmecorp.com"
            />
            
            <ReadOnlyField
              label="Industry"
              value={lead.industry}
              placeholder="e.g., Technology"
            />
            
            <ReadOnlyField
              label="Client Type"
              value={lead.clientType}
              placeholder="e.g., End Client"
            />
            
            <ReadOnlyField
              label="Address"
              value={lead.address}
              placeholder="e.g., 123 Main St"
            />
          </FourColumnBlock>
          
          <FourColumnBlock>
            <ReadOnlyField
              label="City"
              value={lead.city}
              placeholder="e.g., Springfield"
            />
            
            <ReadOnlyField
              label="State"
              value={lead.state}
              placeholder="e.g., IL"
            />
            
            <ReadOnlyField
              label="Zip Code"
              value={lead.zipCode}
              placeholder="e.g., 62704"
            />
            
            <ReadOnlyField
              label="Country"
              value={lead.country}
              placeholder="e.g., USA"
            />
          </FourColumnBlock>
        </Box>

        <Divider sx={{ my: 4 }} />

        {/* Additional Info */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
            Additional Info
          </Typography>
          
          <TwoColumnBlock>
            <ReadOnlyStatusField
              label="Lead Status"
              status={lead.leadStatus}
            />
            
            <ReadOnlyField
              label="Created Date"
              value={lead.createdAt ? new Date(lead.createdAt).toLocaleDateString() : ''}
              placeholder="Not available"
            />
          </TwoColumnBlock>
          
          <Box sx={{ mb: 3 }}>
            <ReadOnlyTextArea
              label="Description"
              value={lead.description}
              placeholder="Brief description of the lead..."
            />
          </Box>
          
          <Box>
            <ReadOnlyTextArea
              label="Notes"
              value={lead.notes}
              placeholder="Add any relevant notes about the lead..."
            />
          </Box>
        </Box>

        {/* Action Buttons */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
          <Button
            onClick={() => navigate('/leads')}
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
            Back to Leads
          </Button>
          {hasPermission('leads:write') && (
            <Button
              onClick={() => navigate(`/leads/edit/${id}`)}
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
              Edit Lead
            </Button>
          )}
        </Box>
      </Paper>
    </Box>
  );
};

export default ViewLead;
