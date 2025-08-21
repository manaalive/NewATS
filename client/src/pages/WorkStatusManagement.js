import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { usePermissions } from '../hooks/usePermissions';
import { toast } from 'react-toastify';
import workStatusService from '../services/workStatusService';
import WorkStatusForm from '../components/WorkStatusForm';
import { CRUDListTemplate } from '../components/shared/CRUDTemplate';
import { 
  DataGrid,
  GridActionsCellItem
} from '@mui/x-data-grid';
import RoleBasedToolbar from '../components/shared/RoleBasedToolbar';
import FilterToolbar from '../components/shared/FilterToolbar';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import useConfirmationDialog from '../hooks/useConfirmationDialog';
import { handleDeleteError } from '../utils/deleteErrorHandler';

const WorkStatusManagement = () => {
  const navigate = useNavigate();
  const { hasRole, token } = useAuth();
  const { hasPermission, PERMISSIONS } = usePermissions();
  const [allWorkStatuses, setAllWorkStatuses] = useState([]);
  const [workStatuses, setWorkStatuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [currentWorkStatus, setCurrentWorkStatus] = useState(null);
  const { showDeleteConfirmation, ConfirmationDialog } = useConfirmationDialog();

  useEffect(() => {
    const fetchWorkStatuses = async () => {
      try {
        const response = await workStatusService.getWorkStatuses(token);
        if (response.success) {
          const data = response.data || [];
          setAllWorkStatuses(data);
          setWorkStatuses(data);
        } else {
          toast.error(response.message || 'Failed to fetch work statuses');
        }
      } catch (error) {
        toast.error('Failed to fetch work statuses');
      } finally {
        setLoading(false);
      }
    };

    fetchWorkStatuses();
  }, [token]);

  const canCreate = hasRole('admin') || hasRole('recruiter') || hasRole('hr');

  const handleDelete = async (id) => {
    const workStatus = workStatuses.find(status => status.id === id);
    const confirmed = await showDeleteConfirmation(
      'Delete Work Status',
      `Are you sure you want to delete "${workStatus?.name}"? This action cannot be undone.`
    );
    
    if (confirmed) {
      try {
        const result = await workStatusService.deleteWorkStatus(id, token);
        
        if (result.success) {
          toast.success('Work status deleted successfully');
          setWorkStatuses(workStatuses.filter(status => status.id !== id));
          setAllWorkStatuses(allWorkStatuses.filter(status => status.id !== id));
        } else {
          handleDeleteError(result, 'work status');
        }
      } catch (error) {
        handleDeleteError(error, 'work status');
      }
    }
  };

  const handleSubmit = async (workStatusData) => {
    try {
      let result;
      if (currentWorkStatus) {
        result = await workStatusService.updateWorkStatus(
          currentWorkStatus.id, 
          workStatusData.name, 
          workStatusData.description, 
          workStatusData.isActive, 
          token
        );
        if (result.success) {
          toast.success('Work status updated successfully');
        } else {
          toast.error(result.message || 'Update failed');
          return;
        }
      } else {
        result = await workStatusService.createWorkStatus(
          workStatusData.name, 
          workStatusData.description, 
          workStatusData.isActive, 
          token
        );
        if (result.success) {
          toast.success('Work status created successfully');
        } else {
          toast.error(result.message || 'Create failed');
          return;
        }
      }
      
      setShowForm(false);
      setCurrentWorkStatus(null);
      
      // Refresh the list
      const response = await workStatusService.getWorkStatuses(token);
      if (response.success) {
        setWorkStatuses(response.data || []);
        setAllWorkStatuses(response.data || []);
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Operation failed');
    }
  };

  const columns = [
    { field: 'name', headerName: 'Name', flex: 1 },
    { field: 'description', headerName: 'Description', flex: 2 },
    { 
      field: 'isActive', 
      headerName: 'Active', 
      type: 'boolean',
      editable: true,
      flex: 0.5
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      width: 100,
      getActions: (params) => {
        const actions = [];

        // Add View icon if user has read permission
        if (hasPermission(PERMISSIONS.WORKSTATUS_READ)) {
          actions.push(
            <GridActionsCellItem
              icon={<VisibilityIcon />}
              label="View"
              onClick={() => navigate(`/work-statuses/view/${params.id}`)}
            />
          );
        }

        // Add Edit icon if user has write permission
        if (hasPermission(PERMISSIONS.WORKSTATUS_WRITE)) {
          actions.push(
            <GridActionsCellItem
              icon={<EditIcon />}
              label="Edit"
              onClick={() => {
                setCurrentWorkStatus(workStatuses.find(status => status.id === params.id));
                setShowForm(true);
              }}
            />
          );
        }

        // Add Delete icon if user has delete permission
        if (hasPermission(PERMISSIONS.WORKSTATUS_DELETE)) {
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

  const rows = workStatuses.map(status => ({
    id: status.id,
    name: status.name,
    description: status.description,
    isActive: status.isActive
  }));

  const handleToggleActive = async (statusId, isActive) => {
    try {
      const status = workStatuses.find(s => s.id === statusId);
      const result = await workStatusService.updateWorkStatus(
        statusId, 
        status.name, 
        status.description, 
        isActive, 
        token
      );
      
      if (result.success) {
        setWorkStatuses(workStatuses.map(status => 
          status.id === statusId ? {...status, isActive} : status
        ));
        setAllWorkStatuses(allWorkStatuses.map(status => 
          status.id === statusId ? {...status, isActive} : status
        ));
        toast.success('Work status updated');
      } else {
        toast.error(result.message || 'Failed to update work status');
      }
    } catch (err) {
      toast.error('Failed to update work status');
    }
  };

  const processRowUpdate = (newRow) => {
    handleToggleActive(newRow.id, newRow.isActive);
    return newRow;
  };

  return (
    <>
      <CRUDListTemplate
        title="Work Status Management"
        createText="Add Work Status"
        canCreate={canCreate}
        onCreate={() => {
          setCurrentWorkStatus(null);
          setShowForm(true);
        }}
      >
        <div style={{position: 'relative'}}>
          <FilterToolbar
            onSearch={(searchText) => {
              const searchTerm = searchText.toLowerCase();
              setWorkStatuses(allWorkStatuses.filter(status => 
                (status.name?.toLowerCase() || '').includes(searchTerm) ||
                (status.description?.toLowerCase() || '').includes(searchTerm)
              ));
            }}
            onReset={() => setWorkStatuses(allWorkStatuses)}
            onFilter={(filters) => {
              setWorkStatuses(allWorkStatuses.filter(status => {
                if (filters.isActive === undefined) return true;
                return status.isActive === (filters.isActive === 'true');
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
          processRowUpdate={processRowUpdate}
          onProcessRowUpdateError={(error) => console.error(error)}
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

      <WorkStatusForm
        open={showForm}
        onClose={() => {
          setShowForm(false);
          setCurrentWorkStatus(null);
        }}
        onSubmit={handleSubmit}
        workStatus={currentWorkStatus}
      />
      
      <ConfirmationDialog />
    </>
  );
};

export default WorkStatusManagement;
