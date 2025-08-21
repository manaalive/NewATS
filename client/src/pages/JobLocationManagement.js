import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { usePermissions } from '../hooks/usePermissions';
import useConfirmationDialog from '../hooks/useConfirmationDialog';
import { toast } from 'react-toastify';
import { handleDeleteError } from '../utils/deleteErrorHandler';
import locationService from '../services/locationService';
import JobLocationForm from '../components/JobLocationForm';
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

const JobLocationManagement = () => {
  const { hasRole } = useAuth();
  const { hasPermission, PERMISSIONS } = usePermissions();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showDeleteConfirmation, ConfirmationDialog } = useConfirmationDialog();
  const [allLocations, setAllLocations] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        console.log('Fetching locations...');
        const response = await locationService.getAllLocations();
        console.log('API Response:', response);
        setAllLocations(response.data || []);
        setLocations(response.data || []);
      } catch (error) {
        console.error('Fetch error:', error);
        toast.error('Failed to fetch locations');
      } finally {
        setLoading(false);
      }
    };

    fetchLocations();
  }, []);

  // Handle edit parameter from URL
  useEffect(() => {
    const editId = searchParams.get('edit');
    if (editId && locations.length > 0) {
      const location = locations.find(loc => loc.id === editId);
      if (location) {
        setCurrentLocation(location);
        setShowForm(true);
        // Clear the edit parameter from URL
        setSearchParams({});
      }
    }
  }, [searchParams, locations, setSearchParams]);

  const canCreate = hasRole('admin') || hasRole('manager') || hasRole('hr');

  const handleDelete = async (id) => {
    try {
      const confirmed = await showDeleteConfirmation(
        'Delete Job Location',
        'Are you sure you want to delete this job location? This action cannot be undone.'
      );
      
      if (confirmed) {
        await locationService.deleteLocation(id);
        toast.success('Location deleted successfully');
        setLocations(locations.filter(loc => loc.id !== id));
      }
    } catch (error) {
      console.error('Error deleting location:', error);
      handleDeleteError(error, 'job location');
    }
  };

  const handleSubmit = async (locationData) => {
    try {
      if (currentLocation) {
        await locationService.updateLocation(currentLocation.id, locationData);
        toast.success('Location updated successfully');
      } else {
        await locationService.createLocation(locationData);
        toast.success('Location created successfully');
      }
      setShowForm(false);
      setCurrentLocation(null);
      const response = await locationService.getAllLocations();
      setAllLocations(response.data || []);
      setLocations(response.data || []);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Operation failed');
    }
  };

  const columns = [
    { field: 'name', headerName: 'Location Name', flex: 2 },
    { field: 'city', headerName: 'City', flex: 1 },
    { field: 'state', headerName: 'State', flex: 1 },
    { field: 'country', headerName: 'Country', flex: 1 },
    { 
      field: 'isRemote', 
      headerName: 'Remote', 
      type: 'boolean',
      flex: 0.5
    },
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
        if (hasPermission(PERMISSIONS.JOBLOCATION_READ)) {
          actions.push(
            <GridActionsCellItem
              icon={<VisibilityIcon />}
              label="View"
              onClick={() => navigate(`/joblocations/view/${params.id}`)}
            />
          );
        }

        // Add Edit icon if user has write permission
        if (hasPermission(PERMISSIONS.JOBLOCATION_WRITE)) {
          actions.push(
            <GridActionsCellItem
              icon={<EditIcon />}
              label="Edit"
              onClick={() => {
                setCurrentLocation(locations.find(loc => loc.id === params.id));
                setShowForm(true);
              }}
            />
          );
        }

        // Only show delete button if user has delete permission
        if (hasPermission(PERMISSIONS.JOBLOCATION_DELETE)) {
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

  const rows = locations.map(location => ({
    id: location.id,
    name: location.name,
    city: location.city,
    state: location.state,
    country: location.country,
    isRemote: location.isRemote,
    isActive: location.isActive
  }));

  const handleToggleActive = async (locationId, isActive) => {
    try {
      await locationService.updateLocation(locationId, { isActive });
      setLocations(locations.map(location => 
        location.id === locationId ? {...location, isActive} : location
      ));
      toast.success('Location status updated');
    } catch (err) {
      toast.error('Failed to update location status');
      console.error('Error toggling location active status:', err);
    }
  };

  const processRowUpdate = (newRow) => {
    handleToggleActive(newRow.id, newRow.isActive);
    return newRow;
  };

  return (
    <>
      <CRUDListTemplate
        title="Job Location Management"
        createText="Add Job Location"
        canCreate={canCreate}
        onCreate={() => {
          setCurrentLocation(null);
          setShowForm(true);
        }}
      >
      <div style={{position: 'relative'}}>
        <FilterToolbar
          onSearch={(searchText) => {
            const searchTerm = searchText.toLowerCase();
            setLocations(allLocations.filter(location => 
              (location.name?.toLowerCase() || '').includes(searchTerm) ||
              (location.city?.toLowerCase() || '').includes(searchTerm) ||
              (location.state?.toLowerCase() || '').includes(searchTerm) ||
              (location.country?.toLowerCase() || '').includes(searchTerm)
            ));
          }}
          onReset={() => setLocations(allLocations)}
          onFilter={(filters) => {
            setLocations(allLocations.filter(location => {
              const matchesActive = filters.isActive === undefined || 
                location.isActive === (filters.isActive === 'true');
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

      <JobLocationForm
        open={showForm}
        onClose={() => {
          setShowForm(false);
          setCurrentLocation(null);
        }}
        onSubmit={handleSubmit}
        location={currentLocation}
      />

      <ConfirmationDialog />
    </>
  );
};

export default JobLocationManagement;
