import React from 'react';
import { TextField, Box } from '@mui/material';

const PriorityForm = ({ data, onChange }) => {
  const handleChange = (field) => (e) => {
    onChange({
      ...data,
      [field]: e.target.value
    });
  };

  return (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'column', 
      gap: 2,
      padding: 2,
      maxWidth: '100%',
      boxSizing: 'border-box'
    }}>
      <TextField
        label="Name"
        value={data?.name || ''}
        onChange={handleChange('name')}
        fullWidth
        required
        sx={{ width: '100%' }}
      />
      <TextField
        label="Description"
        value={data?.description || ''}
        onChange={handleChange('description')}
        fullWidth
        multiline
        rows={3}
        sx={{ width: '100%' }}
      />
      <TextField
        label="Priority Level (1-4)"
        type="number"
        value={data?.level || ''}
        onChange={handleChange('level')}
        fullWidth
        required
        inputProps={{ min: 1, max: 4 }}
        sx={{ width: '100%' }}
      />
    </Box>
  );
};

export default PriorityForm;
