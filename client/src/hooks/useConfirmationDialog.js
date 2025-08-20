import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button
} from '@mui/material';

const useConfirmationDialog = () => {
  const [dialogState, setDialogState] = useState({
    open: false,
    title: 'Confirm Action',
    message: 'Are you sure you want to proceed?',
    resolve: null
  });

  const showDeleteConfirmation = (title, message) => {
    return new Promise((resolve) => {
      setDialogState({
        open: true,
        title,
        message,
        resolve
      });
    });
  };

  const handleConfirm = () => {
    if (dialogState.resolve) {
      dialogState.resolve(true);
    }
    setDialogState(prev => ({ ...prev, open: false, resolve: null }));
  };

  const handleCancel = () => {
    if (dialogState.resolve) {
      dialogState.resolve(false);
    }
    setDialogState(prev => ({ ...prev, open: false, resolve: null }));
  };

  const ConfirmationDialog = () => (
    <Dialog
      open={dialogState.open}
      onClose={handleCancel}
      aria-labelledby="confirmation-dialog-title"
      aria-describedby="confirmation-dialog-description"
    >
      <DialogTitle id="confirmation-dialog-title">
        {dialogState.title}
      </DialogTitle>
      <DialogContent>
        <DialogContentText id="confirmation-dialog-description">
          {dialogState.message}
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleCancel} color="primary">
          Cancel
        </Button>
        <Button onClick={handleConfirm} color="error" variant="contained">
          Delete
        </Button>
      </DialogActions>
    </Dialog>
  );

  return {
    showDeleteConfirmation,
    ConfirmationDialog
  };
};

export default useConfirmationDialog;
