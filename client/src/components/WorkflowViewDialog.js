import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Paper,
  Chip,
  Divider,
  CircularProgress,
  Alert,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Avatar
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  RadioButtonUnchecked as RadioButtonUncheckedIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon,
  Note as NoteIcon,
  Work as WorkIcon,
  ArrowDownward as ArrowDownwardIcon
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
      const response = await applicantService.getApplicantWorkflow(applicant.id, token);
      console.log('Full workflow data received:', response.data);
      console.log('Current stage from workflow data:', response.data?.currentStage);
      console.log('Applications from workflow data:', response.data?.applications);
      console.log('Applicant data passed to dialog:', applicant);
      console.log('Applicant current stage from passed data:', applicant?.application?.currentStage);
      setWorkflowData(response.data);
    } catch (err) {
      console.error('Error fetching workflow data:', err);
      setError(err.message || 'Failed to load workflow data');
    } finally {
      setLoading(false);
    }
  };

  const getStageStatus = (stage, currentStage, stageHistory) => {
    console.log('Checking stage status for:', stage.name, {
      stage: stage,
      currentStage: currentStage,
      stageHistory: stageHistory
    });
    
    if (!currentStage) {
      console.log('No current stage, returning pending');
      return 'pending';
    }
    
    // Check if this stage has been completed (exists in history)
    if (stageHistory && Array.isArray(stageHistory)) {
      const historyEntry = stageHistory.find(h => h.stage?.id === stage.id);
      if (historyEntry) {
        console.log('Stage found in history, returning completed');
        return 'completed';
      }
    }
    
    // Check if this is the current stage - try multiple comparison methods
    const isCurrentStage = currentStage.id === stage.id || 
                          currentStage.name === stage.name ||
                          (currentStage.stage && currentStage.stage.id === stage.id);
    
    if (isCurrentStage) {
      console.log('This is the current stage, returning active');
      return 'active';
    }
    
    // Check stage order to determine if it's pending or skipped
    const currentOrder = currentStage.order || 0;
    const stageOrder = stage.order || 0;
    
    const result = stageOrder < currentOrder ? 'skipped' : 'pending';
    console.log('Stage order comparison:', { currentOrder, stageOrder, result });
    return result;
  };

  const getStageIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircleIcon color="success" />;
      case 'active':
        return <RadioButtonUncheckedIcon color="primary" />;
      case 'skipped':
        return <RadioButtonUncheckedIcon color="disabled" />;
      default:
        return <RadioButtonUncheckedIcon color="disabled" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'success';
      case 'active': return 'primary';
      case 'skipped': return 'default';
      default: return 'default';
    }
  };

  if (!applicant) return null;

  return (
    <Dialog 
      open={open} 
      onClose={onClose}
      maxWidth="md"
      fullWidth
      disableEnforceFocus
      PaperProps={{
        sx: { minHeight: '500px' }
      }}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ bgcolor: 'primary.main' }}>
            <PersonIcon />
          </Avatar>
          <Box>
            <Typography variant="h6">
              Workflow for {applicant.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Track application progress through workflow stages
            </Typography>
          </Box>
        </Box>
      </DialogTitle>

      <DialogContent>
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

        {workflowData && !loading && (
          <Box>
            {/* Application Info */}
            <Paper sx={{ p: 2, mb: 3, bgcolor: 'grey.50' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <WorkIcon fontSize="small" />
                <Typography variant="subtitle2">Application Details</Typography>
              </Box>
              <Typography variant="body2">
                <strong>Job:</strong> {
                  (() => {
                    // Find the current application from the applications array
                    let currentApplication = null;
                    
                    if (workflowData.applications && workflowData.applications.length > 0) {
                      // If we have the application ID from the applicant context, find the specific application
                      if (applicant.application?.id) {
                        currentApplication = workflowData.applications.find(app => app.id === applicant.application.id);
                      }
                      // Otherwise, use the first application as fallback
                      if (!currentApplication) {
                        currentApplication = workflowData.applications[0];
                      }
                    }
                    
                    // Try multiple sources for the job title
                    return currentApplication?.job?.title || 
                           currentApplication?.job?.name ||
                           workflowData.application?.job?.title || 
                           applicant.application?.job?.title || 
                           applicant.application?.job?.name ||
                           'N/A';
                  })()
                }
              </Typography>
              <Typography variant="body2">
                <strong>Applied:</strong> {
                  (() => {
                    // Find the current application from the applications array
                    let currentApplication = null;
                    
                    if (workflowData.applications && workflowData.applications.length > 0) {
                      // If we have the application ID from the applicant context, find the specific application
                      if (applicant.application?.id) {
                        currentApplication = workflowData.applications.find(app => app.id === applicant.application.id);
                      }
                      // Otherwise, use the first application as fallback
                      if (!currentApplication) {
                        currentApplication = workflowData.applications[0];
                      }
                    }
                    
                    // Try multiple sources for the application date
                    const possibleDates = [
                      currentApplication?.createdAt,
                      currentApplication?.appliedDate,
                      workflowData.application?.createdAt,
                      applicant.application?.createdAt,
                      workflowData.createdAt,
                      applicant.createdAt
                    ];
                    
                    for (const date of possibleDates) {
                      if (date) {
                        const formatted = formatDateUSA(date);
                        if (formatted !== 'Not Set' && formatted !== 'Invalid Date') {
                          return formatted;
                        }
                      }
                    }
                    
                    return 'Not Available';
                  })()
                }
              </Typography>
              <Typography variant="body2" component="div">
                <strong>Status:</strong> 
                <Chip 
                  label={workflowData.application?.status || 'active'} 
                  size="small" 
                  sx={{ ml: 1 }}
                />
              </Typography>
            </Paper>

            {/* Current Stage */}
            {(workflowData.currentStage || applicant.application?.currentStage) && (
              <Paper sx={{ p: 2, mb: 3, border: 2, borderColor: 'primary.main' }}>
                <Typography variant="subtitle2" color="primary" gutterBottom>
                  Current Stage
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <CheckCircleIcon color="primary" />
                  <Box>
                    <Typography variant="body1" fontWeight={500}>
                      {(workflowData.currentStage || applicant.application?.currentStage)?.name}
                    </Typography>
                    {(workflowData.currentStage || applicant.application?.currentStage)?.description && (
                      <Typography variant="body2" color="text.secondary">
                        {(workflowData.currentStage || applicant.application?.currentStage)?.description}
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Paper>
            )}

            {/* Workflow Progress */}
            <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
              Workflow Progress
            </Typography>
            
            <Box sx={{ mt: 2 }}>
              {workflowStages
                .sort((a, b) => (a.order || 0) - (b.order || 0))
                .map((stage, index) => {
                  // Find the current application and extract stage history
                  let currentApplication = null;
                  let stageHistory = [];
                  
                  if (workflowData.applications && workflowData.applications.length > 0) {
                    if (applicant.application?.id) {
                      currentApplication = workflowData.applications.find(app => app.id === applicant.application.id);
                    }
                    if (!currentApplication) {
                      currentApplication = workflowData.applications[0];
                    }
                    stageHistory = currentApplication?.stageHistory || [];
                  }
                  
                  // Use current stage from the application or fallback to applicant data
                  const currentStage = currentApplication?.currentStage || 
                                     workflowData.currentStage || 
                                     applicant.application?.currentStage;
                  
                  const status = getStageStatus(
                    stage, 
                    currentStage, 
                    stageHistory
                  );
                  const historyEntry = stageHistory.find(
                    h => h.stage?.id === stage.id
                  );
                  const isLast = index === workflowStages.length - 1;

                  // Get stage color
                  const stageColor = stage.color || '#007bff';
                  
                  // Determine icon color based on status
                  let iconColor = '#e0e0e0'; // default gray
                  if (status === 'completed') {
                    iconColor = '#4caf50'; // green
                  } else if (status === 'active') {
                    iconColor = stageColor; // stage color
                  }

                  return (
                    <Box key={stage.id}>
                      {/* Stage Item */}
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2 }}>
                        {/* Icon */}
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '40px' }}>
                          <Box
                            sx={{
                              width: 32,
                              height: 32,
                              borderRadius: '50%',
                              backgroundColor: iconColor,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'white',
                              fontSize: '16px',
                              fontWeight: 'bold',
                              border: status === 'active' ? `3px solid ${stageColor}40` : 'none',
                              boxShadow: status === 'active' ? `0 0 0 4px ${stageColor}20` : 'none'
                            }}
                          >
                            {status === 'completed' ? (
                              <CheckCircleIcon sx={{ fontSize: 20 }} />
                            ) : (
                              index + 1
                            )}
                          </Box>
                          
                          {/* Arrow between stages */}
                          {!isLast && (
                            <ArrowDownwardIcon 
                              sx={{ 
                                color: '#e0e0e0', 
                                fontSize: 20, 
                                mt: 1, 
                                mb: 1 
                              }} 
                            />
                          )}
                        </Box>

                        {/* Content */}
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                            <Typography variant="body1" fontWeight={500}>
                              {stage.name}
                            </Typography>
                            <Chip 
                              label={status} 
                              size="small" 
                              color={getStatusColor(status)}
                              variant="outlined"
                            />
                          </Box>
                          
                          {stage.description && (
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                              {stage.description}
                            </Typography>
                          )}

                          {/* History Entry */}
                          {historyEntry && (
                            <Paper sx={{ p: 2, bgcolor: 'grey.50', mt: 1 }}>
                              <Typography variant="body2" gutterBottom>
                                <strong>Completed:</strong> {formatDateUSA(historyEntry.timestamp)}
                              </Typography>
                              {historyEntry.notes && (
                                <Typography variant="body2">
                                  <strong>Notes:</strong> {historyEntry.notes}
                                </Typography>
                              )}
                              {historyEntry.updatedBy && (
                                <Typography variant="body2">
                                  <strong>Updated by:</strong> {historyEntry.updatedBy.name || historyEntry.updatedBy.email}
                                </Typography>
                              )}
                            </Paper>
                          )}
                        </Box>
                      </Box>
                    </Box>
                  );
                })}
            </Box>

            {/* Notes History */}
            {workflowData.notes && workflowData.notes.length > 0 && (
              <Box sx={{ mt: 4 }}>
                <Typography variant="h6" gutterBottom>
                  Notes History
                </Typography>
                <List>
                  {workflowData.notes.map((note, index) => (
                    <ListItem key={index} sx={{ px: 0 }}>
                      <ListItemIcon>
                        <NoteIcon />
                      </ListItemIcon>
                      <ListItemText
                        primary={note.text}
                        secondary={
                          <Box>
                            <Typography variant="caption" display="block">
                              {formatDateUSA(note.createdAt)}
                            </Typography>
                            {note.createdBy && (
                              <Typography variant="caption" display="block">
                                by {note.createdBy.name || note.createdBy.email}
                              </Typography>
                            )}
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}

            {/* No workflow data message */}
            {!workflowData.currentStage && (!workflowData.stageHistory || workflowData.stageHistory.length === 0) && (
              <Alert severity="info" sx={{ mt: 2 }}>
                This applicant has not been assigned to any workflow stage yet.
              </Alert>
            )}
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default WorkflowViewDialog;
