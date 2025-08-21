import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { usePermissions } from '../hooks/usePermissions';
import useConfirmationDialog from '../hooks/useConfirmationDialog';
import { toast } from 'react-toastify';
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
import jobTypeService from '../services/jobTypeService';
import JobTypeForm from '../components/JobTypeForm';
import { handleDeleteError } from '../utils/deleteErrorHandler';

function JobTypeManagement() {
  const { hasRole, token } = useAuth();
  const navigate = useNavigate();
  const { hasPermission, PERMISSIONS } = usePermissions();
  const { showDeleteConfirmation, ConfirmationDialog } = useConfirmationDialog();
  const [allJobTypes, setAllJobTypes] = useState([]);
  const [jobTypes, setJobTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [currentJobType, setCurrentJobType] = useState(null);

  useEffect(() => {
    const fetchJobTypes = async () => {
      try {
        const res = await jobTypeService.getJobTypes(token);
        if (res.success) {
          setAllJobTypes(res.data);
          setJobTypes(res.data);
        }
        setLoading(false);
      } catch (err) {
        console.error('Error fetching job types:', err);
        setLoading(false);
      }
    };
    fetchJobTypes();
  }, [token]);

  const handleDelete = async (jobTypeId) => {
    const confirmed = await showDeleteConfirmation(
      'Delete Job Type',
      'Are you sure you want to delete this job type? This action cannot be undone.'
    );
    
    if (confirmed) {
      try {
        const result = await jobTypeService.deleteJobType(jobTypeId, token);
        
        if (result.success) {
          // Success case - update state and show success message
          setJobTypes(jobTypes.filter(jobType => jobType.id !== jobTypeId));
          setAllJobTypes(allJobTypes.filter(jobType => jobType.id !== jobTypeId));
          toast.success('Job type deleted successfully');
        } else {
          // Error case - handle the error response
          handleDeleteError(result, 'job type');
        }
      } catch (error) {
        // Handle any unexpected errors
        handleDeleteError(error, 'job type');
      }
    }
  };

  const handleSubmit = async (jobTypeData) => {
    try {
      if (currentJobType) {
        await jobTypeService.updateJobType(
          currentJobType.id, 
          jobTypeData.name, 
          jobTypeData.description, 
          jobTypeData.isActive, 
          token
        );
        toast.success('Job type updated successfully');
      } else {
        await jobTypeService.createJobType(
          jobTypeData.name, 
          jobTypeData.description, 
          jobTypeData.isActive, 
          token
        );
        toast.success('Job type created successfully');
      }
      setShowForm(false);
      setCurrentJobType(null);
      const res = await jobTypeService.getJobTypes(token);
      if (res.success) {
        setJobTypes(res.data);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Operation failed');
    }
  };

  const columns = [
    { field: 'name', headerName: 'Name', flex: 1 },
    { field: 'description', headerName: 'Description', flex: 1 },
    { 
      field: 'isActive', 
      headerName: 'Active', 
      type: 'boolean',
      flex: 1 
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      width: 100,
      getActions: (params) => {
        const actions = [];

        // Add View icon if user has read permission
        if (hasPermission(PERMISSIONS.JOBTYPE_READ)) {
          actions.push(
            <GridActionsCellItem
              icon={<VisibilityIcon />}
              label="View"
              onClick={() => navigate(`/jobtypes/view/${params.id}`)}
            />
          );
        }

        // Add Edit icon if user has write permission
        if (hasPermission(PERMISSIONS.JOBTYPE_WRITE)) {
          actions.push(
            <GridActionsCellItem
              icon={<EditIcon />}
              label="Edit"
              onClick={() => {
                setCurrentJobType(jobTypes.find(jobType => jobType.id === params.id));
                setShowForm(true);
              }}
            />
          );
        }

        // Only show delete button if user has delete permission
        if (hasPermission(PERMISSIONS.JOBTYPE_DELETE)) {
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

  const rows = jobTypes.map(jobType => ({
    id: jobType.id,
    name: jobType.name,
    description: jobType.description,
    isActive: jobType.isActive
  }));

  const canCreate = hasRole('admin') || hasRole('manager') || hasRole('hr');

  return (
    <>
      <CRUDListTemplate
        title="Job Type Management"
        createText="Create New Job Type"
        canCreate={canCreate}
        onCreate={() => {
          setCurrentJobType(null);
          setShowForm(true);
        }}
      >
      <div style={{position: 'relative'}}>
        <FilterToolbar
          onSearch={(searchText) => {
            const searchTerm = searchText.toLowerCase();
            setJobTypes(allJobTypes.filter(jobType => 
              (jobType.name?.toLowerCase() || '').includes(searchTerm) ||
              (jobType.description?.toLowerCase() || '').includes(searchTerm)
            ));
          }}
          onReset={() => setJobTypes(allJobTypes)}
          onFilter={(filters) => {
            setJobTypes(allJobTypes.filter(jobType => {
              const matchesActive = filters.isActive === undefined ||
                jobType.isActive === (filters.isActive === 'true');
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

      <JobTypeForm
        open={showForm}
        onClose={() => {
          setShowForm(false);
          setCurrentJobType(null);
        }}
        onSubmit={handleSubmit}
        jobType={currentJobType}
      />

      <ConfirmationDialog />
    </>
  );
}

export default JobTypeManagement;
