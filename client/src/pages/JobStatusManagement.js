import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { usePermissions } from '../hooks/usePermissions';
import useConfirmationDialog from '../hooks/useConfirmationDialog';
import { toast } from 'react-toastify';
import { CRUDListTemplate } from '../components/shared/CRUDTemplate';
import { handleDeleteError } from '../utils/deleteErrorHandler';
import jobStatusService from '../services/jobStatusService';

// Material-UI Components
import { 
  DataGrid,
  GridActionsCellItem
} from '@mui/x-data-grid';
import RoleBasedToolbar from '../components/shared/RoleBasedToolbar';
import FilterToolbar from '../components/shared/FilterToolbar';
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Snackbar,
  Alert,
  FormControlLabel,
  Checkbox
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';

function JobStatusManagement() {
  const { token } = useAuth();
  const { hasPermission, PERMISSIONS } = usePermissions();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showDeleteConfirmation, ConfirmationDialog } = useConfirmationDialog();
  const [allJobStatuses, setAllJobStatuses] = useState([]);
  const [jobStatuses, setJobStatuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [currentStatus, setCurrentStatus] = useState({
    name: '',
    description: '',
    isActive: true
  });

  const fetchJobStatuses = useCallback(async () => {
    try {
      setLoading(true);
      const response = await jobStatusService.getJobStatuses(token);
      console.log('=== FULL API RESPONSE ===');
      console.log('Response object:', response);
      console.log('Response.data:', response.data);
      console.log('Response.data.data:', response.data?.data);
      
      // Handle both direct array response and wrapped response formats
      const data = Array.isArray(response.data) ? 
        response.data : 
        (response.data?.data || []);
      
      console.log('=== PROCESSED DATA ===');
      console.log('Data array:', data);
      console.log('Data length:', data.length);
      
      if (data.length > 0) {
        console.log('First item:', data[0]);
        console.log('First item keys:', Object.keys(data[0]));
      }
      
      const processedData = data.map((item, index) => {
        console.log(`Processing item ${index}:`, item);
        return {
          ...item,
          isActive: Boolean(item.isActive)
        };
      });
      
      console.log('=== FINAL PROCESSED DATA ===');
      console.log('Processed data:', processedData);
      
      setAllJobStatuses(processedData);
      setJobStatuses(processedData);
    } catch (err) {
      setError('Failed to fetch job statuses');
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchJobStatuses();
    }
  }, [token, fetchJobStatuses]);

  // Handle edit parameter from URL
  useEffect(() => {
    const editId = searchParams.get('edit');
    if (editId && jobStatuses.length > 0) {
      const status = jobStatuses.find(s => s.id === editId);
      if (status) {
        handleOpenDialog(status);
        // Clear the edit parameter from URL
        setSearchParams({});
      }
    }
  }, [searchParams, jobStatuses, setSearchParams]);

  const handleCreate = async () => {
    try {
      // Check if name already exists
      const exists = jobStatuses.some(
        status => status.name.toLowerCase() === currentStatus.name.toLowerCase()
      );
      
      if (exists) {
        setError('A job status with this name already exists');
        return;
      }

      console.log('Creating job status with isActive:', currentStatus.isActive);
      const response = await jobStatusService.createJobStatus(
        currentStatus.name,
        currentStatus.description,
        currentStatus.isActive,
        token
      );
      console.log('Create response:', response);
      if (response.success) {
        setSuccess('Job status created successfully');
        await fetchJobStatuses();
        handleCloseDialog();
      } else {
        setError(response.message || 'Failed to create job status');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create job status');
      console.error(err);
    }
  };

  const handleUpdate = async (id) => {
    try {
      console.log('Updating job status with ID:', id);
      console.log('Update data:', {
        name: currentStatus.name,
        description: currentStatus.description,
        isActive: currentStatus.isActive
      });
      
      const response = await jobStatusService.updateJobStatus(
        id,
        currentStatus.name,
        currentStatus.description,
        currentStatus.isActive,
        token
      );
      
      console.log('Update response:', response);
      if (response.success) {
        setSuccess('Job status updated successfully');
        await fetchJobStatuses();
        handleCloseDialog();
      } else {
        setError(response.message || 'Failed to update job status');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update job status');
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      const confirmed = await showDeleteConfirmation(
        'Delete Job Status',
        'Are you sure you want to delete this job status? This action cannot be undone.'
      );
      
      if (confirmed) {
        const response = await jobStatusService.deleteJobStatus(id, token);
        if (response.success) {
          toast.success('Job status deleted successfully');
          await fetchJobStatuses();
        } else {
          toast.error(response.message || 'Failed to delete job status');
        }
      }
    } catch (err) {
      console.error('Error deleting job status:', err);
      handleDeleteError(err, 'job status');
    }
  };

  const handleOpenDialog = (status = null) => {
    console.log('Opening dialog with status:', status);
    if (status) {
      const statusWithId = {
        id: status.id,
        name: status.name,
        description: status.description,
        isActive: status.isActive
      };
      console.log('Setting currentStatus:', statusWithId);
      setCurrentStatus(statusWithId);
    } else {
      setCurrentStatus({
        name: '',
        description: '',
        isActive: true
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleCloseSnackbar = () => {
    setError(null);
    setSuccess(null);
  };

  if (loading) {
    return <CircularProgress />;
  }

  const columns = [
    { field: 'name', headerName: 'Name', flex: 1 },
    { field: 'description', headerName: 'Description', flex: 1 },
    { 
      field: 'isActive', 
      headerName: 'Active', 
      flex: 1,
      type: 'boolean',
      valueFormatter: (params) => params.value ? 'Yes' : 'No',
      renderCell: (params) => {
        const value = params.row.isActive;
        console.log('Rendering cell with value:', value);
        return value ? 'Yes' : 'No';
      }
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      width: 100,
      getActions: (params) => {
        const actions = [];

        // Add View icon if user has read permission
        if (hasPermission(PERMISSIONS.JOBSTATUS_READ)) {
          actions.push(
            <GridActionsCellItem
              icon={<VisibilityIcon />}
              label="View"
              onClick={() => navigate(`/job-statuses/view/${params.id}`)}
            />
          );
        }

        // Add Edit icon if user has write permission
        if (hasPermission(PERMISSIONS.JOBSTATUS_WRITE)) {
          actions.push(
            <GridActionsCellItem
              icon={<EditIcon />}
              label="Edit"
              onClick={() => handleOpenDialog(params.row)}
            />
          );
        }

        // Only show delete button if user has delete permission
        if (hasPermission(PERMISSIONS.JOBSTATUS_DELETE)) {
          actions.push(
            <GridActionsCellItem
              icon={<DeleteIcon />}
              label="Delete"
              onClick={() => handleDelete(params.id)}
            />
          );
        }

        return actions;
      },
    },
  ];

  const rows = jobStatuses.map((status, index) => {
    console.log('Mapping status:', status);
    const rowId = status.id || status.id || `temp-${index}`;
    console.log('Row ID:', rowId);
    return {
      id: rowId,
      name: status.name,
      description: status.description,
      isActive: status.isActive
    };
  });

  return (
    <CRUDListTemplate
      title="Job Status Management"
      createText="Create New Status"
      canCreate={true}
      onCreate={() => handleOpenDialog()}
    >
      <div style={{position: 'relative'}}>
        <FilterToolbar
          onSearch={(searchText) => {
            const searchTerm = searchText.toLowerCase();
            setJobStatuses(allJobStatuses.filter(status => 
              (status.name?.toLowerCase() || '').includes(searchTerm) ||
              (status.description?.toLowerCase() || '').includes(searchTerm)
            ));
          }}
          onReset={() => setJobStatuses(allJobStatuses)}
          onFilter={(filters) => {
            setJobStatuses(allJobStatuses.filter(status => {
              const matchesActive = filters.isActive === undefined || 
                status.isActive === (filters.isActive === 'true');
              return matchesActive;
            }));
          }}
          filterOptions={[
            {
              field: 'isActive',
              label: 'Active Status',
              values: ['true', 'false'],
              valueLabels: ['Active', 'Inactive']
            }
          ]}
        />
        <DataGrid
        rows={rows}
        columns={columns}
        loading={loading}
        autoHeight
        pageSize={10}
        rowsPerPageOptions={[10]}
        components={{ Toolbar: RoleBasedToolbar }}
        getRowId={(row) => {
          console.log('getRowId called with row:', row);
          return row.id || row.id || `fallback-${Math.random()}`;
        }}
        sx={{
          '& .MuiDataGrid-toolbarContainer': {
            visibility: 'visible !important',
            padding: '16px',
            borderBottom: '1px solid rgba(224, 224, 224, 1)',
            backgroundColor: '#f5f5f5'
          }
        }}
      />
      </div>

      <Dialog open={openDialog} onClose={handleCloseDialog}>
        <DialogTitle>
          {currentStatus.id ? 'Edit Job Status' : 'Create New Job Status'}
        </DialogTitle>
        <DialogContent>
          <TextField
            label="Name"
            fullWidth
            margin="normal"
            value={currentStatus.name}
            onChange={(e) => setCurrentStatus({
              ...currentStatus,
              name: e.target.value
            })}
          />
          <TextField
            label="Description"
            fullWidth
            margin="normal"
            multiline
            rows={3}
            value={currentStatus.description}
            onChange={(e) => setCurrentStatus({
              ...currentStatus,
              description: e.target.value
            })}
          />
          <Box sx={{ mt: 2 }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={Boolean(currentStatus.isActive)}
                  onChange={(e) => {
                    console.log('Toggle changed:', e.target.checked);
                    setCurrentStatus(prev => ({
                      ...prev,
                      isActive: e.target.checked
                    }));
                  }}
                  color="primary"
                />
              }
              label="Active Status"
              labelPlacement="end"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          {currentStatus.id ? (
            <Button 
              onClick={() => handleUpdate(currentStatus.id)}
              variant="contained"
            >
              Update
            </Button>
          ) : (
            <Button 
              onClick={handleCreate}
              variant="contained"
            >
              Create
            </Button>
          )}
        </DialogActions>
      </Dialog>

      <ConfirmationDialog />

      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
      >
        <Alert severity="error" onClose={handleCloseSnackbar}>
          {error}
        </Alert>
      </Snackbar>

      <Snackbar
        open={!!success}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
      >
        <Alert severity="success" onClose={handleCloseSnackbar}>
          {success}
        </Alert>
      </Snackbar>
    </CRUDListTemplate>
  );
}

export default JobStatusManagement;
