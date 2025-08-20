import { useState, useEffect } from 'react';
import { useAuth } from '../context/authContext';
import { usePermissions, PermissionGuard } from '../hooks/usePermissions';
import axios from 'axios';
import { toast } from 'react-toastify';
import { CRUDListTemplate } from '../components/shared/CRUDTemplate';
import useConfirmationDialog from '../hooks/useConfirmationDialog';
import { handleDeleteError } from '../utils/deleteErrorHandler';
import { 
  DataGrid,
  GridActionsCellItem,
  GridToolbarContainer,
  GridToolbarExport,
  GridToolbarFilterButton,
  GridToolbarDensitySelector
} from '@mui/x-data-grid';
import RoleBasedToolbar from '../components/shared/RoleBasedToolbar';
import FilterToolbar from '../components/shared/FilterToolbar';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PersonIcon from '@mui/icons-material/Person';
import SecurityIcon from '@mui/icons-material/Security';
import ToggleOnIcon from '@mui/icons-material/ToggleOn';
import ToggleOffIcon from '@mui/icons-material/ToggleOff';
import UserForm from '../components/UserForm';
import { 
  Box, 
  Chip, 
  Tooltip, 
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Typography
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';

function UserManagement() {
  const { user, hasRole, token } = useAuth();
  const { 
    canViewAllUsers, 
    canManageUsers, 
    hasPermission, 
    PERMISSIONS,
    isAdmin,
    loading: permissionsLoading 
  } = usePermissions();
  
  const [allUsers, setAllUsers] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [actionMenuAnchor, setActionMenuAnchor] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const { showDeleteConfirmation, ConfirmationDialog } = useConfirmationDialog();

  useEffect(() => {
    if ((hasRole('admin') || hasRole('Super User') || hasRole('hiring_manager')) && token) {
      const fetchUsers = async () => {
        try {
          const res = await axios.get('/api/users', {
            headers: { Authorization: `Bearer ${token}` }
          });
          console.log('Users fetched:', res.data);
          const userData = Array.isArray(res.data.data) ? res.data.data : [];
          setAllUsers(userData);
          setUsers(userData);
          setLoading(false);
        } catch (err) {
          console.error('Error fetching users:', err);
          toast.error('Failed to load users');
          setUsers([]);
          setLoading(false);
        }
      };
      fetchUsers();
    } else {
      setLoading(false);
    }
  }, [user, hasRole, token]);

  // Show loading while permissions are being loaded
  if (permissionsLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography>Loading permissions...</Typography>
      </Box>
    );
  }

  // Check if user has permission to view users - use simple role check like Navigation
  if (!hasRole('admin') && !hasRole('Super User') && !hasRole('hiring_manager')) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography variant="h6" color="error">
          You don't have permission to view user management
        </Typography>
      </Box>
    );
  }

  const handleDeleteClick = async (userId) => {
    const user = users.find(u => (u.id || u.id) === userId);
    const confirmed = await showDeleteConfirmation(
      'Delete User',
      `Are you sure you want to delete "${user?.name}" (${user?.email})? This action cannot be undone.`
    );
    
    if (confirmed) {
      try {
        await axios.delete(`/api/users/${userId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setUsers(users.filter(u => (u.id || u.id) !== userId));
        setAllUsers(allUsers.filter(u => (u.id || u.id) !== userId));
        toast.success('User deleted successfully');
      } catch (error) {
        handleDeleteError(error, 'user');
      }
    }
  };

  const handleSubmit = async (userData) => {
    try {
      console.log('=== FRONTEND SUBMIT START ===');
      console.log('Current user:', currentUser);
      console.log('User data being submitted:', userData);
      
      if (currentUser) {
        const userId = currentUser.id || currentUser.id;
        console.log('Updating existing user with ID:', userId);
        const response = await axios.put(`/api/users/${userId}`, userData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Update response:', response.data);
        toast.success('User updated successfully');
      } else {
        console.log('Creating new user');
        const response = await axios.post('/api/users', userData, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Create response:', response.data);
        toast.success('User created successfully');
      }
      
      setShowForm(false);
      setCurrentUser(null);
      
      // Refresh users list
      console.log('Refreshing users list...');
      const endpoint = hasPermission(PERMISSIONS.USER_READ_ALL) 
        ? '/api/users' 
        : '/api/users/hierarchy';
      const res = await axios.get(endpoint, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('Refreshed users:', res.data);
      setUsers(Array.isArray(res.data.data) ? res.data.data : []);
      setAllUsers(Array.isArray(res.data.data) ? res.data.data : []);
      console.log('=== FRONTEND SUBMIT END ===');
    } catch (err) {
      console.error('Error in handleSubmit:', err);
      console.error('Error details:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status
      });
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleToggleUserStatus = async (userId) => {
    try {
      await axios.put(`/api/users/${userId}/toggle-status`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('User status updated successfully');
      // Refresh users list
      const res = await axios.get('/api/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(Array.isArray(res.data.data) ? res.data.data : []);
      setAllUsers(Array.isArray(res.data.data) ? res.data.data : []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user status');
    }
  };

  const handleActionMenuClick = (event, user) => {
    setActionMenuAnchor(event.currentTarget);
    setSelectedUser(user);
  };

  const handleActionMenuClose = () => {
    setActionMenuAnchor(null);
    setSelectedUser(null);
  };

  const columns = [
    { 
      field: 'name', 
      headerName: 'Name', 
      flex: 1,
      renderCell: (params) => (
        <Box display="flex" alignItems="center" gap={1}>
          <PersonIcon fontSize="small" color="action" />
          {params.value}
        </Box>
      )
    },
    { field: 'email', headerName: 'Email', flex: 1 },
    { 
      field: 'role', 
      headerName: 'Role', 
      flex: 1,
      renderCell: (params) => (
        <Chip 
          label={params.value} 
          size="small" 
          color={params.value === 'admin' ? 'error' : 'primary'}
          variant="outlined"
        />
      )
    },
    {
      field: 'isActive',
      headerName: 'Status',
      width: 100,
      renderCell: (params) => (
        <Chip
          label={params.value ? 'Active' : 'Inactive'}
          size="small"
          color={params.value ? 'success' : 'default'}
          variant="filled"
        />
      )
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      width: 120,
      getActions: (params) => {
        const actions = [];
        
        // Edit action - requires user:write permission
        if (hasPermission(PERMISSIONS.USER_WRITE)) {
          actions.push(
            <GridActionsCellItem
              icon={<EditIcon />}
              label="Edit"
              onClick={() => {
                setCurrentUser(users.find(user => (user.id || user.id) === params.id));
                setShowForm(true);
              }}
            />
          );
        }

        // Delete action - requires user:delete permission
        if (hasPermission(PERMISSIONS.USER_DELETE)) {
          actions.push(
            <GridActionsCellItem
              icon={<DeleteIcon />}
              label="Delete"
              onClick={() => handleDeleteClick(params.id)}
            />
          );
        }

        // More actions menu
        actions.push(
          <GridActionsCellItem
            icon={<MoreVertIcon />}
            label="More"
            onClick={(event) => handleActionMenuClick(event, users.find(u => (u.id || u.id) === params.id))}
          />
        );

        return actions;
      },
    },
  ];

  const rows = Array.isArray(users) ? users.map(user => ({
    id: user.id || user.id, // Handle both PostgreSQL (id) and MongoDB (_id)
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive !== false // Default to true if not specified
  })) : [];

  return (
    <>
      <CRUDListTemplate
        title="User Management"
        createText="Create New User"
        canCreate={hasPermission(PERMISSIONS.USER_WRITE)}
        onCreate={() => {
          console.log('Create user button clicked');
          setCurrentUser(null);
          setShowForm(true);
        }}
      >
      <div style={{position: 'relative'}}>
        <FilterToolbar
          onSearch={(searchText) => {
            const searchTerm = searchText.toLowerCase();
            setUsers(allUsers.filter(user => 
              (user.name?.toLowerCase() || '').includes(searchTerm) ||
              (user.email?.toLowerCase() || '').includes(searchTerm) ||
              (user.role?.toLowerCase() || '').includes(searchTerm)
            ));
          }}
          onReset={() => setUsers(allUsers)}
          onFilter={(filters) => {
            setUsers(allUsers.filter(user => {
              const matchesRole = !filters.role || user.role === filters.role;
              return matchesRole;
            }));
          }}
          filterOptions={[
            {
              field: 'role',
              label: 'User Role',
              values: ['admin', 'recruiter', 'manager', 'client']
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

      <UserForm
        open={showForm}
        onClose={() => {
          setShowForm(false);
          setCurrentUser(null);
        }}
        onSubmit={handleSubmit}
        user={currentUser}
      />

      <ConfirmationDialog />

      {/* Action Menu */}
      <Menu
        anchorEl={actionMenuAnchor}
        open={Boolean(actionMenuAnchor)}
        onClose={handleActionMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        {/* View Permissions */}
        <PermissionGuard permission={PERMISSIONS.PERMISSIONS_MANAGE} fallback={null}>
          <MenuItem onClick={() => {
            // Navigate to user permissions view
            const userId = selectedUser?.id || selectedUser?.id;
            window.open(`/users/${userId}/permissions`, '_blank');
            handleActionMenuClose();
          }}>
            <ListItemIcon>
              <SecurityIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>View Permissions</ListItemText>
          </MenuItem>
        </PermissionGuard>

        {/* Toggle Status */}
        <PermissionGuard permission={PERMISSIONS.USER_WRITE} fallback={null}>
          <MenuItem onClick={() => {
            if (selectedUser) {
              const userId = selectedUser.id || selectedUser.id;
              handleToggleUserStatus(userId);
            }
            handleActionMenuClose();
          }}>
            <ListItemIcon>
              {selectedUser?.isActive ? 
                <ToggleOffIcon fontSize="small" /> : 
                <ToggleOnIcon fontSize="small" />
              }
            </ListItemIcon>
            <ListItemText>
              {selectedUser?.isActive ? 'Deactivate' : 'Activate'} User
            </ListItemText>
          </MenuItem>
        </PermissionGuard>

        {/* View Subordinates */}
        <PermissionGuard permission={[PERMISSIONS.USER_READ_SUBORDINATES, PERMISSIONS.USER_READ_ALL]} operator="OR" fallback={null}>
          <MenuItem onClick={async () => {
            try {
              const userId = selectedUser.id || selectedUser.id;
              const res = await axios.get(`/api/users/${userId}/subordinates`, {
                headers: { Authorization: `Bearer ${token}` }
              });
              if (res.data.count > 0) {
                toast.info(`${selectedUser.name} has ${res.data.count} subordinate(s)`);
              } else {
                toast.info(`${selectedUser.name} has no subordinates`);
              }
            } catch (err) {
              toast.error('Failed to load subordinates');
            }
            handleActionMenuClose();
          }}>
            <ListItemIcon>
              <PersonIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText>View Subordinates</ListItemText>
          </MenuItem>
        </PermissionGuard>
      </Menu>
    </>
  );
}

export default UserManagement;
