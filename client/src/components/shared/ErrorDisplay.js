import { Alert, AlertTitle, Box } from '@mui/material';
import PropTypes from 'prop-types';

function ErrorDisplay({ error, title, severity, sx }) {
  if (!error) return null;

  return (
    <Box sx={{ mb: 2, ...sx }}>
      <Alert severity={severity || 'error'}>
        {title && <AlertTitle>{title}</AlertTitle>}
        {typeof error === 'string' ? error : (
          <Box component="ul" sx={{ pl: 2, m: 0 }}>
            {Object.entries(error).map(([key, value]) => (
              <li key={key}>{value}</li>
            ))}
          </Box>
        )}
      </Alert>
    </Box>
  );
}

ErrorDisplay.propTypes = {
  error: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.object,
    PropTypes.array
  ]),
  title: PropTypes.string,
  severity: PropTypes.oneOf(['error', 'warning', 'info', 'success']),
  sx: PropTypes.object
};

export default ErrorDisplay;
