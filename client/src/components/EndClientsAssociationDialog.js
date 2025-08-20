import { useState, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  TextField,
  Button,
  Checkbox,
  IconButton,
  InputAdornment,
  Chip,
  List,
  ListItem,
  ListItemIcon
} from '@mui/material';
import {
  Close as CloseIcon,
  Search as SearchIcon,
  Business as BusinessIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  CalendarToday as CalendarIcon,
  LocationOn as LocationIcon
} from '@mui/icons-material';
import axios from 'axios';
import { toast } from 'react-toastify';

function EndClientsAssociationDialog({ open, onClose, client, currentEndClients, onUpdate }) {
  const [availableEndClients, setAvailableEndClients] = useState([]);
  const [filteredEndClients, setFilteredEndClients] = useState([]);
  const [selectedEndClients, setSelectedEndClients] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchAvailableEndClients = useCallback(async () => {
    try {
      const url = client?.id || client?.id 
        ? `/api/clients/available-end-clients?parentClientId=${client.id || client.id}`
        : '/api/clients/available-end-clients';
      
      console.log('Fetching available end clients from:', url);
      const response = await axios.get(url);
      console.log('Available end clients response:', response.data);
      setAvailableEndClients(response.data.data || []);
    } catch (err) {
      console.error('Error fetching available end clients:', err);
      toast.error('Failed to load available end clients');
    }
  }, [client]);

  const filterEndClients = useCallback(() => {
    // Get IDs of currently associated end clients (handle both _id and id)
    const associatedIds = currentEndClients.map(ec => ec.client?.id || ec.client?.id || ec.client);
    
    // Filter out already associated clients (handle both _id and id)
    let filtered = availableEndClients.filter(client => 
      !associatedIds.includes(client.id) && !associatedIds.includes(client.id)
    );
    
    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(client =>
        client.name?.toLowerCase().includes(query) ||
        client.email?.toLowerCase().includes(query) ||
        client.industry?.toLowerCase().includes(query) ||
        client.contactPerson?.toLowerCase().includes(query)
      );
    }
    
    setFilteredEndClients(filtered);
  }, [availableEndClients, searchQuery, currentEndClients]);

  useEffect(() => {
    if (open) {
      fetchAvailableEndClients();
    }
  }, [open, fetchAvailableEndClients]);

  useEffect(() => {
    filterEndClients();
  }, [filterEndClients]);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleClientToggle = (clientId) => {
    console.log('handleClientToggle called with clientId:', clientId);
    console.log('Current selectedEndClients:', selectedEndClients);
    
    setSelectedEndClients(prev => {
      console.log('Previous selectedEndClients:', prev);
      const newSelection = prev.includes(clientId) 
        ? prev.filter(id => id !== clientId)
        : [...prev, clientId];
      console.log('New selectedEndClients:', newSelection);
      return newSelection;
    });
  };

  const handleAssociateClients = async () => {
    if (selectedEndClients.length === 0) {
      toast.error('Please select at least one end client to associate');
      return;
    }

    setLoading(true);
    try {
      const parentClientId = client.id || client.id;
      console.log('Associating clients:', {
        parentClientId,
        selectedEndClients,
        clientType: client.clientType
      });

      // Send all selected end client IDs in a single request
      const response = await axios.post(
        `/api/clients/${parentClientId}/endclients`,
        { endClientIds: selectedEndClients },
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );
      
      console.log('Association response:', response.data);
      
      // Update parent component with new associations
      // The backend returns the updated clients, so we can use them directly
      const updatedAssociations = response.data.data || [];
      const updatedEndClients = [...currentEndClients, ...updatedAssociations];
      onUpdate(updatedEndClients);
      
      toast.success(response.data.message || `Successfully associated ${selectedEndClients.length} end client(s)`);
      
      // Reset selection and close dialog
      setSelectedEndClients([]);
      onClose();
    } catch (err) {
      console.error('Error associating end clients:', err);
      console.error('Error details:', {
        status: err.response?.status,
        statusText: err.response?.statusText,
        data: err.response?.data,
        message: err.message
      });
      
      const errorMessage = err.response?.data?.error || err.response?.data?.message || 'Failed to associate end clients';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusChip = (client) => {
    // You can add logic here to determine client status
    // For now, we'll assume all are active
    return (
      <Chip
        label="Active"
        size="small"
        color="success"
        sx={{ fontSize: '0.75rem' }}
      />
    );
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          height: '80vh',
          maxHeight: '800px'
        }
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h6" fontWeight="bold">
              Associate End Clients with {client?.clientType || 'Client'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Select End Clients to associate with this {client?.clientType || 'client'}. You can search by name, email, industry, or contact person.
            </Typography>
          </Box>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ px: 3, py: 2 }}>
        {/* Search Bar */}
        <TextField
          fullWidth
          placeholder="Search clients by name, email, industry, or contact person..."
          value={searchQuery}
          onChange={handleSearchChange}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
          sx={{ mb: 2 }}
        />

        {/* Results Count */}
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {filteredEndClients.length} End Clients available
        </Typography>

        {/* End Clients List */}
        <Box sx={{ maxHeight: '400px', overflowY: 'auto' }}>
          {filteredEndClients.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body1" color="text.secondary">
                {searchQuery ? 'No end clients found matching your search.' : 'No end clients available for association.'}
              </Typography>
              {!searchQuery && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  All available end clients may already be associated with this {client?.clientType || 'client'}.
                </Typography>
              )}
            </Box>
          ) : (
            <List sx={{ p: 0 }}>
              {filteredEndClients.map((endClient, index) => {
                const clientId = endClient.id || endClient.id;
                return (
                <Box key={clientId}>
                  <ListItem
                    sx={{
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 1,
                      mb: 1,
                      cursor: 'pointer',
                      '&:hover': {
                        backgroundColor: 'action.hover'
                      },
                      backgroundColor: selectedEndClients.includes(clientId) ? 'action.selected' : 'transparent'
                    }}
                    onClick={() => handleClientToggle(clientId)}
                  >
                    <ListItemIcon>
                      <Checkbox
                        checked={selectedEndClients.includes(clientId)}
                        color="primary"
                        disableRipple
                        sx={{ pointerEvents: 'none' }}
                      />
                    </ListItemIcon>
                    
                    <Box sx={{ flex: 1, ml: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography variant="body1" fontWeight="bold">
                          {endClient.name}
                        </Typography>
                        {getStatusChip(endClient)}
                      </Box>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                        <Typography variant="body2" color="text.secondary">
                          Contact: {endClient.contactPerson || 'Not specified'}
                        </Typography>
                      </Box>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 0.5 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <EmailIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                          <Typography variant="body2" color="text.secondary">
                            {endClient.email || 'No email'}
                          </Typography>
                        </Box>
                        
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <PhoneIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                          <Typography variant="body2" color="text.secondary">
                            {endClient.phone || 'No phone'}
                          </Typography>
                        </Box>
                      </Box>
                      
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <BusinessIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                          <Typography variant="body2" color="text.secondary">
                            {endClient.industry || 'No industry'}
                          </Typography>
                        </Box>
                        
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <CalendarIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                          <Typography variant="body2" color="text.secondary">
                            Created: {formatDate(endClient.createdAt)}
                          </Typography>
                        </Box>
                      </Box>
                      
                      {endClient.address && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                          <LocationIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                          <Typography variant="body2" color="text.secondary">
                            {endClient.address}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </ListItem>
                </Box>
                );
              })}
            </List>
          )}
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
        <Button onClick={onClose} variant="outlined">
          Cancel
        </Button>
        <Button
          onClick={handleAssociateClients}
          variant="contained"
          disabled={loading || selectedEndClients.length === 0}
        >
          {loading ? 'Associating...' : `Associate Clients${selectedEndClients.length > 0 ? ` (${selectedEndClients.length})` : ''}`}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default EndClientsAssociationDialog;
