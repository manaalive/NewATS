import React, { useState } from 'react';
import {
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  ArrowForward as ArrowForwardIcon,
  Schedule as ScheduleIcon,
  Assignment as AssignmentIcon,
  Note as NoteIcon,
  Visibility as ViewIcon
} from '@mui/icons-material';

const WorkflowQuickActions = ({ 
  applicant, 
  workflowStages = [], 
  currentStage, 
  onStageChange, 
  onViewWorkflow,
  onAddNote,
  disabled = false 
}) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [stageDialogOpen, setStageDialogOpen] = useState(false);
  const [noteDialogOpen, setNoteDialogOpen] = useState(false);
  const [selectedStage, setSelectedStage] = useState(null);
  const [notes, setNotes] = useState('');

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleStageChangeClick = () => {
    setStageDialogOpen(true);
    handleMenuClose();
  };

  const handleStageChangeConfirm = () => {
    if (selectedStage && onStageChange) {
      onStageChange(applicant.id, selectedStage.id, notes);
    }
    setStageDialogOpen(false);
    setSelectedStage(null);
    setNotes('');
  };

  const handleAddNoteClick = () => {
    setNoteDialogOpen(true);
    handleMenuClose();
  };

  const handleAddNoteConfirm = () => {
    if (notes.trim() && onAddNote) {
      onAddNote(applicant.id, notes.trim());
    }
    setNoteDialogOpen(false);
    setNotes('');
  };

  const handleViewWorkflow = () => {
    if (onViewWorkflow) {
      onViewWorkflow(applicant.id);
    }
    handleMenuClose();
  };

  // Get available stages for transition (excluding current stage)
  const availableStages = workflowStages.filter(stage => 
    stage.id !== currentStage?.id
  ).sort((a, b) => a.order - b.order);

  return (
    <>
      <Tooltip title="Workflow Actions">
        <IconButton
          onClick={handleMenuOpen}
          disabled={disabled}
          size="small"
          sx={{
            '&:hover': {
              backgroundColor: 'rgba(25, 118, 210, 0.04)'
            }
          }}
        >
          <MoreVertIcon />
        </IconButton>
      </Tooltip>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            minWidth: 200,
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
          }
        }}
      >
        <MenuItem onClick={handleViewWorkflow}>
          <ListItemIcon>
            <ViewIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="View Workflow" />
        </MenuItem>

        <Divider />

        <MenuItem onClick={handleStageChangeClick} disabled={availableStages.length === 0}>
          <ListItemIcon>
            <ArrowForwardIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Change Stage" />
        </MenuItem>

        <MenuItem onClick={handleAddNoteClick}>
          <ListItemIcon>
            <NoteIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Add Note" />
        </MenuItem>

        <Divider />

        <MenuItem disabled>
          <ListItemIcon>
            <ScheduleIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Schedule Interview" secondary="Coming Soon" />
        </MenuItem>

        <MenuItem disabled>
          <ListItemIcon>
            <AssignmentIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText primary="Send Assessment" secondary="Coming Soon" />
        </MenuItem>
      </Menu>

      {/* Stage Change Dialog */}
      <Dialog 
        open={stageDialogOpen} 
        onClose={() => setStageDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Change Workflow Stage
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Move {applicant.name} to a different workflow stage
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" gutterBottom>
              Current Stage:
            </Typography>
            <Box sx={{ p: 2, backgroundColor: 'grey.50', borderRadius: 1 }}>
              {currentStage ? (
                <Typography variant="body2">
                  <strong>{currentStage.name}</strong>
                  {currentStage.description && ` - ${currentStage.description}`}
                </Typography>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No current stage
                </Typography>
              )}
            </Box>
          </Box>

          <Typography variant="subtitle2" gutterBottom>
            Select New Stage:
          </Typography>
          <Box sx={{ mb: 3 }}>
            {availableStages.map((stage) => (
              <Box
                key={stage.id}
                onClick={() => setSelectedStage(stage)}
                sx={{
                  p: 2,
                  mb: 1,
                  border: 1,
                  borderColor: selectedStage?.id === stage.id ? 'primary.main' : 'grey.300',
                  borderRadius: 1,
                  cursor: 'pointer',
                  backgroundColor: selectedStage?.id === stage.id ? 'primary.50' : 'transparent',
                  '&:hover': {
                    backgroundColor: selectedStage?.id === stage.id ? 'primary.100' : 'grey.50'
                  }
                }}
              >
                <Typography variant="body2" fontWeight={500}>
                  {stage.name}
                </Typography>
                {stage.description && (
                  <Typography variant="caption" color="text.secondary">
                    {stage.description}
                  </Typography>
                )}
              </Box>
            ))}
          </Box>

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
          <Button onClick={() => setStageDialogOpen(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleStageChangeConfirm}
            variant="contained"
            disabled={!selectedStage}
          >
            Change Stage
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Note Dialog */}
      <Dialog 
        open={noteDialogOpen} 
        onClose={() => setNoteDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Add Note
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Add a note for {applicant.name}
          </Typography>
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Note"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Enter your note here..."
            variant="outlined"
            autoFocus
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNoteDialogOpen(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleAddNoteConfirm}
            variant="contained"
            disabled={!notes.trim()}
          >
            Add Note
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default WorkflowQuickActions;
