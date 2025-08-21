import { useState, useEffect } from 'react';
import { useAuth } from '../context/authContext';
import { usePermissions } from '../hooks/usePermissions';
import useConfirmationDialog from '../hooks/useConfirmationDialog';
import { Link } from 'react-router-dom';
import applicantService from '../services/applicantService';
import workflowService from '../services/workflowService';
import { formatDateUSA } from '../utils/dateUtils';
import axios from 'axios';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  IconButton,
  Divider,
  Chip,
  Avatar,
  Collapse,
  TextField,
  InputAdornment,
  Select,
  FormControl,
  InputLabel,
  Grid,
  Paper,
  Stack,
  Tooltip,
  CircularProgress,
  Container,
  Badge,
  MenuItem
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Work as WorkIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  ChangeCircle as ChangeStageIcon,
  LocalOffer as TagIcon,
  Timeline as WorkflowIcon
} from '@mui/icons-material';
import WorkflowStatusChip from '../components/WorkflowStatusChip';
import WorkflowViewDialog from '../components/WorkflowViewDialog-new';
import ChangeStageDialog from '../components/ChangeStageDialog-new';
import TagJobsDialog from '../components/TagJobsDialog';
import PermissionGuard from '../components/shared/PermissionGuard';
import { handleDeleteError } from '../utils/deleteErrorHandler';

