import { useState, useEffect } from 'react';
import { useAuth } from '../context/authContext';
import { usePermissions } from '../hooks/usePermissions';
import useConfirmationDialog from '../hooks/useConfirmationDialog';
import { handleDeleteError } from '../utils/deleteErrorHandler';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import jobStatusService from '../services/jobStatusService';
import jobTypeService from '../services/jobTypeService';
import jobService from '../services/jobService';
import locationService from '../services/locationService';
import workflowService from '../services/workflowService';
import applicantService from '../services/applicantService';
import clientService from '../services/clientService';
import userService from '../services/userService';
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Paper,
  InputAdornment,
  CircularProgress,
  Container,
  Snackbar,
  Alert
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon
} from '@mui/icons-material';
import JobCard from '../components/JobCard';
import WorkflowViewDialog from '../components/WorkflowViewDialog-new';
import ChangeStageDialog from '../components/ChangeStageDialog-new';
import TagApplicantsDialog from '../components/TagApplicantsDialog';

function JobManagement() {
  const { hasRole, token } = useAuth();
  const { hasPermission, PERMISSIONS } = usePermissions();
  const { showDeleteConfirmation, ConfirmationDialog } = useConfirmationDialog();
  const navigate = useNavigate();
  const [allJobs, setAllJobs] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [stats, setStats] = useState({
    openJobs: 0,
    inProgressJobs: 0,
    totalJobs: 0,
    completedJobs: 0,
    avgJobPostingsPerWeek: 0
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [jobTypeFilter, setJobTypeFilter] = useState('All Job Types');
  const [clientFilter, setClientFilter] = useState('All Clients');
  const [recruiterFilter, setRecruiterFilter] = useState('All Recruiters');
  const [statuses, setStatuses] = useState({});
  const [locations, setLocations] = useState({});
  const [statusOptions, setStatusOptions] = useState([]);
  const [jobTypeOptions, setJobTypeOptions] = useState([]);
  const [clientOptions, setClientOptions] = useState([]);
  const [recruiterOptions, setRecruiterOptions] = useState([]);
  
  // Workflow-related state
  const [workflowStages, setWorkflowStages] = useState([]);
  const [workflowDialogOpen, setWorkflowDialogOpen] = useState(false);
  const [changeStageDialogOpen, setChangeStageDialogOpen] = useState(false);
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [selectedApplication, setSelectedApplication] = useState(null);

  // Tag Applicants Dialog state
  const [tagApplicantsDialogOpen, setTagApplicantsDialogOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);

  // Snackbar state
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });


  useEffect(() => {
    fetchJobStats();
    fetchStatusesAndLocations();
    fetchClientsAndRecruiters();
    fetchJobs();
    fetchWorkflowStages();
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  // Real-time filtering effect
  useEffect(() => {
    applyFilters();
  }, [searchTerm, statusFilter, jobTypeFilter, clientFilter, recruiterFilter, allJobs]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchJobStats = async () => {
    try {
      console.log('Fetching job stats...');
      const res = await axios.get(`${process.env.REACT_APP_API_URL || 'http://localhost:5000/api/'}dashboard/job-stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('Job stats response:', res.data);
      if (res.data.success) {
        console.log('Setting stats:', res.data.data);
        setStats(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching job stats:', err);
    } finally {
      setStatsLoading(false);
    }
  };

  const fetchStatusesAndLocations = async () => {
    try {
      const [statusRes, jobTypeRes, locationRes] = await Promise.all([
        jobStatusService.getJobStatuses(token),
        jobTypeService.getJobTypes(token),
        locationService.getAllLocations()
      ]);

      if (jobTypeRes && jobTypeRes.success && Array.isArray(jobTypeRes.data)) {
        setJobTypeOptions(['All Job Types', ...jobTypeRes.data.map(type => type.name)]);
      } else {
        console.warn('Job types response is invalid or empty:', jobTypeRes);
        setJobTypeOptions(['All Job Types']);
      }
      
      if (statusRes && statusRes.success && Array.isArray(statusRes.data)) {
        const statusMap = {};
        statusRes.data.forEach(status => {
          statusMap[status.id] = status.name;
        });
        setStatuses(statusMap);
        setStatusOptions(['All Statuses', ...statusRes.data.map(status => status.name)]);
      } else {
        console.warn('Status response is invalid or empty:', statusRes);
        setStatusOptions(['All Statuses']);
      }

      if (locationRes && locationRes.success && Array.isArray(locationRes.data)) {
        const locationMap = {};
        locationRes.data.forEach(location => {
          locationMap[location.id] = `${location.country}, ${location.state || ''}, ${location.location}`;
        });
        setLocations(locationMap);
      } else {
        console.warn('Location response is invalid or empty:', locationRes);
      }
    } catch (err) {
      console.error('Error fetching statuses/locations:', err);
    }
  };

  const fetchClientsAndRecruiters = async () => {
    try {
      console.log('Fetching clients and recruiters...');
      
      // Check if user has client permissions before fetching clients
      const canAccessClients = hasPermission(PERMISSIONS.CLIENT_READ) || hasPermission(PERMISSIONS.CLIENT_WRITE);
      
      const promises = [];
      
      // Only fetch clients if user has permission
      if (canAccessClients) {
        promises.push(clientService.getClients(token));
      } else {
        promises.push(Promise.resolve([])); // Return empty array if no permission
      }
      
      // Always fetch recruiters (users with recruiter access should see other recruiters)
      promises.push(userService.getRecruiters(token));
      
      const [clientsRes, recruitersRes] = await Promise.all(promises);

      console.log('Clients response:', clientsRes);
      console.log('Recruiters response:', recruitersRes);

      // Handle clients - only if user has permission
      if (canAccessClients && Array.isArray(clientsRes) && clientsRes.length > 0) {
        const clientNames = clientsRes.map(client => client.name).filter(Boolean);
        setClientOptions(['All Clients', ...clientNames]);
        console.log('Client options set:', ['All Clients', ...clientNames]);
      } else {
        setClientOptions(['All Clients']);
        console.log('No client access or no clients found, setting default options');
      }

      // Handle recruiters - the service returns an array directly
      if (Array.isArray(recruitersRes) && recruitersRes.length > 0) {
        const recruiterNames = recruitersRes.map(recruiter => recruiter.name).filter(Boolean);
        setRecruiterOptions(['All Recruiters', ...recruiterNames]);
        console.log('Recruiter options set:', ['All Recruiters', ...recruiterNames]);
      } else {
        setRecruiterOptions(['All Recruiters']);
        console.log('No recruiters found, setting default options');
      }
    } catch (err) {
      console.error('Error fetching clients/recruiters:', err);
      // Set default options on error
      setClientOptions(['All Clients']);
      setRecruiterOptions(['All Recruiters']);
    }
  };

  const fetchJobs = async () => {
    try {
      console.log('🔍 Fetching jobs with workflow information...');
      const res = await jobService.getJobsWithWorkflow(token);
      
      console.log('✅ Jobs with workflow response:', res);
      
      const sanitizedJobs = res.data.map(job => ({
        ...job,
        jobType: job.jobType && typeof job.jobType === 'object' 
          ? { ...job.jobType } 
          : job.jobType
      }));
      
      console.log(`✅ Processed ${sanitizedJobs.length} jobs with workflow data`);
      
      setAllJobs(sanitizedJobs);
      setJobs(sanitizedJobs);
    } catch (err) {
      console.error('❌ Error fetching jobs with workflow:', err);
      // Fallback to regular jobs if workflow fails
      try {
        console.log('🔄 Falling back to regular jobs fetch...');
        const res = await jobService.getJobs(token);
        const sanitizedJobs = res.data.map(job => ({
          ...job,
          jobType: job.jobType && typeof job.jobType === 'object' 
            ? { ...job.jobType } 
            : job.jobType
        }));
        setAllJobs(sanitizedJobs);
        setJobs(sanitizedJobs);
      } catch (fallbackErr) {
        console.error('❌ Error fetching regular jobs:', fallbackErr);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (jobId) => {
    const job = allJobs.find(j => j.id === jobId);
    const confirmed = await showDeleteConfirmation(
      'Delete Job',
      `Are you sure you want to delete "${job?.title}"? This action cannot be undone.`
    );
    
    if (confirmed) {
      try {
        const res = await axios.delete(`${process.env.REACT_APP_API_URL || 'http://localhost:5000/api/'}jobs/${jobId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (res.data.success) {
          setJobs(jobs.filter(job => job.id !== jobId));
          setAllJobs(allJobs.filter(job => job.id !== jobId));
          fetchJobStats();
          setSnackbar({ open: true, message: 'Job deleted successfully', severity: 'success' });
        }
      } catch (error) {
        handleDeleteError(error, 'job');
      }
    }
  };

  const applyFilters = () => {
    let filteredJobs = allJobs;

    // Apply search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filteredJobs = filteredJobs.filter(job => 
        job.title.toLowerCase().includes(searchLower) ||
        (job.jobId && job.jobId.toLowerCase().includes(searchLower)) ||
        (locations[job.location] && locations[job.location].toLowerCase().includes(searchLower))
      );
    }

    // Apply status filter
    if (statusFilter && statusFilter !== 'All Statuses') {
      filteredJobs = filteredJobs.filter(job => {
        const jobStatus = typeof job.status === 'object' 
          ? job.status.name 
          : statuses[job.status] || job.status;
        return jobStatus === statusFilter;
      });
    }

    // Apply job type filter
    if (jobTypeFilter && jobTypeFilter !== 'All Job Types') {
      filteredJobs = filteredJobs.filter(job => {
        const jobType = typeof job.jobType === 'object'
          ? job.jobType.name
          : job.jobType;
        return jobType === jobTypeFilter;
      });
    }

    // Apply client filter
    if (clientFilter && clientFilter !== 'All Clients') {
      filteredJobs = filteredJobs.filter(job => {
        const clientName = typeof job.client === 'object'
          ? job.client.name
          : job.client;
        return clientName === clientFilter;
      });
    }

    // Apply recruiter filter
    if (recruiterFilter && recruiterFilter !== 'All Recruiters') {
      filteredJobs = filteredJobs.filter(job => {
        const recruiterName = typeof job.hiringManager === 'object'
          ? job.hiringManager.name
          : job.hiringManager;
        return recruiterName === recruiterFilter;
      });
    }

    setJobs(filteredJobs);
  };

  const fetchWorkflowStages = async () => {
    try {
      const stagesRes = await workflowService.getStages(token);
      if (stagesRes?.data) {
        setWorkflowStages(stagesRes.data);
      }
    } catch (err) {
      console.error('Error fetching workflow stages:', err);
    }
  };

  const handleViewWorkflow = (applicant) => {
    // Create a mock applicant object that matches the expected structure
    const mockApplicant = {
      _id: applicant.applicantId || applicant.id,
      name: applicant.name,
      email: applicant.email || 'N/A',
      phone: applicant.phone || 'N/A',
      application: {
        _id: applicant.applicationId,
        job: { title: applicant.jobTitle || 'Unknown Job' },
        currentStage: applicant.currentStage,
        applicationDate: applicant.applicationDate
      }
    };
    
    setSelectedApplicant(mockApplicant);
    setWorkflowDialogOpen(true);
  };

  const handleChangeStage = (applicant) => {
    // Create a mock applicant and application object
    const mockApplicant = {
      id: applicant.applicantId || applicant.id,
      _id: applicant.applicantId || applicant.id, // Keep _id for backward compatibility
      name: applicant.name,
      email: applicant.email || 'N/A',
      phone: applicant.phone || 'N/A'
    };
    
    const mockApplication = {
      id: applicant.applicationId,
      _id: applicant.applicationId, // Keep _id for backward compatibility
      job: { title: applicant.jobTitle || 'Automation Tester' },
      currentStage: applicant.currentStage,
      applicationDate: applicant.applicationDate
    };
    
    setSelectedApplicant(mockApplicant);
    setSelectedApplication(mockApplication);
    setChangeStageDialogOpen(true);
  };

  const handleStageChange = async (applicantId, stageId, notes, applicationId) => {
    try {
      console.log('🔄 Updating workflow stage:', { applicantId, applicationId, stageId, notes });
      
      const response = await applicantService.updateApplicantWorkflowStage(
        applicantId, 
        applicationId, 
        stageId, 
        notes, 
        token
      );
      
      console.log('✅ Stage update response:', response);
      
      // Show success message
      setSnackbar({
        open: true,
        message: 'Workflow stage updated successfully!',
        severity: 'success'
      });
      
      // Refresh the jobs data to show updated stages
      fetchJobs();
    } catch (err) {
      console.error('❌ Error updating workflow stage:', err);
      
      // Show error message
      setSnackbar({
        open: true,
        message: `Error updating workflow stage: ${err.message}`,
        severity: 'error'
      });
    }
  };

  const handleTagApplicants = (jobId) => {
    const job = allJobs.find(j => j.id === jobId);
    if (job) {
      setSelectedJob(job);
      setTagApplicantsDialogOpen(true);
    }
  };

  const handleSaveTags = async (jobId, selectedApplicantIds) => {
    try {
      console.log('Saving tags for job:', jobId, 'applicants:', selectedApplicantIds);
      
      // Create applications for each selected applicant
      const promises = selectedApplicantIds.map(applicantId => 
        axios.post(`${process.env.REACT_APP_API_URL || 'http://localhost:5000/api/'}applicant-applications`, {
          applicantId: applicantId,
          jobId: jobId
        }, {
          headers: { Authorization: `Bearer ${token}` }
        })
      );
      
      const results = await Promise.allSettled(promises);
      
      // Count successful and failed operations
      const successful = results.filter(result => result.status === 'fulfilled').length;
      const failed = results.filter(result => result.status === 'rejected').length;
      
      if (successful > 0) {
        setSnackbar({
          open: true,
          message: `Successfully tagged ${successful} applicant${successful > 1 ? 's' : ''} to this job!${failed > 0 ? ` ${failed} applicant${failed > 1 ? 's' : ''} were already tagged or failed to tag.` : ''}`,
          severity: 'success'
        });
      } else {
        setSnackbar({
          open: true,
          message: 'No new applicants were tagged. They may already be tagged to this job.',
          severity: 'info'
        });
      }
      
      // Refresh jobs data to update tagged counts
      fetchJobs();
    } catch (err) {
      console.error('Error saving tags:', err);
      setSnackbar({
        open: true,
        message: 'Error saving tags. Please try again.',
        severity: 'error'
      });
    }
  };

  const handleReset = () => {
    setSearchTerm('');
    setStatusFilter('All Statuses');
    setJobTypeFilter('All Job Types');
    setClientFilter('All Clients');
    setRecruiterFilter('All Recruiters');
    setJobs(allJobs);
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


  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Box>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold', mb: 1 }}>
            Job Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your job postings and track applications
          </Typography>
        </Box>
        {hasPermission(PERMISSIONS.JOB_WRITE) && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/jobs/create')}
            sx={{ 
              bgcolor: '#2563eb',
              '&:hover': { bgcolor: '#1d4ed8' },
              textTransform: 'none',
              fontWeight: 600
            }}
          >
            Create New Job
          </Button>
        )}
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
          <StatCard
            title="Open Jobs"
            value={stats.openJobs}
            color="#2563eb"
            isLoading={statsLoading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
          <StatCard
            title="Jobs In Progress"
            value={stats.inProgressJobs}
            color="#f59e0b"
            isLoading={statsLoading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
          <StatCard
            title="Completed Jobs"
            value={stats.completedJobs}
            color="#7c3aed"
            isLoading={statsLoading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
          <StatCard
            title="Total Jobs"
            value={stats.totalJobs}
            color="#16a34a"
            isLoading={statsLoading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 2.4 }}>
          <StatCard
            title="Avg Job Postings per Week"
            value={stats.avgJobPostingsPerWeek}
            color="#dc2626"
            isLoading={statsLoading}
          />
        </Grid>
      </Grid>

      {/* Search and Filters */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, alignItems: 'center' }}>
        <TextField
          placeholder="Search jobs by ID, title, or location..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ flex: 1 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
        />
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>Status</InputLabel>
          <Select
            value={statusFilter}
            label="Status"
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {statusOptions.map(status => (
              <MenuItem key={status} value={status}>{status}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>Job Type</InputLabel>
          <Select
            value={jobTypeFilter}
            label="Job Type"
            onChange={(e) => setJobTypeFilter(e.target.value)}
          >
            {jobTypeOptions.map(type => (
              <MenuItem key={type} value={type}>{type}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>Client</InputLabel>
          <Select
            value={clientFilter}
            label="Client"
            onChange={(e) => setClientFilter(e.target.value)}
          >
            {clientOptions.map(client => (
              <MenuItem key={client} value={client}>{client}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 150 }}>
          <InputLabel>Recruiter</InputLabel>
          <Select
            value={recruiterFilter}
            label="Recruiter"
            onChange={(e) => setRecruiterFilter(e.target.value)}
          >
            {recruiterOptions.map(recruiter => (
              <MenuItem key={recruiter} value={recruiter}>{recruiter}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button 
          variant="outlined" 
          onClick={handleReset}
          sx={{ textTransform: 'none' }}
        >
          Reset
        </Button>
      </Box>

      {/* Jobs Section Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
          Jobs ({jobs.length})
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {jobs.length === 1 ? '1 job posting' : `${jobs.length} job postings`} found
        </Typography>
      </Box>

      {/* Jobs Cards */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : jobs.length === 0 ? (
        <Paper sx={{ textAlign: 'center', py: 8, borderRadius: 3 }}>
          <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
            No jobs found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {allJobs.length === 0 
              ? 'Create a new job posting to get started'
              : 'Try adjusting your search criteria'
            }
          </Typography>
          {allJobs.length > 0 && (
            <Button variant="outlined" onClick={handleReset}>
              Clear Filters
            </Button>
          )}
        </Paper>
      ) : (
        <Box>
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={{
                ...job,
                // Use actual applicant count as tagged count
                taggedApplicantsCount: job.applicantCount || 0
              }}
              statuses={statuses}
              locations={locations}
              onDelete={handleDelete}
              onViewWorkflow={handleViewWorkflow}
              onChangeStage={handleChangeStage}
              onTagApplicants={handleTagApplicants}
            />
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

      {/* Tag Applicants Dialog */}
      <TagApplicantsDialog
        open={tagApplicantsDialogOpen}
        onClose={() => {
          setTagApplicantsDialogOpen(false);
          setSelectedJob(null);
        }}
        jobTitle={selectedJob?.title || ''}
        jobId={selectedJob?.id || ''}
        jobApplicants={selectedJob?.applicants || []}
        onSaveTags={handleSaveTags}
        token={token}
      />

      {/* Success/Error Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      <ConfirmationDialog />
    </Container>
  );
}

export default JobManagement;
