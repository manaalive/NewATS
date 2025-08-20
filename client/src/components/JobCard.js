import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  IconButton,
  Collapse,
  Avatar,
  Divider,
  Badge,
  Button
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  LocationOn as LocationIcon,
  Schedule as ScheduleIcon,
  ChangeCircle as ChangeStageIcon,
  LocalOffer as TagIcon,
  AccountCircle as ProfileIcon,
  Timeline as WorkflowIcon,
  Visibility as ViewIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { formatDateUSA } from '../utils/dateUtils';
import { usePermissions } from '../hooks/usePermissions';

const JobCard = ({ job, statuses, locations, onDelete, onViewWorkflow, onChangeStage, onTagApplicants }) => {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);
  const { hasPermission } = usePermissions();

  const handleEdit = () => {
    navigate(`/jobs/edit/${job.id}`);
  };

  const handleDelete = () => {
    onDelete(job.id);
  };

  const toggleExpanded = () => {
    setExpanded(!expanded);
  };

  const handleViewWorkflow = (applicant) => {
    if (onViewWorkflow) {
      onViewWorkflow(applicant);
    }
  };

  const handleChangeStage = (applicant) => {
    if (onChangeStage) {
      onChangeStage(applicant);
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Open': return 'success';
      case 'Closed': return 'error';
      case 'On Hold': return 'warning';
      default: return 'default';
    }
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const jobStatus = typeof job.status === 'object' 
    ? job.status.name 
    : statuses[job.status] || job.status;
  
  const jobType = typeof job.jobType === 'object'
    ? job.jobType.name
    : job.jobType || 'Not Specified';
  
  // Handle location properly - extract name from object or use lookup
  const jobLocation = typeof job.location === 'object' 
    ? job.location.name 
    : locations[job.location] || job.location || 'Not Specified';
  const applicants = job.applicants || [];
  const applicantCount = job.applicantCount || 0;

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

  return (
    <Card 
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
        {/* Single Line Layout */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'nowrap', minHeight: '48px' }}>
          {/* Job ID */}
          {job.jobId && (
            <Chip 
              label={job.jobId}
              size="small"
              variant="outlined"
              sx={{ 
                fontSize: '0.875rem',
                fontWeight: 600,
                borderColor: 'text.secondary',
                color: 'text.secondary',
                height: '28px',
                flexShrink: 0
              }}
            />
          )}

          {/* Job Title */}
          <Typography 
            variant="h6" 
            sx={{ 
              fontWeight: 600,
              color: 'primary.main',
              cursor: 'pointer',
              '&:hover': { textDecoration: 'underline' },
              flexShrink: 0,
              maxWidth: '200px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              fontSize: '1.1rem'
            }}
            onClick={() => navigate(`/jobs/edit/${job.id}`)}
          >
            {job.title}
          </Typography>

          {/* Status Chip */}
          <Chip 
            label={jobStatus}
            color={getStatusColor(jobStatus)}
            size="small"
            sx={{ fontWeight: 500, fontSize: '0.875rem', height: '28px', flexShrink: 0 }}
          />

          {/* Location */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3, flexShrink: 0 }}>
            <LocationIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
            <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap', fontSize: '0.875rem' }}>
              {jobLocation}
            </Typography>
          </Box>

          {/* Deadline */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3, flexShrink: 0 }}>
            <ScheduleIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
            <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap', fontSize: '0.875rem' }}>
              {formatDateUSA(job.deadline)}
            </Typography>
          </Box>

          {/* Job Type */}
          <Chip 
            label={jobType} 
            size="small"
            color="primary"
            variant="outlined"
            sx={{ fontSize: '0.875rem', height: '28px', flexShrink: 0 }}
          />

          {/* Spacer to push buttons to the right */}
          <Box sx={{ flex: 1 }} />
          
          {/* Tag Applicants Button */}
          <Badge 
            badgeContent={job.taggedApplicantsCount > 0 ? job.taggedApplicantsCount : null} 
            color="primary"
            sx={{
              '& .MuiBadge-badge': {
                fontSize: '0.65rem',
                fontWeight: 600,
                minWidth: '18px',
                height: '18px'
              }
            }}
          >
            <Chip
              icon={<TagIcon sx={{ fontSize: 16 }} />}
              label="Tag"
              variant="outlined"
              size="small"
              color="primary"
              onClick={() => {
                if (onTagApplicants) {
                  onTagApplicants(job.id);
                }
              }}
              sx={{
                cursor: 'pointer',
                backgroundColor: 'transparent',
                height: '32px',
                flexShrink: 0,
                '& .MuiChip-label': {
                  fontWeight: 500,
                  fontSize: '0.875rem',
                  px: 0.5
                }
              }}
            />
          </Badge>
          
          {/* View Job Button - Show if user has read permission */}
          {hasPermission('job:read') && (
            <Button
              variant="outlined"
              size="small"
              startIcon={<ViewIcon sx={{ fontSize: 16 }} />}
              onClick={handleEdit}
              sx={{
                textTransform: 'none',
                fontSize: '0.875rem',
                fontWeight: 500,
                px: 1.5,
                py: 0.5,
                minWidth: 'auto',
                height: '32px',
                flexShrink: 0,
                borderColor: '#757575',
                color: '#757575',
                '&:hover': {
                  borderColor: '#616161',
                  backgroundColor: 'rgba(117, 117, 117, 0.04)'
                }
              }}
            >
              View
            </Button>
          )}
          
          {/* Edit Job Button - Show if user has write permission */}
          {hasPermission('job:write') && (
            <Button
              variant="outlined"
              size="small"
              startIcon={<EditIcon sx={{ fontSize: 16 }} />}
              onClick={handleEdit}
              sx={{
                textTransform: 'none',
                fontSize: '0.875rem',
                fontWeight: 500,
                px: 1.5,
                py: 0.5,
                minWidth: 'auto',
                height: '32px',
                flexShrink: 0,
                borderColor: '#1976d2',
                color: '#1976d2',
                '&:hover': {
                  borderColor: '#1565c0',
                  backgroundColor: 'rgba(25, 118, 210, 0.04)'
                }
              }}
            >
              Edit
            </Button>
          )}
          
          {/* Delete Job Button - Only show if user has delete permission */}
          {hasPermission('job:delete') && (
            <Button
              variant="outlined"
              size="small"
              startIcon={<DeleteIcon sx={{ fontSize: 16 }} />}
              onClick={handleDelete}
              sx={{
                textTransform: 'none',
                fontSize: '0.875rem',
                fontWeight: 500,
                px: 1.5,
                py: 0.5,
                minWidth: 'auto',
                height: '32px',
                flexShrink: 0,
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
          )}
        </Box>

        {/* Applicants Section */}
        {applicantCount > 0 && (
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
              onClick={toggleExpanded}
            >
            <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '1rem' }}>
              Applicants ({applicantCount})
            </Typography>
              <IconButton size="small">
                {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              </IconButton>
            </Box>
            
            <Collapse in={expanded}>
              <Box sx={{ mt: 2 }}>
                {applicants.length > 0 ? (
                  applicants.map((applicant, index) => {
                    const applicantId = applicant.applicationId || `${applicant.applicantId || applicant.id}-${index}`;
                    return (
                      <Box 
                        key={applicantId}
                        sx={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          gap: 3, 
                          p: 2,
                          borderRadius: 2,
                          backgroundColor: 'rgba(33, 150, 243, 0.02)',
                          border: '1px solid rgba(33, 150, 243, 0.1)',
                          mb: 1,
                          '&:last-child': { mb: 0 }
                        }}
                      >
                        <Avatar 
                          sx={{ 
                            width: 40, 
                            height: 40, 
                            bgcolor: 'primary.main',
                            fontSize: '0.875rem',
                            fontWeight: 600,
                            mr: 2
                          }}
                        >
                          {getInitials(applicant.name || 'N/A')}
                        </Avatar>
                        
                        <Typography variant="body2" sx={{ fontWeight: 500, color: 'text.primary', minWidth: 'fit-content', mr: 3 }}>
                          {applicant.name || 'Unknown Applicant'}
                        </Typography>
                        
                        <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap', mr: 3 }}>
                          Applied: {applicant.applicationDate ? formatDateUSA(applicant.applicationDate) : 'Unknown date'}
                        </Typography>
                        
                        <Chip 
                          label={applicant.currentStage?.name || 'Unknown Stage'} 
                          size="small" 
                          sx={{ 
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            backgroundColor: applicant.currentStage?.color || getStageColor(applicant.currentStage?.name),
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '16px',
                            px: 1.5,
                            py: 0.5,
                            mr: 2,
                            '& .MuiChip-label': {
                              px: 1,
                              py: 0.25,
                              fontSize: '0.75rem',
                              fontWeight: 600
                            }
                          }}
                        />
                        
                        <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap', mr: 3 }}>
                          Last Activity: {applicant.lastActivity ? formatDateUSA(applicant.lastActivity) : 'N/A'}
                        </Typography>
                        
                        {/* Spacer to push buttons to the right */}
                        <Box sx={{ flex: 1 }} />
                        
                        {/* Action Buttons */}
                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                          {/* View Profile Button */}
                          <Button
                            variant="outlined"
                            size="small"
                            startIcon={<ProfileIcon />}
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/applicants/edit/${applicant.applicantId || applicant.id}`);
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
                            View Profile
                          </Button>
                          
                          {/* Change Status Button */}
                          <Button
                            variant="contained"
                            size="small"
                            startIcon={<ChangeStageIcon />}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleChangeStage(applicant);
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
                              handleViewWorkflow(applicant);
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
                    );
                  })
                ) : (
                  <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic', p: 2 }}>
                    No applicant details available
                  </Typography>
                )}
              </Box>
            </Collapse>
          </>
        )}
        
        {applicantCount === 0 && (
          <>
            <Divider sx={{ my: 2 }} />
            <Box sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                No applicants yet
              </Typography>
            </Box>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default JobCard;
