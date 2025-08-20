import React from 'react';
import { 
  TextField,
  Checkbox,
  FormControlLabel,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle
} from '@mui/material';
import { Formik } from 'formik';
import * as Yup from 'yup';
import SingleColumnBlock from './shared/SingleColumnBlock';

const JobTypeForm = ({ open, onClose, onSubmit, jobType }) => {
  const initialValues = {
    name: jobType?.name || '',
    description: jobType?.description || '',
    isActive: jobType?.isActive ?? true
  };

  const validationSchema = Yup.object().shape({
    name: Yup.string()
      .required('Name is required')
      .max(50, 'Name must be 50 characters or less'),
    description: Yup.string()
      .required('Description is required')
      .max(500, 'Description must be 500 characters or less'),
    isActive: Yup.boolean()
  });

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {jobType ? 'Edit Job Type' : 'Create Job Type'}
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
                  label="Name"
                  name="name"
                  value={values.name}
                  onChange={handleChange}
                  error={touched.name && Boolean(errors.name)}
                  helperText={touched.name && errors.name}
                  margin="normal"
                />
                <TextField
                  fullWidth
                  label="Description"
                  name="description"
                  value={values.description}
                  onChange={handleChange}
                  error={touched.description && Boolean(errors.description)}
                  helperText={touched.description && errors.description}
                  margin="normal"
                  multiline
                  rows={4}
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      name="isActive"
                      checked={values.isActive}
                      onChange={handleChange}
                      color="primary"
                    />
                  }
                  label="Active"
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
                {jobType ? 'Update' : 'Save'}
              </Button>
            </DialogActions>
          </>
        )}
      </Formik>
    </Dialog>
  );
}

export default JobTypeForm;
