import { Box, Typography, Button } from '@mui/material';
import PropTypes from 'prop-types';

function EmptyState({ 
  icon,
  title, 
  description,
  actionText,
  onAction,
  sx
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        p: 4,
        ...sx
      }}
    >
      {icon && (
        <Box sx={{ fontSize: 72, color: 'text.secondary', mb: 2 }}>
          {icon}
        </Box>
      )}
      <Typography variant="h6" gutterBottom>
        {title}
      </Typography>
      {description && (
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          {description}
        </Typography>
      )}
      {actionText && onAction && (
        <Button 
          variant="contained" 
          onClick={onAction}
          sx={{ mt: 2 }}
        >
          {actionText}
        </Button>
      )}
    </Box>
  );
}

EmptyState.propTypes = {
  icon: PropTypes.node,
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  actionText: PropTypes.string,
  onAction: PropTypes.func,
  sx: PropTypes.object
};

export default EmptyState;
