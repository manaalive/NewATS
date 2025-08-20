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
  Person as PersonIcon
} from '@mui/icons-material';
import applicantService from '../services/applicantService';

const TagApplicantsDialog = ({ 
  open, 
  onClose, 
  jobTitle, 
  jobId, 
  jobApplicants = [], // Already tagged applicants for this job
  onSaveTags,
  token 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedApplicants, setSelectedApplicants] = useState([]);
  const [allApplicants, setAllApplicants] = useState([]);
  const [filteredApplicants, setFilteredApplicants] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch all applicants when dialog opens
  useEffect(() => {
    if (open && token) {
      fetchApplicants();
    }
  }, [open, token]);

  // Filter applicants based on search term
  useEffect(() => {
    if (searchTerm) {
      const filtered = allApplicants.filter(applicant => 
        applicant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        applicant.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredApplicants(filtered);
    } else {
      setFilteredApplicants(allApplicants);
    }
  }, [searchTerm, allApplicants]);

  // Reset state and pre-select already tagged applicants when dialog opens
  useEffect(() => {
    if (open) {
      setSearchTerm('');
      // Pre-select applicants that are already tagged to this job
      const alreadyTaggedIds = jobApplicants.map(applicant => applicant.id).filter(Boolean);
      setSelectedApplicants(alreadyTaggedIds);
    }
  }, [open, jobApplicants]);

  const fetchApplicants = async () => {
    setLoading(true);
    try {
      const response = await applicantService.getApplicants(token);
      if (response.success) {
        setAllApplicants(response.data);
        setFilteredApplicants(response.data);
      } else {
        console.error('Failed to fetch applicants:', response.message);
        setAllApplicants([]);
        setFilteredApplicants([]);
      }
    } catch (error) {
      console.error('Error fetching applicants:', error);
      setAllApplicants([]);
      setFilteredApplicants([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = () => {
    setSelectedApplicants(filteredApplicants.map(applicant => applicant.id));
  };

  const handleDeselectAll = () => {
    setSelectedApplicants([]);
  };

  const handleToggleApplicant = (applicantId) => {
    setSelectedApplicants(prev => {
      if (prev.includes(applicantId)) {
        return prev.filter(id => id !== applicantId);
      } else {
        return [...prev, applicantId];
      }
    });
  };

  const handleRemoveSelectedApplicant = (applicantId) => {
    setSelectedApplicants(prev => prev.filter(id => id !== applicantId));
  };

  const handleClearAll = () => {
    setSelectedApplicants([]);
  };

  const handleSave = () => {
    if (onSaveTags) {
      onSaveTags(jobId, selectedApplicants);
    }
    onClose();
  };

  const handleCancel = () => {
    setSelectedApplicants([]);
    setSearchTerm('');
    onClose();
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getStageColor = (stageName) => {
    switch(stageName?.toLowerCase()) {
      case 'applied':
      case 'application received':
        return '#2196f3'; // Blue
      case 'screening':
      case 'phone screening':
        return '#ff9800'; // Orange
      case 'interview':
      case 'technical interview':
      case 'final interview':
        return '#ff9800'; // Orange
      case 'panel interview':
        return '#ff9800'; // Orange
      case 'reference check':
        return '#4caf50'; // Green
      case 'final review':
        return '#e91e63'; // Pink
      case 'offer':
      case 'offer sent':
        return '#4caf50'; // Green
      case 'hired':
        return '#4caf50'; // Green
      case 'rejected':
        return '#f44336'; // Red
      case 'withdrawn':
        return '#9e9e9e'; // Gray
      case 'shortlisted':
        return '#ff9800'; // Orange
      case 'interviewed':
        return '#00bcd4'; // Cyan
      case 'available':
        return '#9c27b0'; // Purple
      default:
        return '#9c27b0'; // Purple for available candidates
    }
  };

  const selectedApplicantObjects = allApplicants.filter(applicant => 
    selectedApplicants.includes(applicant.id)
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
            Tag Applicants to "{jobTitle}"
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
          placeholder="Search applicants by name or email..."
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

        {/* Selected Applicants Section */}
        {selectedApplicants.length > 0 && (
          <Box sx={{ mb: 3 }}>
            <Box sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              mb: 2
            }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                Selected Applicants ({selectedApplicants.length})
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
              {selectedApplicantObjects.map((applicant) => (
                <Chip
                  key={applicant.id}
                  label={applicant.name}
                  onDelete={() => handleRemoveSelectedApplicant(applicant.id)}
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

        {/* Applicants List */}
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
                Loading applicants...
              </Typography>
            </Box>
          ) : filteredApplicants.length === 0 ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                {searchTerm ? 'No applicants found matching your search.' : 'No applicants available.'}
              </Typography>
            </Box>
          ) : (
            <List sx={{ p: 0 }}>
              {filteredApplicants.map((applicant, index) => (
                <React.Fragment key={applicant.id}>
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
                      handleToggleApplicant(applicant.id);
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 42 }}>
                      <Checkbox
                        checked={selectedApplicants.includes(applicant.id)}
                        onChange={(e) => {
                          e.stopPropagation();
                          handleToggleApplicant(applicant.id);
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
                      {getInitials(applicant.name)}
                    </Avatar>
                    
                    <ListItemText
                      primary={
                        <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.primary' }}>
                          {applicant.name}
                        </Typography>
                      }
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                            {applicant.email}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {applicant.experience || 'Experience not specified'}
                          </Typography>
                        </Box>
                      }
                    />
                    
                    <ListItemSecondaryAction>
                      <Chip 
                        label={applicant.currentStage?.name || applicant.stage || 'Available'} 
                        size="small" 
                        sx={{ 
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          backgroundColor: getStageColor(applicant.currentStage?.name || applicant.stage || 'Available'),
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '16px'
                        }}
                      />
                    </ListItemSecondaryAction>
                  </ListItem>
                  {index < filteredApplicants.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          )}
        </Box>

        {/* Bottom Status */}
        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            {selectedApplicants.length} of {filteredApplicants.length} applicants selected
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
          disabled={selectedApplicants.length === 0}
          color="primary"
          sx={{ 
            textTransform: 'none',
            fontWeight: 500
          }}
        >
          Save Tags ({selectedApplicants.length})
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default TagApplicantsDialog;
