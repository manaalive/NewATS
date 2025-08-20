import { useState, useEffect } from 'react';
import { useAuth } from '../context/authContext';
import { usePermissions, PermissionGuard } from '../hooks/usePermissions';
import permissionEventService from '../services/permissionEventService';
import axios from 'axios';
import { toast } from 'react-toastify';
import { CRUDListTemplate } from '../components/shared/CRUDTemplate';
import RoleForm from '../components/RoleForm';
import useConfirmationDialog from '../hooks/useConfirmationDialog';
import { handleDeleteError } from '../utils/deleteErrorHandler';
import { 
  DataGrid,
  GridActionsCellItem
} from '@mui/x-data-grid';
import RoleBasedToolbar from '../components/shared/RoleBasedToolbar';
import FilterToolbar from '../components/shared/FilterToolbar';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SecurityIcon from '@mui/icons-material/Security';
import { 
  Box, 
  Chip, 
  Tooltip, 
  Typography
} from '@mui/material';

function RolesManagement() {
  const { user, hasRole } = useAuth();
  const { 
    canViewRoles, 
    canManageRoles, 
    hasPermission, 
    PERMISSIONS,
    loading: permissionsLoading 
  } = usePermissions();
  
  const [allRoles, setAllRoles] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [currentRole, setCurrentRole] = useState(null);
  const { showDeleteConfirmation, ConfirmationDialog } = useConfirmationDialog();

  useEffect(() => {
    if (canViewRoles() || hasPermission(PERMISSIONS.ROLE_READ)) {
      const fetchRoles = async () => {
        try {
          const res = await axios.get('/api/roles');
          console.log('Roles fetched:', res.data);
          const roleData = Array.isArray(res.data.data) ? res.data.data : [];
          setAllRoles(roleData);
          setRoles(roleData);
          setLoading(false);
        } catch (err) {
          console.error('Error fetching roles:', err);
          toast.error('Failed to load roles');
          setRoles([]);
          setLoading(false);
        }
      };
      fetchRoles();
    } else {
      setLoading(false);
    }
  }, [user, canViewRoles, hasPermission, PERMISSIONS.ROLE_READ]);

  // Show loading while permissions are being loaded
  if (permissionsLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography>Loading permissions...</Typography>
      </Box>
    );
  }

  // Check if user has permission to view roles - use permission-based check
  if (!canViewRoles() && !hasPermission(PERMISSIONS.ROLE_READ)) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography variant="h6" color="error">
          You don't have permission to view role management
        </Typography>
      </Box>
    );
  }

  const handleDeleteClick = async (roleId) => {
    const role = roles.find(r => (r.id || r.id) === roleId);
    const confirmed = await showDeleteConfirmation(
      'Delete Role',
      `Are you sure you want to delete the role "${role?.name}"? This action cannot be undone.`
    );
    
    if (confirmed) {
      try {
        await axios.delete(`/api/roles/${roleId}`);
        setRoles(roles.filter(r => (r.id || r.id) !== roleId));
        setAllRoles(allRoles.filter(r => (r.id || r.id) !== roleId));
        toast.success('Role deleted successfully');
      } catch (error) {
        handleDeleteError(error, 'role');
      }
    }
  };

  const columns = [
    { 
      field: 'name', 
      headerName: 'Role Name', 
      flex: 1,
      renderCell: (params) => (
        <Box display="flex" alignItems="center" gap={1}>
          <SecurityIcon fontSize="small" color="action" />
          <Typography variant="body2" fontWeight="medium">
            {params.value}
          </Typography>
        </Box>
      )
    },
    { field: 'description', headerName: 'Description', flex: 1.5 },
    { 
      field: 'permissions', 
      headerName: 'Permissions', 
      flex: 2,
      renderCell: (params) => {
        const permissions = params.row.permissions || [];
        const displayCount = 3;
        const visiblePermissions = permissions.slice(0, displayCount);
        const remainingCount = permissions.length - displayCount;
        
        return (
          <Box display="flex" flexWrap="wrap" gap={0.5}>
            {visiblePermissions.map((permission, index) => (
              <Chip
                key={index}
                label={permission}
                size="small"
                variant="outlined"
                color="primary"
                sx={{ fontSize: '0.75rem' }}
              />
            ))}
            {remainingCount > 0 && (
              <Tooltip title={permissions.slice(displayCount).join(', ')}>
                <Chip
                  label={`+${remainingCount} more`}
                  size="small"
                  variant="filled"
                  color="secondary"
                  sx={{ fontSize: '0.75rem' }}
                />
              </Tooltip>
            )}
          </Box>
        );
      }
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      width: 120,
      getActions: (params) => {
        const actions = [];
        
        // Edit action - requires role:write permission
        if (hasPermission(PERMISSIONS.ROLE_WRITE)) {
          actions.push(
            <GridActionsCellItem
              icon={<EditIcon />}
              label="Edit"
              onClick={() => {
                setCurrentRole(roles.find(role => (role.id || role.id) === params.id));
                setShowForm(true);
              }}
            />
          );
        }

        // Delete action - requires role:delete permission
        if (hasPermission(PERMISSIONS.ROLE_DELETE)) {
          actions.push(
            <GridActionsCellItem
              icon={<DeleteIcon />}
              label="Delete"
              onClick={() => handleDeleteClick(params.id)}
            />
          );
        }

        return actions;
      },
    },
  ];

  const rows = Array.isArray(roles) ? roles.map(role => ({
    id: role.id || role.id, // Handle both PostgreSQL (id) and MongoDB (_id)
    name: role.name,
    description: role.description || '',
    permissions: role.permissions || []
  })) : [];

  return (
    <>
      <CRUDListTemplate
        title="Roles Management"
        createText="Create New Role"
        canCreate={hasPermission(PERMISSIONS.ROLE_WRITE)}
        onCreate={() => {
          setCurrentRole(null);
          setShowForm(true);
        }}
      >
      <div style={{position: 'relative'}}>
        <FilterToolbar
          onSearch={(searchText) => {
            const searchTerm = searchText.toLowerCase();
            setRoles(allRoles.filter(role => 
              (role.name?.toLowerCase() || '').includes(searchTerm) ||
              (role.description?.toLowerCase() || '').includes(searchTerm) ||
              (role.permissions?.join(' ')?.toLowerCase() || '').includes(searchTerm)
            ));
          }}
          onReset={() => setRoles(allRoles)}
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

      <RoleForm
        open={showForm}
        onClose={() => {
          setShowForm(false);
          setCurrentRole(null);
        }}
        onSubmit={async (roleData, setSubmitting) => {
          setSubmitting(true);
          try {
            let response;
            if (currentRole) {
              const roleId = currentRole.id || currentRole.id;
              response = await axios.put(`/api/roles/${roleId}`, roleData);
              toast.success('Role updated successfully');
              
              // Update roles list with fresh data from response
              if (response.data?.data?.role) {
                setRoles(allRoles.map(role => 
                  (role.id || role.id) === (response.data.data.role.id || response.data.data.role.id) 
                    ? response.data.data.role 
                    : role
                ));
              }
            } else {
              response = await axios.post('/api/roles', roleData);
              toast.success('Role created successfully');
              
              // Add new role to the list
              if (response.data?.data?.role) {
                setRoles([...allRoles, response.data.data.role]);
              }
            }

            // Permission sync is handled by the server automatically
            console.log('✅ Role update completed - server handles permission sync');
            
            setShowForm(false);
            setCurrentRole(null);
          } catch (err) {
            console.error('Error saving role:', err);
            toast.error(err.response?.data?.message || 'Operation failed');
          } finally {
            setSubmitting(false);
          }
        }}
        role={currentRole}
      />

      <ConfirmationDialog />
    </>
  );
}

export default RolesManagement;
