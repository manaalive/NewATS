import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Typography,
  Checkbox,
  Avatar,
  Chip,
  IconButton,
  InputAdornment,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
  CircularProgress
} from '@mui/material';
import {
  Search as SearchIcon,
  Close as CloseIcon,
  LocalOffer as TagIcon,
  Work as WorkIcon
} from '@mui/icons-material';
import jobService from '../services/jobService';

const TagJobsDialog = ({ 
  open, 
  onClose, 
  applicantName, 
  applicantId, 
  applicantJobs = [], // Already tagged jobs for this applicant
  onSaveTags,
  token 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedJobs, setSelectedJobs] = useState([]);
  const [allJobs, setAllJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch all jobs when dialog opens
  useEffect(() => {
    if (open && token) {
      fetchJobs();
    }
  }, [open, token]);

  // Filter jobs based on search term
  useEffect(() => {
    if (searchTerm) {
      const filtered = allJobs.filter(job => 
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (job.jobId && job.jobId.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (job.description && job.description.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      setFilteredJobs(filtered);
    } else {
      setFilteredJobs(allJobs);
    }
  }, [searchTerm, allJobs]);

  // Reset state and pre-select already tagged jobs when dialog opens
  useEffect(() => {
    if (open) {
      setSearchTerm('');
      // Pre-select jobs that are already tagged to this applicant
      const alreadyTaggedIds = applicantJobs.map(job => job.id || job.id).filter(Boolean);
      setSelectedJobs(alreadyTaggedIds);
    }
  }, [open, applicantJobs]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const response = await jobService.getJobs(token);
      if (response.success) {
        setAllJobs(response.data);
        setFilteredJobs(response.data);
      } else {
        console.error('Failed to fetch jobs:', response.message);
        setAllJobs([]);
        setFilteredJobs([]);
      }
    } catch (error) {
      console.error('Error fetching jobs:', error);
      setAllJobs([]);
      setFilteredJobs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = () => {
    setSelectedJobs(filteredJobs.map(job => job.id || job.id));
  };

  const handleDeselectAll = () => {
    setSelectedJobs([]);
  };

  const handleToggleJob = (jobId) => {
    setSelectedJobs(prev => {
      if (prev.includes(jobId)) {
        return prev.filter(id => id !== jobId);
      } else {
        return [...prev, jobId];
      }
    });
  };

  const handleRemoveSelectedJob = (jobId) => {
    setSelectedJobs(prev => prev.filter(id => id !== jobId));
  };

  const handleClearAll = () => {
    setSelectedJobs([]);
  };

  const handleSave = () => {
    if (onSaveTags) {
      onSaveTags(applicantId, selectedJobs);
    }
    onClose();
  };

  const handleCancel = () => {
    setSelectedJobs([]);
    setSearchTerm('');
    onClose();
  };

  const getInitials = (title) => {
    return title
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getStatusColor = (status) => {
    if (typeof status === 'object' && status?.name) {
      status = status.name;
    }
    
    switch(status?.toLowerCase()) {
      case 'open':
        return '#4caf50'; // Green
      case 'closed':
        return '#f44336'; // Red
      case 'on hold':
        return '#ff9800'; // Orange
      case 'in progress':
        return '#2196f3'; // Blue
      case 'draft':
        return '#9e9e9e'; // Gray
      default:
        return '#2196f3'; // Blue as default
    }
  };

  const selectedJobObjects = allJobs.filter(job => 
    selectedJobs.includes(job.id || job.id)
  );

  return (
    <Dialog 
      open={open} 
      onClose={handleCancel}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          minHeight: '600px'
        }
      }}
    >
      <DialogTitle sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        pb: 2,
        borderBottom: '1px solid rgba(0, 0, 0, 0.12)'
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <TagIcon color="primary" />
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Tag Jobs to "{applicantName}"
          </Typography>
        </Box>
        <IconButton onClick={handleCancel} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 3 }}>
        {/* Search Bar */}
        <TextField
          fullWidth
          placeholder="Search jobs by title, ID, or description..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ mb: 3 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
        />

        {/* Select All / Deselect All */}
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          mb: 2
        }}>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button 
              variant="text" 
              size="small"
              color="primary"
              onClick={handleSelectAll}
              sx={{ 
                textTransform: 'none', 
                fontWeight: 500
              }}
            >
              Select All
            </Button>
            <Button 
              variant="text" 
              size="small"
              color="primary"
              onClick={handleDeselectAll}
              sx={{ 
                textTransform: 'none', 
                fontWeight: 500
              }}
            >
              Deselect All
            </Button>
          </Box>
        </Box>

        {/* Selected Jobs Section */}
        {selectedJobs.length > 0 && (
          <Box sx={{ mb: 3 }}>
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              mb: 2
            }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                Selected Jobs ({selectedJobs.length})
              </Typography>
              <Button 
                variant="text" 
                size="small"
                onClick={handleClearAll}
                sx={{ textTransform: 'none', color: '#f44336' }}
              >
                Clear All
              </Button>
            </Box>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
              {selectedJobObjects.map((job) => (
                <Chip
                  key={job.id || job.id}
                  label={job.title}
                  onDelete={() => handleRemoveSelectedJob(job.id || job.id)}
                  color="primary"
                  sx={{
                    color: 'white',
                    '& .MuiChip-deleteIcon': {
                      color: 'white',
                      '&:hover': {
                        color: '#f1f5f9'
                      }
                    }
                  }}
                />
              ))}
            </Box>
            <Divider sx={{ my: 2 }} />
          </Box>
        )}

        {/* Jobs List */}
        <Box sx={{ 
          maxHeight: '400px', 
          overflowY: 'auto',
          border: '1px solid rgba(0, 0, 0, 0.12)',
          borderRadius: 2
        }}>
          {loading ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <CircularProgress size={24} />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                Loading jobs...
              </Typography>
            </Box>
          ) : filteredJobs.length === 0 ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                {searchTerm ? 'No jobs found matching your search.' : 'No jobs available.'}
              </Typography>
            </Box>
          ) : (
            <List sx={{ p: 0 }}>
              {filteredJobs.map((job, index) => (
                <React.Fragment key={job.id || job.id}>
                  <ListItem
                    button
                    sx={{ 
                      py: 2,
                      px: 3,
                      cursor: 'pointer',
                      '&:hover': {
                        backgroundColor: 'action.hover'
                      }
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleToggleJob(job.id || job.id);
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 42 }}>
                      <Checkbox
                        checked={selectedJobs.includes(job.id || job.id)}
                        onChange={(e) => {
                          e.stopPropagation();
                          handleToggleJob(job.id || job.id);
                        }}
                        color="primary"
                      />
                    </ListItemIcon>
                    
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
                      {getInitials(job.title)}
                    </Avatar>
                    
                    <ListItemText
                      primary={
                        <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.primary' }}>
                          {job.title}
                        </Typography>
                      }
                      secondary={
                        <Box>
                          {job.jobId && (
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                              ID: {job.jobId}
                            </Typography>
                          )}
                          <Typography variant="body2" color="text.secondary">
                            {job.applicantCount || 0} applicant{(job.applicantCount || 0) !== 1 ? 's' : ''}
                          </Typography>
                        </Box>
                      }
                    />
                    
                    <ListItemSecondaryAction>
                      <Chip 
                        label={typeof job.status === 'object' ? job.status?.name || 'Open' : job.status || 'Open'} 
                        size="small" 
                        sx={{ 
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          backgroundColor: getStatusColor(job.status),
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '16px'
                        }}
                      />
                    </ListItemSecondaryAction>
                  </ListItem>
                  {index < filteredJobs.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          )}
        </Box>

        {/* Bottom Status */}
        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            {selectedJobs.length} of {filteredJobs.length} jobs selected
          </Typography>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 0 }}>
        <Button 
          onClick={handleCancel}
          variant="outlined"
          sx={{ 
            textTransform: 'none',
            color: 'text.secondary',
            borderColor: 'divider',
            '&:hover': {
              borderColor: 'text.secondary',
              backgroundColor: 'action.hover'
            }
          }}
        >
          Cancel
        </Button>
        <Button 
          onClick={handleSave}
          variant="contained"
          disabled={selectedJobs.length === 0}
          color="primary"
          sx={{ 
            textTransform: 'none',
            fontWeight: 500
          }}
        >
          Save Tags ({selectedJobs.length})
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default TagJobsDialog;
