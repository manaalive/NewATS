# Centralized Delete Confirmation System

This document explains how to implement the centralized delete confirmation system across all management pages in the ATS application.

## Components

### 1. useConfirmationDialog Hook
- **Location**: `client/src/hooks/useConfirmationDialog.js`
- **Purpose**: Manages confirmation dialog state and provides promise-based confirmation
- **Usage**: Import and use in any component that needs delete confirmation

### 2. ConfirmationDialog Component
- **Location**: `client/src/components/shared/ConfirmationDialog.js`
- **Purpose**: Displays professional Material-UI confirmation dialog
- **Features**: Loading states, customizable messages, proper styling

### 3. Delete Error Handler Utility
- **Location**: `client/src/utils/deleteErrorHandler.js`
- **Purpose**: Centralized error handling with user-friendly messages
- **Features**: Status-based error handling, foreign key constraint messages

## Implementation Steps

### Step 1: Import Required Dependencies
```javascript
import useConfirmationDialog from '../hooks/useConfirmationDialog';
import ConfirmationDialog from '../components/shared/ConfirmationDialog';
import { handleDeleteError } from '../utils/deleteErrorHandler';
import { toast } from 'react-toastify';
```

### Step 2: Initialize Hook in Component
```javascript
function YourManagementComponent() {
  const { dialogState, showDeleteConfirmation, hideConfirmation } = useConfirmationDialog();
  // ... other state
}
```

### Step 3: Implement Delete Handler
```javascript
const handleDelete = async (itemId) => {
  const item = items.find(i => i._id === itemId);
  const itemName = item ? item.name : 'item';
  
  await showDeleteConfirmation(itemName, async () => {
    try {
      await yourService.deleteItem(itemId, token);
      
      // Success case - update state
      setItems(items.filter(item => item._id !== itemId));
      setAllItems(allItems.filter(item => item._id !== itemId));
      toast.success('Item deleted successfully');
      
    } catch (err) {
      handleDeleteError(err, 'item type'); // e.g., 'client', 'applicant', etc.
    }
  });
};
```

### Step 4: Add ConfirmationDialog to JSX
```javascript
return (
  <>
    {/* Your existing JSX */}
    
    <ConfirmationDialog
      open={dialogState.open}
      onClose={hideConfirmation}
      onConfirm={dialogState.onConfirm}
      title={dialogState.title}
      message={dialogState.message}
      confirmText={dialogState.confirmText}
      cancelText={dialogState.cancelText}
      confirmColor={dialogState.confirmColor}
      loading={dialogState.loading}
    />
  </>
);
```

### Step 5: Update Service Layer (if needed)
Ensure your service throws errors instead of returning error objects:

```javascript
const deleteItem = async (id, token) => {
  try {
    const response = await axios.delete(`${API_URL}/${id}`, { 
      headers: { Authorization: `Bearer ${token}` } 
    });
    return handleResponse(response);
  } catch (error) {
    // Extract error message and throw
    let errorMessage = 'Failed to delete item';
    if (error.response?.data?.message) {
      errorMessage = error.response.data.message;
    } else if (error.response?.data?.error) {
      errorMessage = error.response.data.error;
    }
    
    const deleteError = new Error(errorMessage);
    deleteError.status = error.response?.status;
    deleteError.response = error.response;
    
    throw deleteError;
  }
};
```

## Server-Side Error Handling

Update your controllers to provide user-friendly error messages:

```javascript
exports.deleteItem = asyncHandler(async (req, res, next) => {
  try {
    const item = await Item.findByPk(req.params.id);
    
    if (!item) {
      return next(new ErrorResponse(`Item not found with id of ${req.params.id}`, 404));
    }
    
    await item.destroy();
    
    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    // Handle foreign key constraint violations
    if (error.name === 'SequelizeForeignKeyConstraintError' || 
        error.message.includes('violates foreign key constraint')) {
      return next(
        new ErrorResponse('This item cannot be deleted because it is currently being used by other records. Please remove those associations before deleting this item.', 400)
      );
    }
    
    return next(new ErrorResponse(`Error deleting item: ${error.message}`, 500));
  }
});
```

## Benefits

1. **Consistent User Experience**: All delete operations use the same professional dialog
2. **User-Friendly Messages**: No more technical error messages or browser defaults
3. **Centralized Maintenance**: Easy to update error handling across the entire application
4. **Loading States**: Users see visual feedback during delete operations
5. **Proper Error Handling**: Different error types show appropriate messages

## Example Usage in Different Pages

- **JobTypeManagement**: ✅ Already implemented
- **ClientManagement**: Ready to implement
- **ApplicantManagement**: Ready to implement
- **PayRateTypeManagement**: Ready to implement
- **JobStatusManagement**: Ready to implement
- **And all other management pages...**

Simply follow the implementation steps above for each management page.
