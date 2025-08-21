import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { usePermissions } from '../hooks/usePermissions';
import useConfirmationDialog from '../hooks/useConfirmationDialog';
import { toast } from 'react-toastify';
import { handleDeleteError } from '../utils/deleteErrorHandler';
import { CRUDListTemplate } from '../components/shared/CRUDTemplate';
import PriorityForm from '../components/PriorityForm';
import priorityService from '../services/priorityService';
import { 
  DataGrid,
  GridActionsCellItem
} from '@mui/x-data-grid';
import RoleBasedToolbar from '../components/shared/RoleBasedToolbar';
import FilterToolbar from '../components/shared/FilterToolbar';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button
} from '@mui/material';

const PriorityManagement = () => {
  const navigate = useNavigate();
  const { token, hasRole } = useAuth();
  const { hasPermission, PERMISSIONS } = usePermissions();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showDeleteConfirmation, ConfirmationDialog } = useConfirmationDialog();
  const [allPriorities, setAllPriorities] = useState([]);
  const [priorities, setPriorities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [currentPriority, setCurrentPriority] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    level: '',
    isActive: true
  });

  useEffect(() => {
    const fetchPriorities = async () => {
      try {
        if (!token) {
          throw new Error('No authentication token');
        }
        const response = await priorityService.getPriorities(token);
        console.log('Fetched priorities:', response); // Debug log
        if (!response) {
          throw new Error('Empty response from server');
        }
        const data = response.data || response || [];
        setAllPriorities(data);
        setPriorities(data);
      } catch (error) {
        console.error('Error fetching priorities:', error);
        toast.error(error.response?.data?.error || error.message || 'Failed to fetch priorities');
        if (error.response?.status === 401) {
          // Handle unauthorized error
          setPriorities([]);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchPriorities();
  }, [token]);

  // Handle edit parameter from URL
  useEffect(() => {
    const editId = searchParams.get('edit');
    if (editId && priorities.length > 0) {
      const priority = priorities.find(pri => pri.id === editId);
      if (priority) {
        setCurrentPriority(priority);
        setFormData({
          name: priority.name,
          description: priority.description,
          level: priority.level,
          isActive: priority.isActive
        });
        setShowForm(true);
        // Clear the edit parameter from URL
        setSearchParams({});
      }
    }
  }, [searchParams, priorities, setSearchParams]);

  const handleSubmit = async (priorityData) => {
    try {
      let response;
      if (currentPriority) {
        response = await priorityService.updatePriority(currentPriority.id, priorityData, token);
        toast.success('Priority updated successfully');
      } else {
        response = await priorityService.createPriority(priorityData, token);
        toast.success('Priority created successfully');
      }
      console.log('API Response:', response); // Debug log
      
      setShowForm(false);
      setCurrentPriority(null);
      
      // Refresh priorities list
      const updatedPriorities = await priorityService.getPriorities(token);
      setPriorities(updatedPriorities || []);
    } catch (error) {
      console.error('Error submitting priority:', error);
      toast.error(error.response?.data?.error || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    try {
      const confirmed = await showDeleteConfirmation(
        'Delete Priority',
        'Are you sure you want to delete this priority? This action cannot be undone.'
      );
      
      if (confirmed) {
        await priorityService.deletePriority(id, token);
        toast.success('Priority deleted successfully');
        
        // Refresh priorities list
        const updatedPriorities = await priorityService.getPriorities(token);
        const data = updatedPriorities.data || updatedPriorities || [];
        setAllPriorities(data);
        setPriorities(data);
      }
    } catch (error) {
      console.error('Error deleting priority:', error);
      handleDeleteError(error, 'priority');
    }
  };

  const columns = [
    { field: 'name', headerName: 'Name', flex: 1 },
    { field: 'description', headerName: 'Description', flex: 2 },
    { field: 'level', headerName: 'Level', flex: 0.5 },
    { field: 'isActive', headerName: 'Active', type: 'boolean', flex: 0.5 },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      width: 100,
      getActions: (params) => {
        const actions = [];

        // Add View icon if user has read permission
        if (hasPermission(PERMISSIONS.PRIORITY_READ)) {
          actions.push(
            <GridActionsCellItem
              icon={<VisibilityIcon />}
              label="View"
              onClick={() => navigate(`/priorities/view/${params.id}`)}
            />
          );
        }

        // Add Edit icon if user has write permission
        if (hasPermission(PERMISSIONS.PRIORITY_WRITE)) {
          actions.push(
            <GridActionsCellItem
              icon={<EditIcon />}
              label="Edit"
              onClick={() => {
                const priority = priorities.find(pri => pri.id === params.id);
                setCurrentPriority(priority);
                setFormData({
                  name: priority.name,
                  description: priority.description,
                  level: priority.level,
                  isActive: priority.isActive
                });
                setShowForm(true);
              }}
            />
          );
        }

        // Add Delete icon if user has delete permission
        if (hasPermission(PERMISSIONS.PRIORITY_DELETE)) {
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

  const rows = priorities.map(priority => ({
    id: priority.id,
    name: priority.name,
    description: priority.description,
    level: priority.level,
    isActive: priority.isActive
  }));

  return (
    <>
      <CRUDListTemplate
        title="Priority Management"
        hideCreate={true}
      >
        <div style={{position: 'relative'}}>
          <FilterToolbar
            onSearch={(searchText) => {
              const searchTerm = searchText.toLowerCase();
              setPriorities(allPriorities.filter(priority => 
                (priority.name?.toLowerCase() || '').includes(searchTerm) ||
                (priority.description?.toLowerCase() || '').includes(searchTerm)
              ));
            }}
            onReset={() => setPriorities(allPriorities)}
            onFilter={(filters) => {
              setPriorities(allPriorities.filter(priority => {
                const matchesActive = filters.isActive === undefined || 
                  priority.isActive === (filters.isActive === 'true');
                const matchesLevel = filters.level === undefined || 
                  priority.level.toString() === filters.level;
                return matchesActive && matchesLevel;
              }));
            }}
            filterOptions={[
              {
                field: 'isActive',
                label: 'Active Status',
                values: ['true', 'false'],
                valueLabels: ['Active', 'Inactive']
              },
              {
                field: 'level',
                label: 'Priority Level',
                values: ['1', '2', '3', '4', '5'],
                valueLabels: ['1', '2', '3', '4', '5']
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
      </CRUDListTemplate>

      {showForm && (
        <Dialog
          open={showForm}
          onClose={() => {
            setShowForm(false);
            setCurrentPriority(null);
          }}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>
            {currentPriority ? 'Edit Priority' : 'Add Priority'}
          </DialogTitle>
          <DialogContent>
            <form id="priority-form" onSubmit={(e) => {
              e.preventDefault();
              handleSubmit(formData);
            }}>
              <PriorityForm
                onChange={setFormData}
                data={formData}
              />
            </form>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowForm(false)}>Cancel</Button>
            <Button 
              type="submit"
              form="priority-form"
              variant="contained"
              color="primary"
            >
              Save
            </Button>
          </DialogActions>
        </Dialog>
      )}

      <ConfirmationDialog />
    </>
  );
};

export default PriorityManagement;
