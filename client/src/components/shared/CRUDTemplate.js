import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Grid,
  Stack,
  Typography,
  useTheme,
  Divider,
  Paper
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AddIcon from '@mui/icons-material/Add';
import SaveIcon from '@mui/icons-material/Save';

export const CRUDTemplate = ({ 
  title,
  children,
  loading,
  onSave,
  saveText = 'Save',
  showBackButton = true
}) => {
  const theme = useTheme();

  return (
    <Card 
      elevation={2}
      sx={{ 
        width: '100%',
        mx: 0, 
        my: 0,
        overflow: 'visible'
      }}
    >
      <CardHeader 
        title={title}
        titleTypographyProps={{ 
          variant: 'h4', 
          fontWeight: 600,
          color: theme.palette.text.primary
        }}
        sx={{ 
          borderBottom: `1px solid ${theme.palette.divider}`,
          backgroundColor: 'rgba(33, 150, 243, 0.02)',
          py: 3
        }}
      />
      <CardContent sx={{ p: 0 }}>
        <Box 
          component="form" 
          onSubmit={onSave}
          sx={{ p: 3 }}
        >
          <Paper 
            elevation={0} 
            sx={{ 
              p: 0,
              mb: 0,
              backgroundColor: 'rgba(255, 255, 255, 0.8)'
            }}
          >
            <Grid container spacing={0}>
              {children}
            </Grid>
          </Paper>
          <Divider sx={{ my: 3 }} />
          <Stack 
            direction="row" 
            spacing={2} 
            sx={{ 
              justifyContent: 'flex-end'
            }}
          >
            {showBackButton && (
              <Button
                startIcon={<ArrowBackIcon />}
                onClick={() => window.history.back()}
                variant="outlined"
                color="inherit"
                sx={{ px: 3 }}
              >
                Back
              </Button>
            )}
            <Button
              type="submit"
              variant="contained"
              disabled={loading}
              size="large"
              startIcon={<SaveIcon />}
              sx={{ px: 4 }}
            >
              {loading ? 'Saving...' : saveText}
            </Button>
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
};

export const CRUDListTemplate = ({
  title,
  children,
  createLink,
  createText = 'Create New',
  filters,
  onCreate,
  canCreate = true
}) => {
  const theme = useTheme();
  
  return (
    <Card 
      elevation={2}
      sx={{ 
        maxWidth: 1200, 
        mx: 'auto', 
        my: 4,
        overflow: 'visible'
      }}
    >
      <CardHeader 
        title={title}
        titleTypographyProps={{ 
          variant: 'h4', 
          fontWeight: 600,
          color: theme.palette.text.primary
        }}
        action={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {filters}
            {canCreate && (createLink || onCreate) && (
              <Button
                component={createLink ? Link : 'button'}
                to={createLink}
                onClick={onCreate}
                variant="contained"
                startIcon={<AddIcon />}
                sx={{ 
                  px: 3,
                  background: 'linear-gradient(45deg, #2196f3 30%, #21cbf3 90%)',
                }}
              >
                {createText}
              </Button>
            )}
          </Box>
        }
        sx={{ 
          borderBottom: `1px solid ${theme.palette.divider}`,
          backgroundColor: 'rgba(33, 150, 243, 0.02)',
          py: 3
        }}
      />
      <CardContent sx={{ p: 3 }}>
        <Paper 
          elevation={0} 
          sx={{ 
            backgroundColor: 'rgba(255, 255, 255, 0.8)',
            overflow: 'hidden'
          }}
        >
          {children}
        </Paper>
      </CardContent>
    </Card>
  );
};
