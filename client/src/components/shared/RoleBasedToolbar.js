import React from 'react';
import { useAuth } from '../../context/authContext';
import { 
  GridToolbar,
  GridToolbarContainer,
  GridToolbarQuickFilter
} from '@mui/x-data-grid';
import { Box } from '@mui/material';

const RoleBasedToolbar = (props) => {
  console.log('RoleBasedToolbar component mounted with props:', props);
  const { hasRole, user } = useAuth();
  console.log('Current user roles:', user?.roles);
  console.log('hasRole("admin"):', hasRole('admin'));
  console.log('hasRole("hiring_manager"):', hasRole('hiring_manager'));

  if (hasRole('admin') || hasRole('hiring_manager')) {
    console.log('Rendering full toolbar for privileged user');
    return (
      <GridToolbarContainer sx={{ 
        backgroundColor: 'yellow', // Highlight for visibility
        border: '2px solid red',
        padding: '8px'
      }}>
        <GridToolbar {...props} />
      </GridToolbarContainer>
    );
  }

  console.log('Rendering basic search for normal user');
  return (
    <GridToolbarContainer sx={{ 
      visibility: 'visible !important',
      backgroundColor: 'lightblue', // Highlight for visibility
      border: '2px solid blue',
      padding: '8px'
    }}>
      <Box sx={{ 
        p: 1, 
        width: '100%',
        borderBottom: '1px solid rgba(224, 224, 224, 1)'
      }}>
        <GridToolbarQuickFilter 
          placeholder="Search..."
          sx={{ 
            width: 300,
            '& .MuiInput-root': {
              padding: '8px 12px',
              backgroundColor: 'white'
            }
          }}
        />
      </Box>
    </GridToolbarContainer>
  );
};

export default RoleBasedToolbar;
