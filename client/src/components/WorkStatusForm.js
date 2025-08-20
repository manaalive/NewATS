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

const WorkStatusForm = ({ open, onClose, onSubmit, workStatus }) => {
  const initialValues = {
    name: workStatus?.name || '',
    description: workStatus?.description || '',
    isActive: workStatus?.isActive ?? true
  };

  const validationSchema = Yup.object().shape({
    name: Yup.string()
      .required('Name is required')
      .max(50, 'Name must be less than 50 characters'),
    description: Yup.string()
      .required('Description is required')
      .max(500, 'Description must be less than 500 characters'),
    isActive: Yup.boolean()
  });

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {workStatus ? 'Edit Work Status' : 'Add Work Status'}
      </DialogTitle>
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          onSubmit(values);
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
                  multiline
                  rows={4}
                  label="Description"
                  name="description"
                  value={values.description}
                  onChange={handleChange}
                  error={touched.description && Boolean(errors.description)}
                  helperText={touched.description && errors.description}
                  margin="normal"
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
                {workStatus ? 'Update' : 'Save'}
              </Button>
            </DialogActions>
          </>
        )}
      </Formik>
    </Dialog>
  );
};

export default WorkStatusForm;