function ApplicantManagement() {
  const { hasRole, token } = useAuth();
  const { PERMISSIONS } = usePermissions();
  const { showDeleteConfirmation, ConfirmationDialog } = useConfirmationDialog();
  const [allApplicants, setAllApplicants] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusOptions, setStatusOptions] = useState([]);
  const [workflowStages, setWorkflowStages] = useState([]);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [useWorkflowView, setUseWorkflowView] = useState(false);
  const [workflowDialogOpen, setWorkflowDialogOpen] = useState(false);
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [changeStageDialogOpen, setChangeStageDialogOpen] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);

  // Tag Jobs Dialog state
  const [tagJobsDialogOpen, setTagJobsDialogOpen] = useState(false);
  const [selectedApplicantForTagging, setSelectedApplicantForTagging] = useState(null);
  
  // Stats State
  const [statsLoading, setStatsLoading] = useState(true);
  const [stats, setStats] = useState({
    newApplicants: 0,
    reviewedApplicants: 0,
    interviewApplicants: 0,
    hiredApplicants: 0,
    rejectedApplicants: 0,
    totalApplicants: 0,
    avgApplicantsPerWeek: 0
  });
  
  // UI State
  const [expandedApplicants, setExpandedApplicants] = useState({});
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [workflowFilter, setWorkflowFilter] = useState('All Workflow Stage');
  const [jobTitleFilter, setJobTitleFilter] = useState('All Job Titles');
  const [workAuthFilter, setWorkAuthFilter] = useState('All Work Authorization');
  const [locationFilter, setLocationFilter] = useState('All Locations');
  const [skillSetFilter, setSkillSetFilter] = useState('All Skill Sets');
  // Filter options
  const [jobTitleOptions, setJobTitleOptions] = useState(['All Job Titles']);
  const [workAuthOptions, setWorkAuthOptions] = useState(['All Work Authorization']);
  const [locationOptions, setLocationOptions] = useState(['All Locations']);
  const [skillSetOptions, setSkillSetOptions] = useState(['All Skill Sets']);

  useEffect(() => {
    fetchApplicantStats();
    fetchData();
  }, [token]);

  const fetchApplicantStats = async () => {
    try {
      console.log('Fetching applicant stats...');
      const res = await axios.get('/api/dashboard/applicant-stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('Applicant stats response:', res.data);
      if (res.data.success) {
        console.log('Setting stats:', res.data.data);
        setStats(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching applicant stats:', err);
    } finally {
      setStatsLoading(false);
    }
  };

  const fetchData = async () => {
    try {
      console.log('🔄 Starting fetchData, token:', token ? 'exists' : 'missing');
      
      // Fetch all data in parallel for faster loading
      const [applicantsRes, stagesRes] = await Promise.allSettled([
        applicantService.getApplicants(token),
        workflowService.getStages(token)
      ]);

      // Handle applicants data
      if (applicantsRes.status === 'fulfilled' && applicantsRes.value?.data) {
        setAllApplicants(applicantsRes.value.data);
        setApplicants(applicantsRes.value.data);
        console.log('Regular applicants loaded:', applicantsRes.value.data.length);
        console.log('Sample applicant data:', applicantsRes.value.data[0]); // Debug first applicant
      }

      // Handle workflow stages data
      if (stagesRes.status === 'fulfilled' && stagesRes.value?.data) {
        setWorkflowStages(stagesRes.value.data);
        console.log('✅ Workflow stages set:', stagesRes.value.data.length);
      } else {
        console.error('❌ Failed to load workflow stages:', stagesRes.status, stagesRes.reason?.message || stagesRes.reason);
        // Set empty array as fallback
        setWorkflowStages([]);
      }

      // Try to enhance with workflow data in background (non-blocking)
      applicantService.getApplicantsWithWorkflow(token)
        .then(workflowRes => {
          if (workflowRes?.data && workflowRes.data.length > 0) {
            console.log('✅ Workflow data available. Count:', workflowRes.data.length);
            // Don't switch to workflow view - keep using regular applicant data for display
            // but enhance the regular applicants with workflow information
            console.log('📊 Keeping regular applicant view but enhancing with workflow data');
          }
        })
        .catch(workflowErr => {
          console.log('❌ Workflow data not available, using regular applicant data:', workflowErr.message);
        });
      
      // Set status options
      setStatusOptions(['new', 'reviewed', 'interview', 'hired', 'rejected']);
      setOptionsLoading(false);
    } catch (err) {
      console.error('Error in fetchData:', err);
      setOptionsLoading(false);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (applicantId) => {
    const applicant = applicants.find(a => a.id === applicantId);
    const confirmed = await showDeleteConfirmation(
      'Delete Applicant',
      `Are you sure you want to delete "${applicant?.name}"? This action cannot be undone.`
    );
    
    if (confirmed) {
      try {
        await applicantService.deleteApplicant(applicantId, token);
        setApplicants(applicants.filter(a => a.id !== applicantId));
        setAllApplicants(allApplicants.filter(a => a.id !== applicantId));
        // Refresh stats after deletion
        fetchApplicantStats();
      } catch (error) {
        handleDeleteError(error, 'applicant');
      }
    }
  };

  const handleStageChange = async (applicantId, stageId, notes, applicationId = null) => {
    try {
      let targetApplicationId = applicationId;
      
      // If no applicationId provided, try to find it from the applicant
      if (!targetApplicationId) {
        const applicant = applicants.find(a => a.id === applicantId);
        if (!applicant?.application?.id) {
          console.error('No application found for this applicant');
          return;
        }
        targetApplicationId = applicant.application.id;
      }

      await applicantService.updateApplicantWorkflowStage(
        applicantId, 
        targetApplicationId, 
        stageId, 
        notes, 
        token
      );
      
      // Refresh the data using regular applicants endpoint to maintain consistency
      console.log('🔄 Refreshing applicant data after workflow stage change...');
      const applicantsRes = await applicantService.getApplicants(token);
      if (applicantsRes?.data) {
        setAllApplicants(applicantsRes.data);
        setApplicants(applicantsRes.data);
        console.log('✅ Applicant data refreshed successfully');
      }
    } catch (err) {
      console.error('Error updating workflow stage:', err);
    }
  };

  const handleViewWorkflow = (applicantId, applicationId = null) => {
    // Find the specific applicant-application combination
    let applicant;
    
    if (useWorkflowView && applicationId) {
      // In workflow view, find by the combination of applicant ID and application ID
      applicant = applicants.find(a => 
        a.id === applicantId && a.application?.id === applicationId
      );
    } else {
      // Fallback to finding by applicant ID only
      applicant = applicants.find(a => a.id === applicantId);
    }
    
    if (applicant) {
      setSelectedApplicant(applicant);
      setWorkflowDialogOpen(true);
    } else {
      console.error('Applicant not found:', applicantId, applicationId);
    }
  };

  const toggleExpanded = (applicantId) => {
    setExpandedApplicants(prev => ({
      ...prev,
      [applicantId]: !prev[applicantId]
    }));
  };


  const applyFilters = () => {
    let filtered = allApplicants;

    // Search filter
    if (searchText) {
      const searchTerm = searchText.toLowerCase();
      filtered = filtered.filter(applicant => {
        const matchesName = applicant.name.toLowerCase().includes(searchTerm);
        const matchesEmail = applicant.email.toLowerCase().includes(searchTerm);
        const matchesPhone = applicant.phone.toLowerCase().includes(searchTerm);
        
        if (useWorkflowView && applicant.application) {
          const matchesJob = applicant.application.job?.title?.toLowerCase().includes(searchTerm);
          const matchesStage = applicant.application.currentStage?.name?.toLowerCase().includes(searchTerm);
          return matchesName || matchesEmail || matchesPhone || matchesJob || matchesStage;
        } else {
          const matchesJob = applicant.job?.title && applicant.job.title.toLowerCase().includes(searchTerm);
          return matchesName || matchesEmail || matchesPhone || matchesJob;
        }
      });
    }

    // Status filter
    if (statusFilter && statusFilter !== 'All Status') {
      filtered = filtered.filter(applicant => applicant.status === statusFilter);
    }

    // Workflow stage filter
    if (workflowFilter && workflowFilter !== 'All Workflow Stage' && useWorkflowView) {
      if (workflowFilter === 'no-stage') {
        filtered = filtered.filter(applicant => !applicant.application?.currentStage);
      } else {
        filtered = filtered.filter(applicant => applicant.application?.currentStage?.id === workflowFilter);
      }
    }

    setApplicants(filtered);
  };

  const resetFilters = () => {
    setSearchText('');
    setStatusFilter('All Status');
    setWorkflowFilter('All Workflow Stage');
    setJobTitleFilter('All Job Titles');
    setWorkAuthFilter('All Work Authorization');
    setLocationFilter('All Locations');
    setSkillSetFilter('All Skill Sets');
    setApplicants(allApplicants);
  };

  const handleTagJobs = (applicant) => {
    // Get the jobs that are already tagged to this applicant from the grouped data
    const groupedData = groupedApplicants[applicant.id || applicant.id];
    const applicantJobs = groupedData?.applications?.length > 0 
      ? groupedData.applications.map(app => app.job).filter(Boolean)
      : applicant.jobs || []; // Fallback to applicant.jobs if available
    
    setSelectedApplicantForTagging({
      ...applicant,
      jobs: applicantJobs
    });
    setTagJobsDialogOpen(true);
  };

  const updateSingleApplicantData = async (applicantId) => {
    try {
      console.log('Updating single applicant data for:', applicantId);
      
      // Fetch updated data for this specific applicant
      const response = await axios.get(`/api/applicants/${applicantId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        const updatedApplicant = response.data.data;
        
        // Fetch applications for this applicant
        const applicationsResponse = await axios.get(`/api/applicant-applications?applicantId=${applicantId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (applicationsResponse.data.success && Array.isArray(applicationsResponse.data.data)) {
          updatedApplicant.applications = applicationsResponse.data.data.map(app => {
            const appData = { ...app };
            appData.id = appData.id;
            if (appData.job) {
              appData.job.id = appData.job.id;
            }
            return appData;
          });
        } else {
          console.warn('Invalid applications response structure:', applicationsResponse.data);
          updatedApplicant.applications = [];
        }
        
        // Update both allApplicants and applicants arrays
        const updateApplicantInArray = (applicantsArray) => {
          return applicantsArray.map(applicant => 
            (applicant.id || applicant.id) === applicantId ? updatedApplicant : applicant
          );
        };
        
        setAllApplicants(prev => updateApplicantInArray(prev));
        setApplicants(prev => updateApplicantInArray(prev));
        
        console.log('Successfully updated single applicant data');
      }
    } catch (error) {
      console.error('Error updating single applicant data:', error);
      // Fallback to full refresh if single update fails
      console.log('Falling back to full data refresh...');
      fetchData();
    }
  };

  const handleSaveJobTags = async (applicantId, selectedJobIds) => {
    try {
      console.log('Saving job tags for applicant:', applicantId, 'jobs:', selectedJobIds);
      
      // Get current job applications for this applicant
      const currentApplicant = applicants.find(a => (a.id || a.id) === applicantId);
      
      // Extract current job IDs from multiple possible sources
      let currentJobIds = [];
      
      // From applications array (preferred source)
      if (currentApplicant?.applications?.length > 0) {
        currentJobIds = currentApplicant.applications.map(app => {
          // Try different possible job ID sources
          return app.jobId || app.job?.id || app.job?.id;
        }).filter(Boolean);
      }
      // Fallback to jobs array if no applications
      else if (currentApplicant?.jobs?.length > 0) {
        currentJobIds = currentApplicant.jobs.map(job => job.id || job.id).filter(Boolean);
      }
      
      console.log('Current job IDs:', currentJobIds);
      console.log('Selected job IDs:', selectedJobIds);
      
      // Find jobs to add and remove
      const jobsToAdd = selectedJobIds.filter(jobId => !currentJobIds.includes(jobId));
      const jobsToRemove = currentJobIds.filter(jobId => !selectedJobIds.includes(jobId));
      
      console.log('Jobs to add:', jobsToAdd);
      console.log('Jobs to remove:', jobsToRemove);
      
      const promises = [];
      
      // Add new job applications
      jobsToAdd.forEach(jobId => {
        promises.push(
          axios.post('/api/applicant-applications', {
            applicantId: applicantId,
            jobId: jobId
          }, {
            headers: { Authorization: `Bearer ${token}` }
          }).catch(error => {
            console.error(`Error adding job ${jobId}:`, error.response?.data || error.message);
            return { status: 'rejected', reason: error };
          })
        );
      });
      
      // Remove job applications
      if (jobsToRemove.length > 0) {
        // First, get all applications for this applicant to find the application IDs to delete
        try {
          const applicationsResponse = await axios.get(`/api/applicant-applications?applicantId=${applicantId}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          
          if (applicationsResponse.data.success) {
            console.log('Applications to check for removal:', applicationsResponse.data.data);
            
            const applicationsToDelete = applicationsResponse.data.data.filter(app => {
              const appJobId = app.jobId || app.job?.id || app.job?.id;
              const shouldDelete = jobsToRemove.includes(appJobId);
              console.log(`Application ${app.id} with jobId ${appJobId}: ${shouldDelete ? 'DELETE' : 'KEEP'}`);
              return shouldDelete;
            });
            
            console.log('Applications to delete:', applicationsToDelete.map(app => ({ id: app.id, jobId: app.jobId || app.job?.id })));
            
            applicationsToDelete.forEach(app => {
              promises.push(
                axios.delete(`/api/applicant-applications/${app.id}`, {
                  headers: { Authorization: `Bearer ${token}` }
                }).catch(error => {
                  console.error(`Error removing application ${app.id}:`, error.response?.data || error.message);
                  return { status: 'rejected', reason: error };
                })
              );
            });
          }
        } catch (error) {
          console.error('Error fetching applications for removal:', error);
        }
      }
      
      if (promises.length > 0) {
        console.log(`Executing ${promises.length} operations...`);
        const results = await Promise.allSettled(promises);
        
        // Count successful and failed operations
        const successful = results.filter(result => result.status === 'fulfilled' && result.value?.status !== 'rejected').length;
        const failed = results.filter(result => result.status === 'rejected' || result.value?.status === 'rejected').length;
        
        console.log(`Operation completed: ${successful} successful, ${failed} failed`);
        
        if (failed > 0) {
          console.log('Failed operations:', results.filter(result => result.status === 'rejected' || result.value?.status === 'rejected'));
        }
        
        if (successful > 0 || failed === 0) {
          console.log(`Successfully updated job associations for this applicant!`);
        } else {
          console.log('Some operations failed. Please check the console for details.');
        }
      } else {
        console.log('No changes needed - job associations are already up to date.');
      }
      
      // Instead of refreshing all data, update only the specific applicant
      await updateSingleApplicantData(applicantId);
    } catch (err) {
      console.error('Error saving job tags:', err);
    }
  };

  useEffect(() => {
    applyFilters();
  }, [searchText, statusFilter, workflowFilter, allApplicants]);

  // Authorization check - use permission-based access control
  const { hasPermission } = usePermissions();
  
  if (!hasPermission(PERMISSIONS.APPLICANT_READ) && !hasPermission(PERMISSIONS.APPLICANT_WRITE)) {
    return (
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '50vh',
        flexDirection: 'column',
        gap: '1rem'
      }}>
        <Typography variant="h5" color="text.secondary">
          Access Denied
        </Typography>
        <Typography variant="body1" color="text.secondary">
          You don't have permission to access the Applicant Management page.
        </Typography>
      </Box>
    );
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'active': return 'success';
      case 'new': return 'default';
      case 'reviewed': return 'info';
      case 'interview': return 'warning';
      case 'hired': return 'success';
      case 'rejected': return 'error';
      default: return 'default';
    }
  };

  const getStageColor = (stageName) => {
    switch(stageName?.toLowerCase()) {
      case 'applied':
      case 'application received':
      case 'initial screen':
      case 'initial screening':
        return '#757575'; // Grey - Initial Screen
      case 'internal review':
      case 'screening':
      case 'phone screening':
        return '#000000'; // Black - Internal Review
      case 'client submission':
      case 'submitted to client':
        return '#8d6e63'; // Brown - Client Submission
      case 'technical interview':
      case 'tech interview':
        return '#2196f3'; // Blue - Technical Interview
      case 'client interview':
      case 'interview':
      case 'first interview':
      case 'panel interview':
      case 'final interview':
        return '#ffeb3b'; // Yellow - Client Interview
      case 'offer':
      case 'offer sent':
      case 'offer extended':
        return '#c8e6c9'; // Lemon Light Green - Offer Extended
      case 'hired':
      case 'placed':
      case 'onboarded':
      case 'successfully placed':
        return '#4caf50'; // Bright Green - Successfully Placed
      case 'rejected':
        return '#f44336'; // Red - Rejected
      case 'withdrawn':
        return '#f44336'; // Red - Withdrawn
      default:
        return '#757575'; // Grey - Default
    }
  };

  const StatCard = ({ title, value, color, isLoading }) => (
    <Card sx={{ height: '100%', border: `1px solid ${color}20` }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {title}
        </Typography>
        {isLoading ? (
          <CircularProgress size={24} />
        ) : (
          <Typography variant="h3" sx={{ fontWeight: 'bold', color: color }}>
            {value}
          </Typography>
        )}
      </CardContent>
    </Card>
  );

  // Group applicants by applicant ID for hierarchical display
  const groupedApplicants = applicants.reduce((acc, applicant) => {
    const applicantId = applicant.id;
    if (!acc[applicantId]) {
      acc[applicantId] = {
        applicant: applicant,
        applications: []
      };
    }
    
    // Use applications from the regular applicant data (now includes job details)
    if (applicant.applications && applicant.applications.length > 0) {
      acc[applicantId].applications = applicant.applications;
    } else if (useWorkflowView && applicant.application) {
      acc[applicantId].applications.push(applicant.application);
    }
    
    return acc;
  }, {});

  if (loading || optionsLoading) {
    return <div>Loading applicants and filter options...</div>;
  }

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Box>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold', mb: 1 }}>
            Applicant Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your applicants and track their progress
          </Typography>
        </Box>
        <PermissionGuard permissions={PERMISSIONS.APPLICANT_WRITE}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            component={Link}
            to="/applicants/create"
            sx={{ 
              bgcolor: '#2563eb',
              '&:hover': { bgcolor: '#1d4ed8' },
              textTransform: 'none',
              fontWeight: 600
            }}
          >
            Add New Applicant
          </Button>
        </PermissionGuard>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
          <StatCard
            title="New Applicants"
            value={stats.newApplicants}
            color="#2563eb"
            isLoading={statsLoading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
          <StatCard
            title="Under Review"
            value={stats.reviewedApplicants}
            color="#f59e0b"
            isLoading={statsLoading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
          <StatCard
            title="In Interview"
            value={stats.interviewApplicants}
            color="#7c3aed"
            isLoading={statsLoading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
          <StatCard
            title="Hired"
            value={stats.hiredApplicants}
            color="#16a34a"
            isLoading={statsLoading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
          <StatCard
            title="Total Applicants"
            value={stats.totalApplicants}
            color="#dc2626"
            isLoading={statsLoading}
          />
        </Grid>
      </Grid>

      {/* Search and Filters */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, alignItems: 'center', flexWrap: 'wrap' }}>
        <TextField
          placeholder="Search applicants by name, job, or status..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          sx={{ flex: 1, minWidth: 300 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
        />
        
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>Job Title</InputLabel>
          <Select
            value={jobTitleFilter}
            label="Job Title"
            onChange={(e) => setJobTitleFilter(e.target.value)}
          >
            {jobTitleOptions.map(option => (
              <MenuItem key={option} value={option}>{option}</MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>Status</InputLabel>
          <Select
            value={statusFilter}
            label="Status"
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <MenuItem value="All Status">All Status</MenuItem>
            {statusOptions.map(status => (
              <MenuItem key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl sx={{ minWidth: 180 }}>
          <InputLabel>Work Authorization Status</InputLabel>
          <Select
            value={workAuthFilter}
            label="Work Authorization Status"
            onChange={(e) => setWorkAuthFilter(e.target.value)}
          >
            {workAuthOptions.map(option => (
              <MenuItem key={option} value={option}>{option}</MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>Location</InputLabel>
          <Select
            value={locationFilter}
            label="Location"
            onChange={(e) => setLocationFilter(e.target.value)}
          >
            {locationOptions.map(option => (
              <MenuItem key={option} value={option}>{option}</MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>Skill Set</InputLabel>
          <Select
            value={skillSetFilter}
            label="Skill Set"
            onChange={(e) => setSkillSetFilter(e.target.value)}
          >
            {skillSetOptions.map(option => (
              <MenuItem key={option} value={option}>{option}</MenuItem>
            ))}
          </Select>
        </FormControl>

        <Button 
          variant="outlined" 
          onClick={resetFilters}
          sx={{ textTransform: 'none' }}
        >
          Reset
        </Button>
      </Box>

      {/* Applicants Section Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
          Applicants ({Object.keys(groupedApplicants).length})
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {Object.keys(groupedApplicants).length === 1 ? '1 applicant' : `${Object.keys(groupedApplicants).length} applicants`} found
        </Typography>
      </Box>

      {/* Applicants Cards */}
      {loading || optionsLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : Object.keys(groupedApplicants).length === 0 ? (
        <Paper sx={{ textAlign: 'center', py: 8, borderRadius: 3 }}>
          <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
            No applicants found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {allApplicants.length === 0 
              ? 'Add a new applicant to get started'
              : 'Try adjusting your search criteria'
            }
          </Typography>
          {allApplicants.length > 0 && (
            <Button variant="outlined" onClick={resetFilters}>
              Clear Filters
            </Button>
          )}
        </Paper>
      ) : (
        <Box>
          {Object.values(groupedApplicants).map(({ applicant, applications }) => (
            <Card 
              key={applicant.id} 
              sx={{ 
                mb: 2,
                borderRadius: 3,
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
                border: '1px solid rgba(0, 0, 0, 0.05)',
                '&:hover': {
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
                  transform: 'translateY(-2px)',
                  transition: 'all 0.3s ease-in-out'
                }
              }}
            >
              <CardContent sx={{ p: 3 }}>
                {/* Single Line Layout - Applicant Info */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
                  <Avatar sx={{ bgcolor: 'primary.main', mr: 1 }}>
                    <PersonIcon />
                  </Avatar>
                  
                  <Typography 
                    variant="h6" 
                    component={Link}
                    to={`/applicants/edit/${applicant.id}`}
                    sx={{ 
                      fontWeight: 600, 
                      minWidth: 'fit-content', 
                      mr: 2,
                      textDecoration: 'none',
                      color: 'primary.main',
                      cursor: 'pointer',
                      '&:hover': {
                        textDecoration: 'underline'
                      }
                    }}
                  >
                    {applicant.name}
                  </Typography>
                  
                  <Chip 
                    label={applicant.status || 'active'}
                    color={getStatusColor(applicant.status)}
                    size="small"
                    sx={{ textTransform: 'capitalize', mr: 2 }}
                  />

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mr: 2 }}>
                    <EmailIcon sx={{ color: 'text.secondary', fontSize: 18 }} />
                    <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                      {applicant.email}
                    </Typography>
                  </Box>
                  
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mr: 2 }}>
                    <PhoneIcon sx={{ color: 'text.secondary', fontSize: 18 }} />
                    <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                      {applicant.phone}
                    </Typography>
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary" sx={{ mr: 2 }}>
                    {applications.length || applicant.jobCount || 0} Applications
                  </Typography>

                  {/* Spacer to push buttons to the right */}
                  <Box sx={{ flex: 1 }} />
                  
                  {/* Tag Jobs Button */}
                  <PermissionGuard permissions={PERMISSIONS.APPLICANT_WRITE}>
                    <Badge 
                      badgeContent={
                        applications.length > 0 
                          ? applications.length 
                          : (applicant.jobs && applicant.jobs.length > 0) 
                            ? applicant.jobs.length 
                            : (applicant.jobCount > 0) 
                              ? applicant.jobCount 
                              : null
                      } 
                      color="primary"
                      sx={{
                        '& .MuiBadge-badge': {
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          minWidth: '20px',
                          height: '20px'
                        }
                      }}
                    >
                      <Chip
                        icon={<TagIcon />}
                        label="Tag"
                        variant="outlined"
                        size="small"
                        color="primary"
                        onClick={() => handleTagJobs(applicant)}
                        sx={{
                          cursor: 'pointer',
                          backgroundColor: 'transparent',
                          '& .MuiChip-label': {
                            fontWeight: 500,
                            fontSize: '0.75rem'
                          }
                        }}
                      />
                    </Badge>
                  </PermissionGuard>

                  {/* View Applicant Button */}
                  <PermissionGuard permissions={PERMISSIONS.APPLICANT_READ}>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<ViewIcon />}
                      component={Link}
                      to={`/applicants/view/${applicant.id}`}
                      sx={{
                        textTransform: 'none',
                        fontSize: '0.75rem',
                        fontWeight: 500,
                        px: 2,
                        py: 0.5,
                        ml: 1,
                        borderColor: '#4caf50',
                        color: '#4caf50',
                        textDecoration: 'none',
                        '&:hover': {
                          borderColor: '#388e3c',
                          backgroundColor: 'rgba(76, 175, 80, 0.04)',
                          textDecoration: 'none'
                        }
                      }}
                    >
                      View
                    </Button>
                  </PermissionGuard>
                  
                  {/* Edit Applicant Button */}
                  <PermissionGuard permissions={PERMISSIONS.APPLICANT_WRITE}>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<EditIcon />}
                      component={Link}
                      to={`/applicants/edit/${applicant.id}`}
                      sx={{
                        textTransform: 'none',
                        fontSize: '0.75rem',
                        fontWeight: 500,
                        px: 2,
                        py: 0.5,
                        ml: 1,
                        borderColor: '#1976d2',
                        color: '#1976d2',
                        textDecoration: 'none',
                        '&:hover': {
                          borderColor: '#1565c0',
                          backgroundColor: 'rgba(25, 118, 210, 0.04)',
                          textDecoration: 'none'
                        }
                      }}
                    >
                      Edit
                    </Button>
                  </PermissionGuard>
                  
                  {/* Delete Applicant Button */}
                  <PermissionGuard permissions={PERMISSIONS.APPLICANT_DELETE}>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<DeleteIcon />}
                      onClick={() => handleDelete(applicant.id)}
                      sx={{
                        textTransform: 'none',
                        fontSize: '0.75rem',
                        fontWeight: 500,
                        px: 2,
                        py: 0.5,
                        ml: 1,
                        borderColor: '#d32f2f',
                        color: '#d32f2f',
                        '&:hover': {
                          borderColor: '#c62828',
                          backgroundColor: 'rgba(211, 47, 47, 0.04)'
                        }
                      }}
                    >
                      Delete
                    </Button>
                  </PermissionGuard>
                </Box>

                {/* Job Applications Section */}
                {(applications.length > 0 || applicant.jobCount > 0) && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Box 
                      sx={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                        p: 1,
                        borderRadius: 1,
                        '&:hover': { backgroundColor: 'rgba(0, 0, 0, 0.02)' }
                      }}
                      onClick={() => toggleExpanded(applicant.id)}
                    >
                      <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                        Job Applications ({applications.length || applicant.jobCount || 0})
                      </Typography>
                      <IconButton size="small">
                        {expandedApplicants[applicant.id] ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                      </IconButton>
                    </Box>
                  </>
                )}


                {/* Expanded Content - Job Applications */}
                <Collapse in={expandedApplicants[applicant.id]}>
                  <Box sx={{ mt: 3, pl: 6 }}>
                    <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
                      Job Applications
                    </Typography>
                    
                    {applications.length > 0 ? (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {applications.map((application, index) => (
                          <Box
                            key={application.id || index}
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 3,
                              p: 2,
                              border: 1,
                              borderColor: 'grey.200',
                              borderRadius: 1,
                              bgcolor: 'grey.50',
                              flexWrap: 'wrap'
                            }}
                          >
                            <Typography variant="body2" sx={{ fontWeight: 500, minWidth: 30, mr: 1 }}>
                              #{index + 1}
                            </Typography>
                            
                            <Typography variant="subtitle2" sx={{ fontWeight: 600, minWidth: 'fit-content', mr: 2 }}>
                              {application.job?.title || 'Unknown Job'}
                            </Typography>
                            
                            <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap', mr: 2 }}>
                              Applied: {application.applicationDate ? formatDateUSA(application.applicationDate) : 'Not Set'}
                            </Typography>

                            <Chip 
                              label={application.currentStage?.name || 'No Stage'} 
                              size="small" 
                              sx={{ 
                                fontSize: '0.75rem',
                                fontWeight: 600,
                                backgroundColor: application.currentStage?.color || getStageColor(application.currentStage?.name),
                                color: '#ffffff',
                                border: 'none',
                                borderRadius: '16px',
                                px: 1.5,
                                py: 0.5,
                                mr: 2,
                                minWidth: '100px',
                                '& .MuiChip-label': {
                                  px: 1,
                                  py: 0.25,
                                  fontSize: '0.75rem',
                                  fontWeight: 600
                                },
                                '&:hover': {
                                  transform: 'scale(1.02)',
                                  transition: 'all 0.2s ease-in-out'
                                }
                              }}
                            />

                            <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap', mr: 3 }}>
                              Last Activity: {application.lastActivity ? formatDateUSA(application.lastActivity) : 'N/A'}
                            </Typography>

                            {/* Spacer to push buttons to the right */}
                            <Box sx={{ flex: 1 }} />

                            {/* Action Buttons */}
                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                              {/* View Job Button */}
                              <Button
                                variant="outlined"
                                size="small"
                                startIcon={<WorkIcon />}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (application.job?.id) {
                                    window.open(`/jobs/edit/${application.job.id}`, '_blank');
                                  }
                                }}
                                sx={{
                                  textTransform: 'none',
                                  fontSize: '0.75rem',
                                  fontWeight: 500,
                                  px: 2,
                                  py: 0.5,
                                  borderColor: '#9e9e9e',
                                  color: '#424242',
                                  '&:hover': {
                                    borderColor: '#757575',
                                    backgroundColor: 'rgba(0, 0, 0, 0.04)'
                                  }
                                }}
                              >
                                View Job
                              </Button>
                              
                              {/* Change Status Button */}
                              <Button
                                variant="contained"
                                size="small"
                                startIcon={<ChangeStageIcon />}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedApplicant(applicant);
                                  setSelectedApplication(application);
                                  setChangeStageDialogOpen(true);
                                }}
                                sx={{
                                  textTransform: 'none',
                                  fontSize: '0.75rem',
                                  fontWeight: 500,
                                  px: 2,
                                  py: 0.5,
                                  backgroundColor: '#1976d2',
                                  '&:hover': {
                                    backgroundColor: '#1565c0'
                                  }
                                }}
                              >
                                Change Status
                              </Button>
                              
                              {/* View Workflow Button */}
                              <Button
                                variant="outlined"
                                size="small"
                                startIcon={<WorkflowIcon />}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleViewWorkflow(applicant.id, application.id);
                                }}
                                sx={{
                                  textTransform: 'none',
                                  fontSize: '0.75rem',
                                  fontWeight: 500,
                                  px: 2,
                                  py: 0.5,
                                  borderColor: '#4caf50',
                                  color: '#4caf50',
                                  '&:hover': {
                                    borderColor: '#388e3c',
                                    backgroundColor: 'rgba(76, 175, 80, 0.04)'
                                  }
                                }}
                              >
                                View Workflow
                              </Button>
                            </Box>
                          </Box>
                        ))}
                      </Box>
                    ) : (
                      <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                        No job applications found
                      </Typography>
                    )}
                  </Box>
                </Collapse>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

      {/* Workflow View Dialog */}
      <WorkflowViewDialog
        open={workflowDialogOpen}
        onClose={() => {
          setWorkflowDialogOpen(false);
          setSelectedApplicant(null);
        }}
        applicant={selectedApplicant}
        workflowStages={workflowStages}
        token={token}
      />

      {/* Change Stage Dialog */}
      <ChangeStageDialog
        open={changeStageDialogOpen}
        onClose={() => {
          setChangeStageDialogOpen(false);
          setSelectedApplicant(null);
          setSelectedApplication(null);
        }}
        applicant={selectedApplicant}
        application={selectedApplication}
        workflowStages={workflowStages}
        onStageChange={handleStageChange}
      />

      {/* Tag Jobs Dialog */}
      <TagJobsDialog
        open={tagJobsDialogOpen}
        onClose={() => {
          setTagJobsDialogOpen(false);
          setSelectedApplicantForTagging(null);
        }}
        applicantName={selectedApplicantForTagging?.name || ''}
        applicantId={selectedApplicantForTagging?.id || ''}
        applicantJobs={selectedApplicantForTagging?.jobs || []}
        onSaveTags={handleSaveJobTags}
        token={token}
      />

      <ConfirmationDialog />
    </Container>
  );
}

export default ApplicantManagement;
