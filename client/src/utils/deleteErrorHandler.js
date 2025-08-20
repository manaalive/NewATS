import { toast } from 'react-toastify';

/**
 * Centralized error handler for delete operations
 * Provides user-friendly error messages for common delete scenarios
 * @param {Error} error - The error object from the delete operation
 * @param {string} itemType - The type of item being deleted (e.g., 'job type', 'client', 'applicant')
 */
export const handleDeleteError = (error, itemType = 'item') => {
  console.error(`Error deleting ${itemType}:`, error);
  console.log('Error status:', error.status);
  console.log('Error message:', error.message);
  
  let toastMessage = '';
  
  // Handle different types of errors based on status
  if (error.status === 403) {
    toastMessage = `You do not have permission to delete ${itemType}s. Please contact your administrator.`;
  } else if (error.status === 400) {
    // Check if it's a foreign key constraint error and show user-friendly message
    if (error.message.includes('currently being used by') || 
        error.message.includes('foreign key constraint') ||
        error.message.includes('reassign') ||
        error.message.includes('cannot be deleted because')) {
      toastMessage = error.message;
    } else {
      toastMessage = error.message || `Cannot delete ${itemType} - it may be in use by other records.`;
    }
  } else if (error.status === 404) {
    toastMessage = `${itemType.charAt(0).toUpperCase() + itemType.slice(1)} not found.`;
  } else if (error.status === 409) {
    toastMessage = `Cannot delete ${itemType} - it conflicts with existing data.`;
  } else {
    toastMessage = error.message || `Failed to delete ${itemType}. Please try again.`;
  }
  
  console.log('About to show toast with message:', toastMessage);
  
  // Show toast with a delay to ensure dialog is closed
  setTimeout(() => {
    console.log('Showing toast now:', toastMessage);
    
    // Format the message with better structure for constraint errors
    if (error.status === 400 && (
      error.message.includes('currently being used by') || 
      error.message.includes('foreign key constraint') ||
      error.message.includes('reassign') ||
      error.message.includes('cannot be deleted because')
    )) {
      // Create a structured error message
      const formattedMessage = (
        <div>
          <div className="toast-error-title">❌ Cannot Delete {itemType.charAt(0).toUpperCase() + itemType.slice(1)}</div>
          <div className="toast-error-message">{toastMessage}</div>
        </div>
      );
      toast.error(formattedMessage, {
        autoClose: 8000, // Longer duration for constraint messages
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
    } else {
      // Regular error message
      toast.error(toastMessage, {
        autoClose: 5000,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
    }
  }, 200);
  
  // Don't re-throw the error since we've already handled it
  // The calling code should check the result instead of relying on exceptions
};

/**
 * Common user-friendly messages for foreign key constraint errors
 */
export const CONSTRAINT_MESSAGES = {
  jobType: 'This job type cannot be deleted because it is currently being used by one or more jobs. Please reassign those jobs to a different job type before deleting this one.',
  client: 'This client cannot be deleted because it is currently associated with one or more jobs or applications. Please reassign or remove those associations before deleting this client.',
  applicant: 'This applicant cannot be deleted because they have submitted applications or are associated with jobs. Please remove those associations before deleting this applicant.',
  jobStatus: 'This job status cannot be deleted because it is currently being used by one or more jobs. Please reassign those jobs to a different status before deleting this one.',
  jobLocation: 'This job location cannot be deleted because it is currently being used by one or more jobs. Please reassign those jobs to a different location before deleting this one.',
  payRateType: 'This pay rate type cannot be deleted because it is currently being used by one or more jobs. Please reassign those jobs to a different pay rate type before deleting this one.',
  priority: 'This priority cannot be deleted because it is currently being used by one or more jobs. Please reassign those jobs to a different priority before deleting this one.',
  workStatus: 'This work status cannot be deleted because it is currently being used by one or more jobs. Please reassign those jobs to a different work status before deleting this one.',
  currency: 'This currency cannot be deleted because it is currently being used by one or more jobs. Please reassign those jobs to a different currency before deleting this one.',
  role: 'This role cannot be deleted because it is currently assigned to one or more users. Please reassign those users to different roles before deleting this one.',
  user: 'This user cannot be deleted because they are associated with jobs, applications, or other records. Please reassign or remove those associations before deleting this user.'
};
