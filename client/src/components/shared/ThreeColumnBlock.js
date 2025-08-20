import React from 'react';
import PropTypes from 'prop-types';
import { Box } from '@mui/material';

const ThreeColumnBlock = ({ children, sx = {} }) => {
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
            width: { xs: '100%', md: '33.33%' },
            p: 2
          }}
        >
          {child}
        </Box>
      ))}
    </Box>
  );
};

ThreeColumnBlock.propTypes = {
  children: PropTypes.node.isRequired,
  sx: PropTypes.object
};

export default ThreeColumnBlock;
