import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Breadcrumbs as MuiBreadcrumbs, Typography, Link as MuiLink } from '@mui/material';
import { Home as HomeIcon } from '@mui/icons-material';
import { useTheme } from '@mui/material/styles';

const screenMap = {
  '/dashboard': 'Dashboard',
  '/jobs': 'Jobs',
  '/jobs/create': 'Create Job',
  '/jobs/edit': 'Edit Job',
  '/applicants': 'Applicants',
  '/applicants/create': 'Create Applicant',
  '/applicants/view': 'View Applicant',
  '/applicants/edit': 'Edit Applicant',
  '/clients': 'Clients', 
  '/clients/create': 'Create Client',
  '/clients/edit': 'Edit Client',
  '/users': 'Users',
  '/users/create': 'Create User',
  '/users/edit': 'Edit User',
  '/roles': 'Roles',
  '/roles/create': 'Create Role',
  '/roles/edit': 'Edit Role',
  '/joblocations': 'Job Locations',
  '/joblocations/create': 'Create Location',
  '/joblocations/edit': 'Edit Location',
  '/jobtypes': 'Job Types',
  '/jobtypes/create': 'Create Job Type',
  '/jobtypes/edit': 'Edit Job Type',
  '/job-statuses': 'Job Statuses',
  '/profile': 'Profile',
  '/login': 'Login',
  '/register': 'Register'
};

function Breadcrumbs() {
  const location = useLocation();
  const theme = useTheme();
  
  const pathnames = location.pathname.split('/').filter(x => x);
  
  return (
    <MuiBreadcrumbs aria-label="breadcrumb" sx={{ 
      px: 2,
      py: 1,
      backgroundColor: theme.palette.grey[100],
      borderBottom: `1px solid ${theme.palette.divider}`
    }}>
      <MuiLink 
        component={Link} 
        to="/" 
        sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          color: '#2563eb', 
          textDecoration: 'none',
          '&:hover': {
            textDecoration: 'underline'
          }
        }}
      >
        <HomeIcon sx={{ mr: 0.5, fontSize: 16 }} />
        Home
      </MuiLink>
      
      {pathnames.map((name, index) => {
        const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
        const isLast = index === pathnames.length - 1;
        const displayName = screenMap[routeTo] || name.replace(/-/g, ' ');

        return isLast ? (
          <Typography key={routeTo} color="text.primary">
            {displayName}
          </Typography>
        ) : (
          <MuiLink 
            key={routeTo} 
            component={Link}
            to={routeTo}
            sx={{
              textDecoration: 'none',
              color: '#2563eb',
              '&:hover': {
                textDecoration: 'underline'
              }
            }}
          >
            {displayName}
          </MuiLink>
        );
      })}
    </MuiBreadcrumbs>
  );
}

export default Breadcrumbs;
