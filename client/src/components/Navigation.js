import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { usePermissions } from '../hooks/usePermissions';
import PermissionGuard from './shared/PermissionGuard';
import permissionEventService from '../services/permissionEventService';
import { 
  AppBar, 
  Toolbar, 
  Button, 
  Box, 
  IconButton, 
  Typography,
  useTheme,
  Container,
  Menu,
  MenuItem
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import WorkIcon from '@mui/icons-material/Work';
import PeopleIcon from '@mui/icons-material/People';
import PersonIcon from '@mui/icons-material/Person';
import BusinessIcon from '@mui/icons-material/Business';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LoginIcon from '@mui/icons-material/Login';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import SettingsIcon from '@mui/icons-material/Settings';
import BadgeIcon from '@mui/icons-material/Badge';

function Navigation() {
  const { user, logout } = useAuth();
  const { PERMISSIONS, hasPermission, hasAnyPermission, loading, refreshPermissions } = usePermissions();
  const location = useLocation();
  const [refreshCount, setRefreshCount] = useState(0);


  // Listen for permission refresh events
  useEffect(() => {
    const unsubscribe = permissionEventService.subscribe(() => {
      console.log('🔁 Navigation received permission refresh event - forcing re-render');
      // Only force re-render, do NOT call refreshPermissions() again
      setRefreshCount(prev => prev + 1);
    });

    return () => {
      unsubscribe();
    };
  }, []); // Empty dependency array to run only once

  // Log screen views when route changes
  useEffect(() => {
    if (user) {
      const screenMap = {
        '/dashboard': 'Dashboard',
        '/jobs': 'Job Management - List',
        '/jobs/create': 'Job Management - Create',
        '/jobs/edit': 'Job Management - Edit',
        '/clients': 'Client Management - List', 
        '/clients/create': 'Client Management - Create',
        '/clients/edit': 'Client Management - Edit',
        '/users': 'User Management - List',
        '/users/create': 'User Management - Create',
        '/users/edit': 'User Management - Edit',
        '/roles': 'Role Management - List',
        '/roles/create': 'Role Management - Create',
        '/roles/edit': 'Role Management - Edit',
        '/joblocations': 'Job Location Management - List',
        '/joblocations/create': 'Job Location Management - Create',
        '/joblocations/edit': 'Job Location Management - Edit',
        '/jobtypes': 'Job Type Management - List',
        '/jobtypes/create': 'Job Type Management - Create',
        '/jobtypes/edit': 'Job Type Management - Edit',
        '/leads': 'Leads Management - List',
        '/leads/create': 'Leads Management - Create', 
        '/leads/edit': 'Leads Management - Edit',
        '/profile': 'User Profile'
      };

      const screen = screenMap[location.pathname] || location.pathname;
      const module = screen.split(' - ')[0];
    }
  }, [location, user]);
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState(null);
  const [usersMenuAnchor, setUsersMenuAnchor] = useState(null);
  const [mastersMenuAnchor, setMastersMenuAnchor] = useState(null);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleUsersMenuOpen = (event) => {
    setUsersMenuAnchor(event.currentTarget);
  };

  const handleUsersMenuClose = () => {
    setUsersMenuAnchor(null);
  };

  const handleMastersMenuOpen = (event) => {
    setMastersMenuAnchor(event.currentTarget);
  };

  const handleMastersMenuClose = () => {
    setMastersMenuAnchor(null);
  };

  return (
    <AppBar position="static">
      <Container maxWidth="xl">
        <Toolbar sx={{ px: { xs: 0 } }}>
          <Typography 
            variant="h6" 
            component={Link} 
            to="/" 
            sx={{ 
              mr: 4, 
              fontWeight: 700, 
              color: theme.palette.primary.main,
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            Talent Flow
          </Typography>
          <Box sx={{ flexGrow: 1, display: 'flex', gap: 1 }}>
            {user ? (
              <>
                <Button
                  component={Link}
                  to="/dashboard"
                  color="inherit"
                  startIcon={<DashboardIcon />}
                  sx={{
                    backgroundColor: location.pathname === '/dashboard' ? 
                      theme.palette.primary.light : 'inherit',
                    color: location.pathname === '/dashboard' ? 
                      theme.palette.primary.contrastText : 'inherit',
                    '&:hover': {
                      backgroundColor: theme.palette.primary.light,
                      color: theme.palette.primary.contrastText
                    }
                  }}
                >
                  Dashboard
                </Button>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    component={Link}
                    to="/jobs"
                    color="inherit"
                    startIcon={<WorkIcon />}
                    sx={{
                      backgroundColor: location.pathname.startsWith('/jobs') ? 
                        theme.palette.primary.light : 'inherit',
                      color: location.pathname.startsWith('/jobs') ? 
                        theme.palette.primary.contrastText : 'inherit',
                      '&:hover': {
                        backgroundColor: theme.palette.primary.light,
                        color: theme.palette.primary.contrastText
                      }
                    }}
                  >
                    Jobs
                  </Button>
                  <Button
                    component={Link}
                    to="/applicants"
                    color="inherit"
                    startIcon={<PersonIcon />}
                    sx={{
                      backgroundColor: location.pathname.startsWith('/applicants') ? 
                        theme.palette.primary.light : 'inherit',
                      color: location.pathname.startsWith('/applicants') ? 
                        theme.palette.primary.contrastText : 'inherit',
                      '&:hover': {
                        backgroundColor: theme.palette.primary.light,
                        color: theme.palette.primary.contrastText
                      }
                    }}
                  >
                    Applicants
                  </Button>
                </Box>
                <PermissionGuard 
                  permissions={[PERMISSIONS.CLIENT_READ, PERMISSIONS.CLIENT_WRITE]} 
                  operator="OR"
                >
                  <Button
                    component={Link}
                    to="/clients"
                    color="inherit"
                    startIcon={<BusinessIcon />}
                  sx={{
                    backgroundColor: location.pathname.startsWith('/clients') ? 
                      theme.palette.primary.light : 'inherit',
                    color: location.pathname.startsWith('/clients') ? 
                      theme.palette.primary.contrastText : 'inherit',
                    '&:hover': {
                      backgroundColor: theme.palette.primary.light,
                      color: theme.palette.primary.contrastText
                    }
                  }}
                  >
                    Clients
                  </Button>
                </PermissionGuard>
                <PermissionGuard 
                  permissions={[PERMISSIONS.LEAD_READ, PERMISSIONS.LEAD_WRITE]} 
                  operator="OR"
                >
                  <Button
                    component={Link}
                    to="/leads"
                    color="inherit"
                    startIcon={<BusinessIcon />}
                    sx={{
                      backgroundColor: location.pathname.startsWith('/leads') ? 
                        theme.palette.primary.light : 'inherit',
                      color: location.pathname.startsWith('/leads') ? 
                        theme.palette.primary.contrastText : 'inherit',
                      '&:hover': {
                        backgroundColor: theme.palette.primary.light,
                        color: theme.palette.primary.contrastText
                      }
                    }}
                  >
                    Leads
                  </Button>
                </PermissionGuard>
                <PermissionGuard 
                  permissions={[PERMISSIONS.USER_READ, PERMISSIONS.ROLE_READ]} 
                  operator="OR"
                >
                  <Button
                    color="inherit"
                    startIcon={<PeopleIcon />}
                    onClick={handleUsersMenuOpen}
                    aria-haspopup="true"
                    aria-controls="users-menu"
                    sx={{
                      backgroundColor: location.pathname.startsWith('/users') || 
                        location.pathname.startsWith('/roles') ? 
                        theme.palette.primary.light : 'inherit',
                      color: location.pathname.startsWith('/users') || 
                        location.pathname.startsWith('/roles') ? 
                        theme.palette.primary.contrastText : 'inherit',
                      '&:hover': {
                        backgroundColor: theme.palette.primary.light,
                        color: theme.palette.primary.contrastText
                      }
                    }}
                  >
                    Users
                  </Button>
                </PermissionGuard>
                <Menu
                  anchorEl={usersMenuAnchor}
                  open={Boolean(usersMenuAnchor)}
                  onClose={handleUsersMenuClose}
                  keepMounted
                  id="users-menu"
                >
                  <PermissionGuard permissions={[PERMISSIONS.USER_READ]}>
                    <MenuItem 
                      component={Link} 
                      to="/users" 
                      onClick={handleUsersMenuClose}
                      sx={{ 
                        minWidth: 180,
                        fontFamily: theme.typography.fontFamily,
                        fontSize: '0.875rem',
                        backgroundColor: location.pathname.startsWith('/users') ? 
                          theme.palette.primary.light : 'inherit',
                        color: location.pathname.startsWith('/users') ? 
                          theme.palette.primary.contrastText : 'inherit',
                        '&:hover': {
                          backgroundColor: theme.palette.primary.light,
                          color: theme.palette.primary.contrastText
                        }
                      }}
                    >
                      User Management
                    </MenuItem>
                  </PermissionGuard>
                  <PermissionGuard permissions={[PERMISSIONS.ROLE_READ]}>
                    <MenuItem 
                      component={Link} 
                      to="/roles" 
                      onClick={handleUsersMenuClose}
                      sx={{ 
                        minWidth: 180,
                        fontFamily: theme.typography.fontFamily,
                        fontSize: '0.875rem',
                        backgroundColor: location.pathname.startsWith('/roles') ? 
                          theme.palette.primary.light : 'inherit',
                        color: location.pathname.startsWith('/roles') ? 
                          theme.palette.primary.contrastText : 'inherit',
                        '&:hover': {
                          backgroundColor: theme.palette.primary.light,
                          color: theme.palette.primary.contrastText
                        }
                      }}
                    >
                      Role Management
                    </MenuItem>
                  </PermissionGuard>
                </Menu>
                <Button
                  color="inherit"
                  startIcon={<SettingsIcon />}
                  onClick={handleMastersMenuOpen}
                  aria-haspopup="true"
                  aria-controls="masters-menu"
                  sx={{
                    backgroundColor: location.pathname.startsWith('/job-statuses') || 
                      location.pathname.startsWith('/jobtypes') || 
                      location.pathname.startsWith('/joblocations') ||
                      location.pathname.startsWith('/currencies') ||
                      location.pathname.startsWith('/payratetypes') ||
                      location.pathname.startsWith('/priorities') ||
                      location.pathname.startsWith('/work-statuses') ? 
                      theme.palette.primary.light : 'inherit',
                    color: location.pathname.startsWith('/job-statuses') || 
                      location.pathname.startsWith('/jobtypes') || 
                      location.pathname.startsWith('/joblocations') ||
                      location.pathname.startsWith('/currencies') ||
                      location.pathname.startsWith('/payratetypes') ||
                      location.pathname.startsWith('/priorities') ||
                      location.pathname.startsWith('/work-statuses') ? 
                      theme.palette.primary.contrastText : 'inherit',
                    '&:hover': {
                      backgroundColor: theme.palette.primary.light,
                      color: theme.palette.primary.contrastText
                    }
                  }}
                >
                  Configuration
                </Button>
                <Menu
                  anchorEl={mastersMenuAnchor}
                  open={Boolean(mastersMenuAnchor)}
                  onClose={handleMastersMenuClose}
                  keepMounted
                  id="masters-menu"
                >
                  <Typography variant="subtitle2" sx={{ 
                    px: 2, 
                    pt: 1, 
                    pb: 0.5, 
                    color: 'text.secondary',
                    borderBottom: `1px solid ${theme.palette.divider}`,
                    width: '100%',
                    textAlign: 'center'
                  }}>
                    Job Settings
                  </Typography>
                  <MenuItem 
                    component={Link} 
                    to="/job-statuses" 
                    onClick={handleMastersMenuClose}
                    sx={{ 
                      minWidth: 200,
                      pl: 3,
                      fontFamily: theme.typography.fontFamily,
                      fontSize: '0.875rem',
                      backgroundColor: location.pathname.startsWith('/job-statuses') ? 
                        theme.palette.primary.light : 'inherit',
                      color: location.pathname.startsWith('/job-statuses') ? 
                        theme.palette.primary.contrastText : 'inherit',
                      '&:hover': {
                        backgroundColor: theme.palette.primary.light,
                        color: theme.palette.primary.contrastText
                      }
                    }}
                  >
                    Statuses
                  </MenuItem>
                  <MenuItem 
                    component={Link} 
                    to="/jobtypes" 
                    onClick={handleMastersMenuClose}
                    sx={{ 
                      minWidth: 200,
                      pl: 3,
                      fontFamily: theme.typography.fontFamily,
                      fontSize: '0.875rem',
                      backgroundColor: location.pathname.startsWith('/jobtypes') ? 
                        theme.palette.primary.light : 'inherit',
                      color: location.pathname.startsWith('/jobtypes') ? 
                        theme.palette.primary.contrastText : 'inherit',
                      '&:hover': {
                        backgroundColor: theme.palette.primary.light,
                        color: theme.palette.primary.contrastText
                      }
                    }}
                  >
                    Types
                  </MenuItem>
                  <MenuItem 
                    component={Link} 
                    to="/joblocations" 
                    onClick={handleMastersMenuClose}
                    sx={{ 
                      minWidth: 200,
                      pl: 3,
                      fontFamily: theme.typography.fontFamily,
                      fontSize: '0.875rem',
                      backgroundColor: location.pathname.startsWith('/joblocations') ? 
                        theme.palette.primary.light : 'inherit',
                      color: location.pathname.startsWith('/joblocations') ? 
                        theme.palette.primary.contrastText : 'inherit',
                      '&:hover': {
                        backgroundColor: theme.palette.primary.light,
                        color: theme.palette.primary.contrastText
                      }
                    }}
                  >
                    Locations
                  </MenuItem>
                  <MenuItem 
                    component={Link} 
                    to="/currencies" 
                    onClick={handleMastersMenuClose}
                    sx={{ 
                      minWidth: 200,
                      pl: 3,
                      fontFamily: theme.typography.fontFamily,
                      fontSize: '0.875rem',
                      backgroundColor: location.pathname.startsWith('/currencies') ? 
                        theme.palette.primary.light : 'inherit',
                      color: location.pathname.startsWith('/currencies') ? 
                        theme.palette.primary.contrastText : 'inherit',
                      '&:hover': {
                        backgroundColor: theme.palette.primary.light,
                        color: theme.palette.primary.contrastText
                      }
                    }}
                  >
                    Currencies
                  </MenuItem>
                  <MenuItem 
                    component={Link} 
                    to="/payratetypes"
                    onClick={handleMastersMenuClose}
                    sx={{ 
                      minWidth: 200,
                      pl: 3,
                      fontFamily: theme.typography.fontFamily,
                      fontSize: '0.875rem',
                      backgroundColor: location.pathname.startsWith('/payratetypes') ? 
                        theme.palette.primary.light : 'inherit',
                      color: location.pathname.startsWith('/payratetypes') ? 
                        theme.palette.primary.contrastText : 'inherit',
                      '&:hover': {
                        backgroundColor: theme.palette.primary.light,
                        color: theme.palette.primary.contrastText
                      }
                    }}
                  >
                    Pay Rate Types
                  </MenuItem>
                  <MenuItem 
                    component={Link} 
                    to="/priorities"
                    onClick={handleMastersMenuClose}
                    sx={{ 
                      minWidth: 200,
                      pl: 3,
                      fontFamily: theme.typography.fontFamily,
                      fontSize: '0.875rem',
                      backgroundColor: location.pathname.startsWith('/priorities') ? 
                        theme.palette.primary.light : 'inherit',
                      color: location.pathname.startsWith('/priorities') ? 
                        theme.palette.primary.contrastText : 'inherit',
                      '&:hover': {
                        backgroundColor: theme.palette.primary.light,
                        color: theme.palette.primary.contrastText
                      }
                    }}
                  >
                    Priorities
                  </MenuItem>
                  <MenuItem 
                    component={Link} 
                    to="/work-statuses"
                    onClick={handleMastersMenuClose}
                    sx={{ 
                      minWidth: 200,
                      pl: 3,
                      fontFamily: theme.typography.fontFamily,
                      fontSize: '0.875rem',
                      backgroundColor: location.pathname.startsWith('/work-statuses') ? 
                        theme.palette.primary.light : 'inherit',
                      color: location.pathname.startsWith('/work-statuses') ? 
                        theme.palette.primary.contrastText : 'inherit',
                      '&:hover': {
                        backgroundColor: theme.palette.primary.light,
                        color: theme.palette.primary.contrastText
                      }
                    }}
                  >
                    Work Statuses
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <>
                <Button
                  component={Link}
                  to="/login"
                  color="inherit"
                  startIcon={<LoginIcon />}
                >
                  Login
                </Button>
                <Button
                  component={Link}
                  to="/register"
                  color="inherit"
                  startIcon={<HowToRegIcon />}
                >
                  Register
                </Button>
              </>
            )}
          </Box>
          {user && (
            <>
              <Box sx={{ display: 'flex', alignItems: 'center', mr: 1 }}>
                <Typography variant="body2" sx={{ color: 'inherit', fontWeight: 500, mr: 1 }}>
                  {user?.name || user?.email}
                </Typography>
                <Box 
                  onClick={handleMenuOpen}
                  sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    backgroundColor: 'rgba(0, 0, 0, 0.3)',
                    borderRadius: '16px',
                    px: 1.5,
                    py: 0.75,
                    mr: 1,
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      backgroundColor: 'rgba(0, 0, 0, 0.5)',
                      transform: 'scale(1.05)'
                    }
                  }}
                  aria-label="profile-menu"
                  role="button"
                >
                  <BadgeIcon sx={{ 
                    fontSize: '1rem', 
                    color: '#FFF',
                    mr: 0.75 
                  }} />
                  <Typography variant="caption" sx={{ 
                    color: '#FFF',
                    fontWeight: 600,
                    fontSize: '0.8rem',
                    textShadow: '0 1px 2px rgba(0,0,0,0.5)'
                  }}>
                    {user?.role || 'Account Manager'}
                  </Typography>
                </Box>
              </Box>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
                keepMounted
                PaperProps={{
                  sx: {
                    width: 280,
                    p: 1
                  }
                }}
              >
                <Box sx={{ p: 2, borderBottom: '1px solid rgba(0, 0, 0, 0.12)' }}>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {user?.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {user?.email}
                  </Typography>
                  <Typography variant="caption" color="primary.main">
                    {user?.roles?.join(', ')}
                  </Typography>
                </Box>
                <MenuItem 
                  component={Link} 
                  to="/profile" 
                  onClick={handleMenuClose}
                  sx={{ 
                    mt: 1,
                    fontFamily: theme.typography.fontFamily,
                    fontSize: '0.875rem',
                    backgroundColor: location.pathname === '/profile' ? 
                      theme.palette.primary.light : 'inherit',
                    color: location.pathname === '/profile' ? 
                      theme.palette.primary.contrastText : 'inherit',
                    '&:hover': {
                      backgroundColor: theme.palette.primary.light,
                      color: theme.palette.primary.contrastText
                    }
                  }}
                >
                  Profile Settings
                </MenuItem>
                <MenuItem 
                  onClick={() => {
                    handleMenuClose();
                    logout();
                  }}
                  sx={{ 
                    fontFamily: theme.typography.fontFamily,
                    fontSize: '0.875rem',
                    '&:hover': {
                      backgroundColor: theme.palette.error.light,
                      color: theme.palette.error.contrastText
                    }
                  }}
                >
                  Logout
                </MenuItem>
              </Menu>
            </>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
}

export default Navigation;
