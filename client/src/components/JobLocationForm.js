import React from 'react';
import { 
  TextField,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Switch
} from '@mui/material';
import { Formik } from 'formik';
import * as Yup from 'yup';
import SingleColumnBlock from './shared/SingleColumnBlock';

const JobLocationForm = ({ open, onClose, onSubmit, location }) => {
  const initialValues = {
    name: location?.name || '',
    city: location?.city || '',
    state: location?.state || '',
    country: location?.country || '',
    isRemote: location?.isRemote ?? false,
    isActive: location?.isActive ?? true
  };

  const validationSchema = Yup.object().shape({
    name: Yup.string().required('Location name is required').max(100, 'Location name cannot be more than 100 characters'),
    city: Yup.string().max(100, 'City name cannot be more than 100 characters'),
    state: Yup.string().max(100, 'State name cannot be more than 100 characters'),
    country: Yup.string().max(100, 'Country name cannot be more than 100 characters'),
    isRemote: Yup.boolean(),
    isActive: Yup.boolean()
  });

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {location ? 'Edit Job Location' : 'Add Job Location'}
      </DialogTitle>
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          onSubmit(values);
          onClose();
        }}
      >
        {({ handleSubmit, handleChange, values, errors, touched }) => (
          <>
            <DialogContent>
              <SingleColumnBlock>
                <TextField
                  fullWidth
                  label="Location Name *"
                  name="name"
                  value={values.name}
                  onChange={handleChange}
                  error={touched.name && Boolean(errors.name)}
                  helperText={touched.name && errors.name}
                  margin="normal"
                  placeholder="e.g., New York Office, Remote - USA, London HQ"
                />
                <TextField
                  fullWidth
                  label="City"
                  name="city"
                  value={values.city}
                  onChange={handleChange}
                  error={touched.city && Boolean(errors.city)}
                  helperText={touched.city && errors.city}
                  margin="normal"
                  placeholder="e.g., New York, London, San Francisco"
                />
                <TextField
                  fullWidth
                  label="State/Province"
                  name="state"
                  value={values.state}
                  onChange={handleChange}
                  error={touched.state && Boolean(errors.state)}
                  helperText={touched.state && errors.state}
                  margin="normal"
                  placeholder="e.g., NY, CA, Ontario"
                />
                <TextField
                  fullWidth
                  label="Country"
                  name="country"
                  value={values.country}
                  onChange={handleChange}
                  error={touched.country && Boolean(errors.country)}
                  helperText={touched.country && errors.country}
                  margin="normal"
                  placeholder="e.g., USA, Canada, UK"
                />
                <FormControlLabel
                  control={
                    <Switch
                      name="isRemote"
                      checked={values.isRemote}
                      onChange={handleChange}
                      color="primary"
                    />
                  }
                  label="Remote Position"
                  labelPlacement="start"
                />
                <FormControlLabel
                  control={
                    <Switch
                      name="isActive"
                      checked={values.isActive}
                      onChange={handleChange}
                      color="primary"
                    />
                  }
                  label="Active"
                  labelPlacement="start"
                />
              </SingleColumnBlock>
            </DialogContent>
            <DialogActions>
              <Button onClick={onClose}>Cancel</Button>
              <Button 
                onClick={handleSubmit}
                variant="contained"
                color="primary"
              >
                {location ? 'Update' : 'Save'}
              </Button>
            </DialogActions>
          </>
        )}
      </Formik>
    </Dialog>
  );
};

export default JobLocationForm;
