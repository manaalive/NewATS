import { createTheme } from '@mui/material/styles';

// Talent Flow Theme
const theme = createTheme({
  palette: {
    primary: {
      light: '#4dabf5',
      main: '#2196f3',  // Modern blue - professional yet approachable
      dark: '#1769aa',
      contrastText: '#fff',
    },
    secondary: {
      light: '#33eb91',
      main: '#00c853',  // Success green - positive hiring experience
      dark: '#009624',
      contrastText: '#fff',
    },
    error: {
      main: '#f44336',  // For validation errors and alerts
    },
    warning: {
      main: '#ff9800',  // For "On Hold" job status
    },
    info: {
      main: '#03a9f4',  // For informational elements
    },
    success: {
      main: '#4caf50',  // For "Open" job status
    },
    background: {
      default: '#f7f8fc',  // A cooler, lighter background
      paper: '#ffffff',
    },
    text: {
      primary: '#2c3e50',  // Darker text for better readability
      secondary: '#546e7a',
    },
    divider: 'rgba(0, 0, 0, 0.08)',  // Subtle dividers
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 600,
      letterSpacing: '-0.01562em',
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 600,
      letterSpacing: '-0.00833em',
    },
    h3: {
      fontSize: '1.75rem',
      fontWeight: 600,
      letterSpacing: '0em',
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 600,
      letterSpacing: '0.00735em',
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 600,
      letterSpacing: '0em',
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 600,
      letterSpacing: '0.0075em',
    },
    subtitle1: {
      fontSize: '1rem',
      fontWeight: 500,
      letterSpacing: '0.00938em',
    },
    button: {
      textTransform: 'none',  // More modern look without all-caps
      fontWeight: 500,
    }
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)',
          backgroundColor: '#ffffff',
          color: '#2c3e50',  // Dark text on light background for better readability
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          borderRadius: 8,
          padding: '8px 16px',
        },
        contained: {
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)',
          '&:hover': {
            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
          },
        },
      },
      variants: [
        {
          props: { variant: 'contained', color: 'primary' },
          style: {
            backgroundColor: '#2196f3', // Solid blue
            '&:hover': {
              backgroundColor: '#1769aa',
            },
          },
        },
        {
          props: { variant: 'outlined' },
          style: {
            borderColor: '#e0e0e0',
            color: '#2c3e50',
            '&:hover': {
              backgroundColor: 'rgba(0, 0, 0, 0.04)',
              borderColor: '#bdbdbd',
            },
          },
        },
      ],
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
          overflow: 'hidden',
        },
      },
    },
    MuiCardHeader: {
      styleOverrides: {
        root: {
          padding: '16px 24px',
          backgroundColor: 'rgba(33, 150, 243, 0.02)',
        },
        title: {
          fontSize: '1.25rem',
          fontWeight: 600,
        },
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: {
          padding: '24px',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
            backgroundColor: '#f8f9fa', // Light gray background for inputs
            '& fieldset': {
              borderColor: 'transparent', // Hide border by default
            },
            '&:hover fieldset': {
              borderColor: 'rgba(0, 0, 0, 0.23)', // Show border on hover
            },
            '&.Mui-focused fieldset': {
              borderWidth: 1,
              borderColor: '#2196f3', // Primary color border on focus
            },
          },
          '& .MuiInputLabel-root': {
            fontWeight: 500,
          }
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 6,
        },
      },
    },
    MuiDataGrid: {
      styleOverrides: {
        root: {
          border: 'none',
          '& .MuiDataGrid-cell:focus': {
            outline: 'none',
          },
          '& .MuiDataGrid-columnHeader:focus': {
            outline: 'none',
          },
        },
        columnHeader: {
          backgroundColor: 'rgba(33, 150, 243, 0.04)',
          fontWeight: 600,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 600,
          backgroundColor: 'rgba(33, 150, 243, 0.04)',
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:hover': {
            backgroundColor: 'rgba(0, 0, 0, 0.01)',
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          backgroundColor: '#f8f9fa',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: 'transparent',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(0, 0, 0, 0.23)',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderWidth: 1,
            borderColor: '#2196f3',
          },
        },
      },
    },
    MuiFormLabel: {
      styleOverrides: {
        root: {
          fontWeight: 500,
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          '&.Mui-selected': {
            fontWeight: 600,
          },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          height: 3,
          borderTopLeftRadius: 3,
          borderTopRightRadius: 3,
        },
      },
    },
    MuiListItem: {
      styleOverrides: {
        root: {
          borderRadius: 8,
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          margin: '16px 0',
        },
      },
    },
  },
  shape: {
    borderRadius: 8,
  },
  shadows: [
    'none',
    '0 2px 4px rgba(0, 0, 0, 0.05)',
    '0 4px 8px rgba(0, 0, 0, 0.05)',
    '0 8px 16px rgba(0, 0, 0, 0.05)',
    '0 12px 24px rgba(0, 0, 0, 0.05)',
    '0 16px 32px rgba(0, 0, 0, 0.05)',
    ...Array(19).fill('none'), // Fill the rest with 'none'
  ],
});

export default theme;
