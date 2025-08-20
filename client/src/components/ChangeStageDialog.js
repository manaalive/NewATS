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
  Chip
} from '@mui/material';
import WorkflowStatusChip from './WorkflowStatusChip';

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

  // Get available stages for transition (excluding current stage)
  const availableStages = workflowStages.filter(stage => 
    stage.id !== application?.currentStage?.id
  ).sort((a, b) => a.order - b.order);

  const selectedStageObj = workflowStages.find(stage => stage.id === selectedStage);

  return (
    <Dialog 
      open={open} 
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      disableEnforceFocus
    >
      <DialogTitle>
        Change Workflow Stage
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Move {applicant?.name} to a different workflow stage for {application?.job?.title}
        </Typography>
      </DialogTitle>
      
      <DialogContent sx={{ pt: 2 }}>
        {/* Current Stage */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2" gutterBottom>
            Current Stage:
          </Typography>
          <Box sx={{ p: 2, backgroundColor: 'grey.50', borderRadius: 1 }}>
            {application?.currentStage ? (
              <WorkflowStatusChip 
                stage={application.currentStage}
                showTooltip={false}
                size="medium"
              />
            ) : (
              <Chip 
                label="No current stage"
                color="default"
                variant="outlined"
                size="medium"
              />
            )}
          </Box>
        </Box>

        {/* New Stage Selection */}
        <Box sx={{ mb: 3 }}>
          <FormControl fullWidth>
            <InputLabel>Select New Stage</InputLabel>
            <Select
              value={selectedStage}
              label="Select New Stage"
              onChange={(e) => setSelectedStage(e.target.value)}
            >
              {availableStages.map((stage) => (
                <MenuItem key={stage.id} value={stage.id}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box
                      sx={{
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        backgroundColor: stage.color || '#007bff'
                      }}
                    />
                    {stage.name}
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        {/* Preview of selected stage */}
        {selectedStageObj && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" gutterBottom>
              New Stage Preview:
            </Typography>
            <Box sx={{ p: 2, backgroundColor: 'primary.50', borderRadius: 1 }}>
              <WorkflowStatusChip 
                stage={selectedStageObj}
                showTooltip={false}
                size="medium"
              />
              {selectedStageObj.description && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  {selectedStageObj.description}
                </Typography>
              )}
            </Box>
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
        />
      </DialogContent>
      
      <DialogActions>
        <Button onClick={handleClose}>
          Cancel
        </Button>
        <Button 
          onClick={handleConfirm}
          variant="contained"
          disabled={!selectedStage}
        >
          Change Stage
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ChangeStageDialog;
