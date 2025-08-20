import React from 'react';
import PropTypes from 'prop-types';
import { Box } from '@mui/material';

const FourColumnBlock = ({ children, sx = {} }) => {
  return (
    <Box 
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        width: '100%',
        ...sx
      }}
    >
      {React.Children.map(children, (child, index) => (
        <Box 
          key={index}
          sx={{
            width: { xs: '100%', md: '25%' },
            p: 2
          }}
        >
          {child}
        </Box>
      ))}
    </Box>
  );
};

FourColumnBlock.propTypes = {
  children: PropTypes.node.isRequired,
  sx: PropTypes.object
};

export default FourColumnBlock;
