import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Paper,
  Divider,
  Alert
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  RadioButtonUnchecked as RadioButtonUncheckedIcon,
  ArrowForward as ArrowForwardIcon
} from '@mui/icons-material';

const ChangeStageDialog = ({ 
  open, 
  onClose, 
  applicant, 
  application,
  workflowStages = [], 
  onStageChange 
}) => {
  const [selectedStage, setSelectedStage] = useState('');
  const [notes, setNotes] = useState('');

  const handleClose = () => {
    setSelectedStage('');
    setNotes('');
    onClose();
  };

  const handleConfirm = () => {
    if (selectedStage && onStageChange) {
      onStageChange(applicant.id, selectedStage, notes, application.id);
    }
    handleClose();
  };

  // Get available stages for transition
  const currentStageOrder = application?.currentStage?.order || 0;
  const availableStages = workflowStages
    .filter(stage => stage.id !== application?.currentStage?.id)
    .sort((a, b) => a.order - b.order);

  const selectedStageObj = workflowStages.find(stage => stage.id === selectedStage);

  const getStageIcon = (stage, isCurrent = false, isSelected = false) => {
    let backgroundColor = '#e9ecef';
    let color = '#6c757d';
    
    if (isCurrent) {
      backgroundColor = '#007bff';
      color = 'white';
    } else if (isSelected) {
      backgroundColor = '#28a745';
      color = 'white';
    }

    return (
      <Box
        sx={{
          width: 32,
          height: 32,
          borderRadius: '50%',
          backgroundColor,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color,
          mr: 2
        }}
      >
        {isCurrent ? (
          <RadioButtonUncheckedIcon sx={{ fontSize: 20 }} />
        ) : isSelected ? (
          <CheckCircleIcon sx={{ fontSize: 20 }} />
        ) : (
          <Typography variant="caption" sx={{ fontWeight: 'bold' }}>
            {stage.order}
          </Typography>
        )}
      </Box>
    );
  };

  return (
    <Dialog 
      open={open} 
      onClose={handleClose}
      maxWidth="lg"
      fullWidth
      disableEnforceFocus
      PaperProps={{
        sx: { 
          borderRadius: 2,
          minHeight: '85vh',
          maxHeight: '90vh'
        }
      }}
    >
      <DialogTitle>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
          Change Workflow Stage
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Move {applicant?.name} to a different workflow stage for {application?.job?.title}
        </Typography>
      </DialogTitle>
      
      <DialogContent sx={{ pt: 2 }}>
        {/* Current Stage */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
            Current Stage:
          </Typography>
          <Paper sx={{ p: 2, backgroundColor: '#e3f2fd', border: '1px solid #2196f3' }}>
            {application?.currentStage ? (
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                {getStageIcon(application.currentStage, true)}
                <Box>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {application.currentStage.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {application.currentStage.description}
                  </Typography>
                </Box>
              </Box>
            ) : (
              <Typography variant="body2" color="text.secondary">
                No current stage assigned
              </Typography>
            )}
          </Paper>
        </Box>

        {/* Stage Selection with Visual Workflow */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
            Select New Stage:
          </Typography>
          
          {/* Workflow Progression Visual */}
          <Box sx={{ mb: 3, p: 2, backgroundColor: '#f8f9fa', borderRadius: 2, border: '1px solid #e9ecef' }}>
            <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
              Workflow Progression Guide:
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              {workflowStages
                .filter(stage => !stage.isTerminal)
                .sort((a, b) => (a.order || 0) - (b.order || 0))
                .map((stage, index, array) => {
                  const isCurrent = stage.id === application?.currentStage?.id;
                  const isNext = !isCurrent && stage.order === (application?.currentStage?.order || 0) + 1;
                  const isPrevious = stage.order < (application?.currentStage?.order || 0);
                  
                  return (
                    <React.Fragment key={stage.id}>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1,
                          px: 1.5,
                          py: 0.5,
                          borderRadius: 1,
                          backgroundColor: isCurrent ? '#e3f2fd' : isNext ? '#e8f5e8' : isPrevious ? '#f5f5f5' : 'transparent',
                          border: isCurrent ? '2px solid #2196f3' : isNext ? '2px solid #4caf50' : '1px solid #e0e0e0',
                          opacity: isPrevious ? 0.6 : 1
                        }}
                      >
                        <Box
                          sx={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            backgroundColor: isCurrent ? '#2196f3' : isNext ? '#4caf50' : isPrevious ? '#9e9e9e' : '#e0e0e0'
                          }}
                        />
                        <Typography 
                          variant="caption" 
                          sx={{ 
                            fontWeight: isCurrent || isNext ? 600 : 400,
                            color: isCurrent ? '#1976d2' : isNext ? '#2e7d32' : 'text.secondary'
                          }}
                        >
                          {stage.name}
                        </Typography>
                        {isNext && (
                          <Typography variant="caption" sx={{ color: '#2e7d32', fontWeight: 600 }}>
                            (Suggested Next)
                          </Typography>
                        )}
                      </Box>
                      {index < array.length - 1 && (
                        <Typography variant="caption" color="text.secondary">→</Typography>
                      )}
                    </React.Fragment>
                  );
                })}
            </Box>
          </Box>

          {/* Stage Selection - Using Radio Button Style for Better UX */}
          <Box sx={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid #e0e0e0', borderRadius: 1, p: 1 }}>
            {/* Suggested Next Stage (if exists) */}
            {(() => {
              const currentOrder = application?.currentStage?.order || 0;
              const nextStage = workflowStages.find(stage => !stage.isTerminal && stage.order === currentOrder + 1);
              
              if (nextStage && nextStage.id !== application?.currentStage?.id) {
                return (
                  <>
                    <Typography variant="overline" sx={{ px: 1, py: 0.5, color: '#2e7d32', fontWeight: 600, fontSize: '0.75rem', display: 'block' }}>
                      🎯 Suggested Next Stage
                    </Typography>
                    <Paper
                      sx={{
                        p: 2,
                        mb: 1,
                        backgroundColor: selectedStage === nextStage.id ? '#e8f5e8' : '#f0f8f0',
                        border: selectedStage === nextStage.id ? '2px solid #4caf50' : '1px solid #c8e6c9',
                        cursor: 'pointer',
                        '&:hover': { backgroundColor: '#e8f5e8' }
                      }}
                      onClick={() => setSelectedStage(nextStage.id)}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                        <Box
                          sx={{
                            width: 16,
                            height: 16,
                            borderRadius: '50%',
                            backgroundColor: selectedStage === nextStage.id ? '#4caf50' : '#c8e6c9',
                            mr: 2,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          {selectedStage === nextStage.id && (
                            <CheckCircleIcon sx={{ fontSize: 12, color: 'white' }} />
                          )}
                        </Box>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="body2" sx={{ fontWeight: 600, color: '#2e7d32' }}>
                            {nextStage.name} ⭐
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {nextStage.description}
                          </Typography>
                        </Box>
                      </Box>
                    </Paper>
                  </>
                );
              }
              return null;
            })()}

            {/* Other Forward Stages */}
            {(() => {
              const currentOrder = application?.currentStage?.order || 0;
              const forwardStages = availableStages.filter(stage => 
                !stage.isTerminal && 
                stage.order > currentOrder && 
                stage.order !== currentOrder + 1 // Exclude the suggested next stage
              );
              
              if (forwardStages.length > 0) {
                return (
                  <>
                    <Typography variant="overline" sx={{ px: 1, py: 0.5, color: '#1976d2', fontWeight: 600, fontSize: '0.75rem', display: 'block', mt: 1 }}>
                      ⏭️ Future Stages
                    </Typography>
                    {forwardStages.map((stage) => (
                      <Paper
                        key={stage.id}
                        sx={{
                          p: 2,
                          mb: 1,
                          backgroundColor: selectedStage === stage.id ? '#e3f2fd' : 'white',
                          border: selectedStage === stage.id ? '2px solid #2196f3' : '1px solid #e0e0e0',
                          cursor: 'pointer',
                          '&:hover': { backgroundColor: '#f5f5f5' }
                        }}
                        onClick={() => setSelectedStage(stage.id)}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                          <Box
                            sx={{
                              width: 16,
                              height: 16,
                              borderRadius: '50%',
                              backgroundColor: selectedStage === stage.id ? '#2196f3' : stage.color || '#e0e0e0',
                              mr: 2,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          >
                            {selectedStage === stage.id && (
                              <CheckCircleIcon sx={{ fontSize: 12, color: 'white' }} />
                            )}
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {stage.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {stage.description}
                            </Typography>
                          </Box>
                        </Box>
                      </Paper>
                    ))}
                  </>
                );
              }
              return null;
            })()}

            {/* Previous Stages (Moving Backwards) */}
            {(() => {
              const currentOrder = application?.currentStage?.order || 0;
              const previousStages = availableStages.filter(stage => 
                !stage.isTerminal && stage.order < currentOrder
              );
              
              if (previousStages.length > 0) {
                return (
                  <>
                    <Typography variant="overline" sx={{ px: 1, py: 0.5, color: '#f57c00', fontWeight: 600, fontSize: '0.75rem', display: 'block', mt: 1 }}>
                      ⏪ Previous Stages (Moving Backwards)
                    </Typography>
                    {previousStages.map((stage) => (
                      <Paper
                        key={stage.id}
                        sx={{
                          p: 2,
                          mb: 1,
                          backgroundColor: selectedStage === stage.id ? '#fff3e0' : 'white',
                          border: selectedStage === stage.id ? '2px solid #ff9800' : '1px solid #e0e0e0',
                          cursor: 'pointer',
                          '&:hover': { backgroundColor: '#fff8e1' }
                        }}
                        onClick={() => setSelectedStage(stage.id)}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                          <Box
                            sx={{
                              width: 16,
                              height: 16,
                              borderRadius: '50%',
                              backgroundColor: selectedStage === stage.id ? '#ff9800' : '#ffcc80',
                              mr: 2,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          >
                            {selectedStage === stage.id && (
                              <CheckCircleIcon sx={{ fontSize: 12, color: 'white' }} />
                            )}
                          </Box>
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="body2" sx={{ fontWeight: 500, color: '#f57c00' }}>
                              {stage.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {stage.description}
                            </Typography>
                          </Box>
                        </Box>
                      </Paper>
                    ))}
                  </>
                );
              }
              return null;
            })()}
            
            {/* Terminal Stages (Rejected/Withdrawn) */}
            {availableStages.some(stage => stage.isTerminal) && (
              <>
                <Typography variant="overline" sx={{ px: 1, py: 0.5, color: '#d32f2f', fontWeight: 600, fontSize: '0.75rem', display: 'block', mt: 1 }}>
                  🚫 Terminal Stages
                </Typography>
                {availableStages.filter(stage => stage.isTerminal).map((stage) => (
                  <Paper
                    key={stage.id}
                    sx={{
                      p: 2,
                      mb: 1,
                      backgroundColor: selectedStage === stage.id ? '#ffebee' : 'white',
                      border: selectedStage === stage.id ? '2px solid #f44336' : '1px solid #e0e0e0',
                      cursor: 'pointer',
                      '&:hover': { backgroundColor: '#ffebee' }
                    }}
                    onClick={() => setSelectedStage(stage.id)}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                      <Box
                        sx={{
                          width: 16,
                          height: 16,
                          borderRadius: '50%',
                          backgroundColor: selectedStage === stage.id ? '#f44336' : stage.color || '#ffcdd2',
                          mr: 2,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        {selectedStage === stage.id && (
                          <CheckCircleIcon sx={{ fontSize: 12, color: 'white' }} />
                        )}
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body2" sx={{ fontWeight: 500, color: stage.name === 'Rejected' ? 'error.main' : 'text.secondary' }}>
                          {stage.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {stage.description}
                        </Typography>
                      </Box>
                    </Box>
                  </Paper>
                ))}
              </>
            )}
          </Box>
        </Box>

        {/* Stage Transition Preview */}
        {selectedStageObj && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
              Stage Transition Preview:
            </Typography>
            <Paper sx={{ p: 2, backgroundColor: '#f8f9fa', border: '1px solid #e9ecef' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {/* Current Stage */}
                <Box sx={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                  {application?.currentStage ? (
                    <>
                      {getStageIcon(application.currentStage, true)}
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {application.currentStage.name}
                        </Typography>
                        <Chip 
                          label="Current" 
                          size="small" 
                          color="primary"
                          sx={{ height: 18, fontSize: '0.7rem' }}
                        />
                      </Box>
                    </>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      No current stage
                    </Typography>
                  )}
                </Box>

                {/* Arrow */}
                <ArrowForwardIcon sx={{ mx: 2, color: 'text.secondary' }} />

                {/* New Stage */}
                <Box sx={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                  {getStageIcon(selectedStageObj, false, true)}
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {selectedStageObj.name}
                    </Typography>
                    <Chip 
                      label="New" 
                      size="small" 
                      color="success"
                      sx={{ height: 18, fontSize: '0.7rem' }}
                    />
                  </Box>
                </Box>
              </Box>
            </Paper>
          </Box>
        )}

        {/* Stage Order Warning */}
        {selectedStageObj && application?.currentStage && (
          <Box sx={{ mb: 3 }}>
            {selectedStageObj.order < application.currentStage.order && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                <Typography variant="body2">
                  <strong>Moving Backwards:</strong> You are moving the applicant to an earlier stage 
                  (Stage {selectedStageObj.order} from Stage {application.currentStage.order}). 
                  This may indicate a step back in the process.
                </Typography>
              </Alert>
            )}
            {selectedStageObj.order > application.currentStage.order + 1 && (
              <Alert severity="info" sx={{ mb: 2 }}>
                <Typography variant="body2">
                  <strong>Skipping Stages:</strong> You are skipping {selectedStageObj.order - application.currentStage.order - 1} stage(s). 
                  Make sure this is intentional.
                </Typography>
              </Alert>
            )}
          </Box>
        )}

        {/* Notes */}
        <TextField
          fullWidth
          multiline
          rows={3}
          label="Notes (optional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add any notes about this stage change..."
          variant="outlined"
          helperText="These notes will be added to the workflow history"
        />
      </DialogContent>
      
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose} variant="outlined">
          Cancel
        </Button>
        <Button 
          onClick={handleConfirm}
          variant="contained"
          disabled={!selectedStage}
          sx={{ 
            bgcolor: '#28a745',
            '&:hover': { bgcolor: '#218838' }
          }}
        >
          Change Stage
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ChangeStageDialog;
