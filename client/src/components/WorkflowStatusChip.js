import React from 'react';
import { Chip, Tooltip } from '@mui/material';

const WorkflowStatusChip = ({ stage, showTooltip = true, size = 'small', variant = 'filled' }) => {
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

  if (!stage) {
    return (
      <Chip 
        label="No Stage"
        color="default"
        size={size}
        variant="outlined"
        sx={{
          fontWeight: 500,
          borderStyle: 'dashed'
        }}
      />
    );
  }

  const stageColor = stage.color || getStageColor(stage.name);

  const chipComponent = (
    <Chip 
      label={stage.name}
      size={size}
      variant={variant}
      sx={{
        backgroundColor: stageColor,
        color: 'white',
        fontWeight: 500,
        '&:hover': {
          backgroundColor: stageColor ? `${stageColor}dd` : '#0056b3',
          transform: 'scale(1.02)',
          transition: 'all 0.2s ease-in-out'
        }
      }}
    />
  );

  if (showTooltip && stage.description) {
    return (
      <Tooltip title={stage.description} arrow>
        {chipComponent}
      </Tooltip>
    );
  }

  return chipComponent;
};

export default WorkflowStatusChip;
