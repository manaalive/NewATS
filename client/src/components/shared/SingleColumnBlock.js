import React from 'react';
import PropTypes from 'prop-types';
import { Box } from '@mui/material';

const SingleColumnBlock = ({ children }) => {
  return (
    <Box 
      sx={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        maxWidth: '100%',
        p: 3,
        mb: 3,
        backgroundColor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1,
        boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.05)'
      }}
    >
      {children}
    </Box>
  );
};

SingleColumnBlock.propTypes = {
  children: PropTypes.node.isRequired
};

export default SingleColumnBlock;
