import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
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
  Chip
} from '@mui/material';
import {
  Edit as EditIcon,
  ArrowBack as ArrowBackIcon
} from '@mui/icons-material';
import applicantService from '../services/applicantService';
import { formatDateUSA } from '../utils/dateUtils';
import FourColumnBlock from './shared/FourColumnBlock';
import TwoColumnBlock from './shared/TwoColumnBlock';
import SingleColumnBlock from './shared/SingleColumnBlock';

const workAuthorizationLabels = {
  'authorized': 'Authorized to work',
  'visa_required': 'Visa required',
  'citizen': 'US Citizen',
  'permanent_resident': 'Permanent Resident'
};

const applicationStatusLabels = {
  'new': 'New',
  'reviewed': 'Reviewed',
  'interview': 'Interview',
  'hired': 'Hired',
  'rejected': 'Rejected'
};

function ViewApplicant() {
  const { token } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [applicant, setApplicant] = useState(null);

  useEffect(() => {
    if (!id || !token) return;

    const fetchApplicant = async () => {
      try {
        setLoading(true);
        const response = await applicantService.getApplicant(id, token);
        
        if (response?.data) {
          setApplicant(response.data);
        } else {
          setError('Applicant not found');
        }
      } catch (err) {
        console.error('Error fetching applicant:', err);
        setError('Failed to load applicant data');
      } finally {
        setLoading(false);
      }
    };

    fetchApplicant();
  }, [id, token]);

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

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !applicant) {
    return (
      <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
        <Alert severity="error" sx={{ mb: 3 }}>
          {error || 'Applicant not found'}
        </Alert>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/applicants')}
        >
          Back to Applicants
        </Button>
      </Box>
    );
  }

  // Parse applicant data for display
  const firstName = applicant.name?.split(' ')[0] || '';
  const lastName = applicant.name?.split(' ').slice(1).join(' ') || '';
  const socialMediaLink = applicant.socialMediaLinks?.[0]?.url || '';
  const locationDisplay = applicant.location ? 
    `${applicant.location.location}, ${applicant.location.state}, ${applicant.location.country}` : '';
  const dateOfBirth = applicant.dateOfBirth ? applicant.dateOfBirth.split('T')[0] : '';
  const taggedJobs = applicant.jobs?.map(job => job.title || job).join(', ') || '';
  const expectedPayRateDisplay = applicant.expectedPay ? 
    `${applicant.expectedPay} ${applicant.payRateType?.name || ''} (${applicant.currency?.code || ''})` : '';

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
          View Applicant
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          View the applicant details below. All fields are read-only.
        </Typography>
      </Box>

      <Paper sx={{ p: 4 }}>
        {/* Personal & Contact Information */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
            Personal & Contact Information
          </Typography>
          
          <FourColumnBlock>
            <ReadOnlyField
              label="First Name"
              value={firstName}
              placeholder="e.g., Jane"
            />
            
            <ReadOnlyField
              label="Last Name"
              value={lastName}
              placeholder="e.g., Doe"
            />
            
            <ReadOnlyField
              label="Email Address"
              value={applicant.email}
              placeholder="e.g., jane.doe@example.com"
            />
            
            <ReadOnlyField
              label="Phone Number"
              value={applicant.phone}
              placeholder="e.g., (123) 456-7890"
            />
          </FourColumnBlock>
          
          <Box sx={{ width: { xs: '100%', md: '25%' }, p: 2 }}>
            <ReadOnlyField
              label="Social Media Link"
              value={socialMediaLink}
              placeholder="e.g., https://linkedin.com/in/janedoe"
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
            <ReadOnlyField
              label="Unique ID"
              value={applicant.uniqueId}
              placeholder="e.g., 25-IT-00001"
            />
            
            <ReadOnlyField
              label="Location"
              value={locationDisplay}
              placeholder="e.g., New York, NY"
            />
            
            <ReadOnlyField
              label="Date of Birth"
              value={dateOfBirth}
              placeholder="YYYY-MM-DD"
            />
            
            <ReadOnlyField
              label="SSN (Last Four Digits)"
              value={applicant.ssn}
              placeholder="e.g., 1234"
            />
          </FourColumnBlock>
          
          <Box sx={{ width: { xs: '100%', md: '25%' }, p: 2 }}>
            <ReadOnlyField
              label="Driver's License (If Available)"
              value={applicant.driversLicense}
              placeholder="e.g., A1234567"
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
            <ReadOnlyField
              label="Tag to Job ID(s)"
              value={taggedJobs}
              placeholder="No jobs tagged"
            />
            
            <ReadOnlyField
              label="Expected Pay Rate"
              value={applicant.expectedPay}
              placeholder="e.g., 75000"
            />
            
            <ReadOnlyField
              label="Pay Rate Type"
              value={applicant.payRateType?.name}
              placeholder="Select Type"
            />
            
            <ReadOnlyField
              label="Currency"
              value={applicant.currency ? `${applicant.currency.code} - ${applicant.currency.name}` : ''}
              placeholder="Select Currency"
            />
          </FourColumnBlock>
          
          <TwoColumnBlock>
            <ReadOnlyField
              label="Source"
              value={applicant.source}
              placeholder="e.g., LinkedIn, Referral"
            />
            
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Resume File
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
                  justifyContent: 'space-between'
                }}
              >
                <Typography variant="body2" color={applicant.resume ? 'text.primary' : 'text.secondary'}>
                  {applicant.resume || 'No file uploaded'}
                </Typography>
                {applicant.resume && (
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => {
                      window.open(`/uploads/${applicant.resume}`, '_blank');
                    }}
                    sx={{ ml: 2 }}
                  >
                    View Resume
                  </Button>
                )}
              </Box>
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
            <ReadOnlyField
              label="Work Authorization Status"
              value={workAuthorizationLabels[applicant.workAuthorizationStatus] || applicant.workAuthorizationStatus}
              placeholder="Select Status"
            />
            
            <ReadOnlyField
              label="Application Status"
              value={applicationStatusLabels[applicant.status] || applicant.status}
              placeholder="Select Status"
            />
          </TwoColumnBlock>
        </Box>

        <Divider sx={{ my: 4 }} />

        {/* Professional History & Notes */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
            Professional History & Notes
          </Typography>
          
          <Box sx={{ mb: 3 }}>
            <ReadOnlyTextArea
              label="Candidate Employer Details (if any)"
              value={applicant.candidateEmployerDetails}
              placeholder="Previous employers, roles, dates..."
            />
          </Box>
          
          <Box>
            <ReadOnlyTextArea
              label="Notes/Comments"
              value={applicant.notesComments}
              placeholder="Add any relevant notes about the applicant..."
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
              disabled
              sx={{
                backgroundColor: '#f8f9fa',
                borderColor: '#e0e0e0',
                color: 'text.disabled',
              }}
            >
              Schedule Interview
            </Button>
            <Button
              variant="outlined"
              disabled
              sx={{
                backgroundColor: '#f8f9fa',
                borderColor: '#e0e0e0',
                color: 'text.disabled',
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
            onClick={() => navigate('/applicants')}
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
            Back to Applicants
          </Button>
          <Button
            component={Link}
            to={`/applicants/edit/${applicant.id}`}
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
            Edit Application
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}

export default ViewApplicant;
