import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Paper,
  Chip,
  CircularProgress,
  Alert,
  Avatar,
  Divider,
  Grid
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  RadioButtonUnchecked as RadioButtonUncheckedIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon,
  Work as WorkIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import { formatDateUSA } from '../utils/dateUtils';
import applicantService from '../services/applicantService';

const WorkflowViewDialog = ({ 
  open, 
  onClose, 
  applicant, 
  workflowStages = [],
  token 
}) => {
  const [workflowData, setWorkflowData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (open && applicant?.id) {
      fetchWorkflowData();
    }
  }, [open, applicant?.id, token]);

  const fetchWorkflowData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Check if this is a mock applicant from Job Management (has application data already)
      if (applicant.application && !applicant.application.id) {
        // This is a mock applicant from Job Management, use the data directly
        console.log('Using mock applicant data from Job Management:', applicant);
        setWorkflowData({
          applicant: {
            id: applicant.id,
            _id: applicant.id,
            name: applicant.name,
            email: applicant.email,
            phone: applicant.phone
          },
          applications: [applicant.application]
        });
      } else {
        // This is a real applicant from Applicant Management, fetch workflow data
        console.log('Fetching workflow data for real applicant:', applicant.id);
        const response = await applicantService.getApplicantWorkflow(applicant.id, token);
        console.log('Workflow data received:', response.data);
        setWorkflowData(response.data);
      }
    } catch (err) {
      console.error('Error fetching workflow data:', err);
      setError(err.message || 'Failed to load workflow data');
    } finally {
      setLoading(false);
    }
  };

  const getStageStatus = (stage, currentApplication) => {
    if (!currentApplication) return 'pending';
    
    const currentStage = currentApplication.currentStage;
    
    // If no current stage is set, all stages are pending
    if (!currentStage) {
      return 'pending';
    }
    
    // Get stage orders for comparison
    const currentStageOrder = currentStage.order || 0;
    const stageOrder = stage.order || 0;
    
    // Check if this is the current stage
    if (currentStage.id === stage.id) {
      return 'in-progress';
    }
    
    // If stage order is less than current stage order, it's completed
    if (stageOrder < currentStageOrder) {
      return 'completed';
    }
    
    // Otherwise it's pending (future stage)
    return 'pending';
  };

  const getStageIcon = (status, stage) => {
    const isCurrentStage = status === 'in-progress';
    const isCompleted = status === 'completed';
    
    return (
      <Box
        sx={{
          width: 40,
          height: 40,
          borderRadius: '50%',
          backgroundColor: isCompleted ? '#4caf50' : isCurrentStage ? '#2196f3' : '#f5f5f5',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: isCompleted || isCurrentStage ? 'white' : '#666',
          border: isCompleted || isCurrentStage ? 'none' : '2px solid #e0e0e0',
          fontWeight: 'bold',
          fontSize: '1rem'
        }}
      >
        {isCompleted ? (
          <CheckCircleIcon sx={{ fontSize: 20 }} />
        ) : (
          <Typography variant="body2" sx={{ fontWeight: 'bold', fontSize: '0.875rem' }}>
            {stage.order || (workflowStages.findIndex(s => s.id === stage.id) + 1)}
          </Typography>
        )}
      </Box>
    );
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'completed': return 'Complete';
      case 'in-progress': return 'In Progress';
      default: return 'Pending';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'success';
      case 'in-progress': return 'primary';
      default: return 'default';
    }
  };

  const calculateStageCounts = (stages, currentApplication) => {
    let completed = 0;
    let inProgress = 0;
    let pending = 0;
    let closed = 0;

    // Separate terminal stages from regular workflow stages
    const regularStages = stages.filter(stage => !stage.isTerminal);
    const terminalStages = stages.filter(stage => stage.isTerminal);

    regularStages.forEach(stage => {
      const status = getStageStatus(stage, currentApplication);
      switch (status) {
        case 'completed':
          completed++;
          break;
        case 'in-progress':
          inProgress++;
          break;
        case 'pending':
          pending++;
          break;
        default:
          break;
      }
    });

    // Check if current stage is a terminal stage
    if (currentApplication?.currentStage?.isTerminal) {
      closed = 1;
    }

    return { completed, inProgress, pending, closed };
  };

  if (!applicant) return null;

  // Find the specific application for this job
  let currentApplication = null;
  
  if (workflowData?.applications && workflowData.applications.length > 0) {
    // If we have the application ID from the applicant context, find the specific application
    if (applicant.application?.id) {
      currentApplication = workflowData.applications.find(app => app.id === applicant.application.id);
    }
    // If not found or no specific application ID, use the first one as fallback
    if (!currentApplication) {
      currentApplication = workflowData.applications[0];
    }
  } else {
    // Fallback to the application passed in the applicant object
    currentApplication = applicant.application;
  }

  const stageCounts = workflowStages.length > 0 ? calculateStageCounts(workflowStages, currentApplication) : { completed: 0, inProgress: 0, pending: 0, closed: 0 };

  return (
    <Dialog 
      open={open} 
      onClose={onClose}
      maxWidth="md"
      fullWidth
      disableEnforceFocus
      PaperProps={{
        sx: { 
          minHeight: '600px',
          borderRadius: 2
        }
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
              Application Workflow
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {applicant.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {currentApplication?.job?.title || 'Job Title Not Available'} • React/TypeScript
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary">
            Step {currentApplication?.currentStage?.order || 3} of {workflowStages.length}
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ px: 3, py: 2 }}>
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {!loading && (
          <Box>
            {/* Workflow Steps */}
            <Box sx={{ mb: 4 }}>
              {workflowStages
                .sort((a, b) => (a.order || 0) - (b.order || 0))
                .map((stage, index) => {
                  const status = getStageStatus(stage, currentApplication);
                  const stageNumber = stage.order || (index + 1);

                  return (
                    <Box key={stage.id} sx={{ mb: 3 }}>
                      {/* Stage Item */}
                      <Box sx={{ 
                        display: 'flex', 
                        alignItems: 'flex-start', 
                        gap: 3,
                        p: 2,
                        borderRadius: 2,
                        backgroundColor: '#fafafa',
                        border: '1px solid #e0e0e0'
                      }}>
                        {/* Number Circle */}
                        <Box sx={{ display: 'flex', alignItems: 'center', minWidth: '40px' }}>
                          {getStageIcon(status, stage)}
                        </Box>

                        {/* Content */}
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                            <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.1rem' }}>
                              {stage.name}
                            </Typography>
                            <Chip 
                              label={getStatusLabel(status)} 
                              size="small" 
                              color={getStatusColor(status)}
                              sx={{ 
                                height: 24,
                                fontSize: '0.75rem',
                                fontWeight: 500,
                                textTransform: 'capitalize'
                              }}
                            />
                          </Box>
                          <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.5 }}>
                            {stage.description || 'Candidate status after being tagged for the application process'}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  );
                })}
            </Box>

            {/* Summary Statistics */}
            <Paper sx={{ p: 3, backgroundColor: '#f8f9fa', border: '1px solid #e9ecef' }}>
              <Grid container spacing={3} sx={{ textAlign: 'center' }}>
                <Grid item xs={3}>
                  <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#28a745', mb: 0.5 }}>
                    {stageCounts.completed}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Completed
                  </Typography>
                </Grid>
                <Grid item xs={3}>
                  <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#007bff', mb: 0.5 }}>
                    {stageCounts.inProgress}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    In Progress
                  </Typography>
                </Grid>
                <Grid item xs={3}>
                  <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#6c757d', mb: 0.5 }}>
                    {stageCounts.pending}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Pending
                  </Typography>
                </Grid>
                <Grid item xs={3}>
                  <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#dc3545', mb: 0.5 }}>
                    {stageCounts.closed}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Closed
                  </Typography>
                </Grid>
              </Grid>
            </Paper>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} variant="outlined">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default WorkflowViewDialog;
