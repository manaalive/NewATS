import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControlLabel,
  Switch,
  Chip,
  Alert,
  Autocomplete,
  TextField
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';
import axios from 'axios';
import { toast } from 'react-toastify';

function EndClientsManager({ client, onUpdate }) {
  const [endClients, setEndClients] = useState([]);
  const [availableEndClients, setAvailableEndClients] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedEndClient, setSelectedEndClient] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (client && client.endClients) {
      setEndClients(client.endClients);
    }
  }, [client]);

  useEffect(() => {
    fetchAvailableEndClients();
  }, []);

  const fetchAvailableEndClients = async () => {
    try {
      console.log('Fetching available end clients...');
      const response = await axios.get('/api/clients/available-end-clients');
      console.log('Available end clients response:', response.data);
      setAvailableEndClients(response.data.data || []);
    } catch (err) {
      console.error('Error fetching available end clients:', err);
      toast.error('Failed to load available end clients');
      setAvailableEndClients([]);
    }
  };

  const handleOpenDialog = () => {
    setSelectedEndClient(null);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedEndClient(null);
  };

  const handleAddEndClient = async () => {
    if (!selectedEndClient) {
      toast.error('Please select an end client');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(
        `/api/clients/${client.id}/endclients`,
        { clientId: selectedEndClient.id }
      );
      
      // Update local state
      setEndClients(prev => [...prev, response.data.data]);
      
      toast.success('End client added successfully');
      
      // Notify parent component of update
      if (onUpdate) {
        onUpdate();
      }
      
      handleCloseDialog();
    } catch (err) {
      console.error('Error adding end client:', err);
      const errorMessage = err.response?.data?.error || 'Failed to add end client';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (endClientId, isActive) => {
    try {
      await axios.put(
        `/api/clients/${client.id}/endclients/${endClientId}`,
        { isActive }
      );
      
      // Update local state
      setEndClients(prev => prev.map(ec => 
        ec.id === endClientId ? { ...ec, isActive } : ec
      ));
      
      toast.success(`End client ${isActive ? 'activated' : 'deactivated'} successfully`);
      
      // Notify parent component of update
      if (onUpdate) {
        onUpdate();
      }
    } catch (err) {
      console.error('Error updating end client status:', err);
      const errorMessage = err.response?.data?.error || 'Failed to update end client status';
      toast.error(errorMessage);
    }
  };

  const handleDelete = async (endClientId) => {
    if (!window.confirm('Are you sure you want to remove this end client association?')) {
      return;
    }

    try {
      await axios.delete(`/api/clients/${client.id}/endclients/${endClientId}`);
      
      // Update local state
      setEndClients(prev => prev.filter(ec => ec.id !== endClientId));
      
      toast.success('End client association removed successfully');
      
      // Notify parent component of update
      if (onUpdate) {
        onUpdate();
      }
    } catch (err) {
      console.error('Error removing end client:', err);
      const errorMessage = err.response?.data?.error || 'Failed to remove end client';
      toast.error(errorMessage);
    }
  };

  // Don't show for End Client type
  if (!client || client.clientType === 'End Client') {
    return null;
  }

  // Show message for non-SI/MSP clients
  if (client.clientType !== 'SI' && client.clientType !== 'MSP') {
    return (
      <Box sx={{ mt: 3 }}>
        <Typography variant="h6" gutterBottom>
          End Clients
        </Typography>
        <Alert severity="info">
          Only SI (System Integrator) and MSP (Managed Service Provider) client types can have associated end clients.
        </Alert>
      </Box>
    );
  }

  // Filter out already associated end clients from available options
  const getAvailableOptions = () => {
    const associatedClientIds = endClients.map(ec => ec.client?.id || ec.client);
    const filtered = availableEndClients.filter(client => !associatedClientIds.includes(client.id));
    
    console.log('Debug - Available End Clients:', availableEndClients.length);
    console.log('Debug - Associated Client IDs:', associatedClientIds);
    console.log('Debug - Filtered Available Options:', filtered.length);
    console.log('Debug - Current endClients:', endClients);
    
    return filtered;
  };

  return (
    <Box sx={{ mt: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">
          Associated End Clients ({endClients.length})
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={handleOpenDialog}
          disabled={getAvailableOptions().length === 0}
          sx={{
            backgroundColor: '#1976d2',
            color: 'white',
            '&:hover': {
              backgroundColor: '#1565c0',
              color: 'white'
            },
            '&:disabled': {
              backgroundColor: '#e0e0e0',
              color: '#9e9e9e'
            }
          }}
        >
          Add End Client ({getAvailableOptions().length} available)
        </Button>
      </Box>

      {endClients.length === 0 ? (
        <Box>
          <Alert severity="info" sx={{ mb: 2 }}>
            No end clients associated yet. 
            {getAvailableOptions().length > 0 
              ? ' Click "Add End Client" to associate existing end clients.'
              : ' You need to create End Client records first before you can associate them.'
            }
          </Alert>
          {getAvailableOptions().length === 0 && (
            <Alert severity="warning">
              <Typography variant="body2" fontWeight="bold" gutterBottom>
                No End Client records found in the system.
              </Typography>
              <Typography variant="body2">
                To associate End Clients with this {client.clientType}:
              </Typography>
              <Typography variant="body2" component="ol" sx={{ mt: 1, pl: 2 }}>
                1. Go to Client Management<br/>
                2. Create new clients with Client Type = "End Client"<br/>
                3. Return here to associate them with this {client.clientType}
              </Typography>
            </Alert>
          )}
        </Box>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Contact Person</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Phone</TableCell>
                <TableCell>Industry</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Associated</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {endClients.map((endClient) => (
                <TableRow key={endClient.id}>
                  <TableCell>
                    <Typography variant="body2" fontWeight="bold">
                      {endClient.client?.name || 'Unknown'}
                    </Typography>
                  </TableCell>
                  <TableCell>{endClient.client?.contactPerson || '-'}</TableCell>
                  <TableCell>{endClient.client?.email || '-'}</TableCell>
                  <TableCell>{endClient.client?.phone || '-'}</TableCell>
                  <TableCell>{endClient.client?.industry || '-'}</TableCell>
                  <TableCell>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={endClient.isActive}
                          onChange={(e) => handleToggleActive(endClient.id, e.target.checked)}
                          size="small"
                        />
                      }
                      label={endClient.isActive ? 'Active' : 'Inactive'}
                      labelPlacement="start"
                    />
                  </TableCell>
                  <TableCell>
                    {endClient.addedAt ? new Date(endClient.addedAt).toLocaleDateString() : '-'}
                  </TableCell>
                  <TableCell>
                    <IconButton
                      size="small"
                      onClick={() => handleDelete(endClient.id)}
                      color="error"
                      title="Remove association"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {getAvailableOptions().length === 0 && endClients.length > 0 && (
        <Alert severity="info" sx={{ mt: 2 }}>
          All available end clients are already associated with this {client.clientType}.
        </Alert>
      )}

      {/* Add End Client Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          Add End Client Association
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Select an existing End Client to associate with this {client.clientType}. 
              The same End Client can be associated with multiple SI/MSP clients.
            </Typography>
            
            <Autocomplete
              options={getAvailableOptions()}
              getOptionLabel={(option) => `${option.name} (${option.industry})`}
              value={selectedEndClient}
              onChange={(event, newValue) => setSelectedEndClient(newValue)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Select End Client"
                  variant="outlined"
                  fullWidth
                  helperText="Choose from existing End Client records"
                />
              )}
              renderOption={(props, option) => (
                <Box component="li" {...props}>
                  <Box>
                    <Typography variant="body1" fontWeight="bold">
                      {option.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {option.industry} • {option.email || 'No email'} • {option.contactPerson || 'No contact person'}
                    </Typography>
                  </Box>
                </Box>
              )}
              noOptionsText="No available end clients found"
            />

            {getAvailableOptions().length === 0 && (
              <Alert severity="warning" sx={{ mt: 2 }}>
                No end clients available. Either all existing end clients are already associated, 
                or no End Client records exist in the system. Create End Client records first.
              </Alert>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>
            Cancel
          </Button>
          <Button
            onClick={handleAddEndClient}
            variant="contained"
            disabled={loading || !selectedEndClient}
          >
            {loading ? 'Adding...' : 'Add Association'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default EndClientsManager;
