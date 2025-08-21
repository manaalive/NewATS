import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDateUSA } from '../utils/dateUtils';
import { Box, IconButton } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { DataGrid } from '@mui/x-data-grid/DataGrid';
import RoleBasedToolbar from '../components/shared/RoleBasedToolbar';
import FilterToolbar from '../components/shared/FilterToolbar';
import { CRUDListTemplate } from '../components/shared/CRUDTemplate';
import PayRateTypeService from '../services/payRateTypeService';
import PayRateTypeForm from '../components/PayRateTypeForm';
import { usePermissions } from '../hooks/usePermissions';
import { useAuth } from '../context/authContext';
import useConfirmationDialog from '../hooks/useConfirmationDialog';
import { toast } from 'react-toastify';
import { handleDeleteError } from '../utils/deleteErrorHandler';

const PayRateTypeManagement = () => {
  const { token } = useAuth();
  const navigate = useNavigate();
  const { hasPermission, PERMISSIONS } = usePermissions();
  const { showDeleteConfirmation, ConfirmationDialog } = useConfirmationDialog();
  
  const columns = [
    { field: 'name', headerName: 'Name', flex: 1 },
    {
      field: 'actions',
      headerName: 'Actions',
      flex: 1,
      renderCell: (params) => (
        <Box>
          {hasPermission(PERMISSIONS.PAYRATETYPE_READ) && (
            <IconButton onClick={() => navigate(`/payratetypes/view/${params.row.id}`)}>
              <VisibilityIcon />
            </IconButton>
          )}
          {hasPermission(PERMISSIONS.PAYRATETYPE_WRITE) && (
            <IconButton color="primary" onClick={() => handleEdit(params.row.id)}>
              <EditIcon />
            </IconButton>
          )}
          {hasPermission(PERMISSIONS.PAYRATETYPE_DELETE) && (
            <IconButton color="error" onClick={() => handleDelete(params.row.id)}>
              <DeleteIcon />
            </IconButton>
          )}
        </Box>
      )
    }
  ];

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPayRateType, setSelectedPayRateType] = useState(null);
  const [modalMode, setModalMode] = useState('create');

  const handleCreate = () => {
    setSelectedPayRateType(null);
    setModalMode('create');
    setModalOpen(true);
  };

  const handleEdit = (id) => {
    const payRateType = payRateTypes.find(item => item.id === id);
    if (payRateType) {
      setSelectedPayRateType(payRateType);
      setModalMode('edit');
      setModalOpen(true);
    }
  };

  const handleSubmit = async (data) => {
    try {
      if (modalMode === 'edit' && selectedPayRateType) {
        const response = await PayRateTypeService.update(selectedPayRateType.id, data, token);
        if (response.success) {
          // Refresh the list to get updated data
          const fetchResponse = await PayRateTypeService.getAll(token);
          const newData = Array.isArray(fetchResponse) ? fetchResponse : [];
          setAllPayRateTypes(newData);
          setPayRateTypes(newData);
          toast.success('Pay rate type updated successfully');
        }
      } else {
        const response = await PayRateTypeService.create(data, token);
        if (response.success) {
          // Refresh the list
          const fetchResponse = await PayRateTypeService.getAll(token);
          const newData = Array.isArray(fetchResponse) ? fetchResponse : [];
          setAllPayRateTypes(newData);
          setPayRateTypes(newData);
          toast.success('Pay rate type created successfully');
        }
      }
      setModalOpen(false);
    } catch (error) {
      console.error('Error saving pay rate type:', error);
      
      // Handle specific validation errors
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else if (error.response?.status === 400) {
        toast.error('Invalid pay rate type data. Please check your input.');
      } else {
        toast.error('Failed to save pay rate type');
      }
    }
  };

  const handleDelete = async (id) => {
    try {
      const confirmed = await showDeleteConfirmation(
        'Delete Pay Rate Type',
        'Are you sure you want to delete this pay rate type? This action cannot be undone.'
      );
      
      if (confirmed) {
        await PayRateTypeService.remove(id, token);
        toast.success('Pay rate type deleted successfully');
        
        // Refresh the list after successful deletion
        const fetchResponse = await PayRateTypeService.getAll(token);
        const newData = Array.isArray(fetchResponse) ? fetchResponse : [];
        setAllPayRateTypes(newData);
        setPayRateTypes(newData);
      }
    } catch (error) {
      console.error('Error deleting pay rate type:', error);
      handleDeleteError(error, 'pay rate type');
    }
  };

  const [allPayRateTypes, setAllPayRateTypes] = useState([]);
  const [payRateTypes, setPayRateTypes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayRateTypes = async () => {
      try {
        const payRateTypesData = await PayRateTypeService.getAll(token);
        console.log('Pay rate types fetched:', payRateTypesData);
        const data = Array.isArray(payRateTypesData) ? payRateTypesData : [];
        setAllPayRateTypes(data);
        setPayRateTypes(data);
      } catch (error) {
        console.error('Error fetching pay rate types:', error);
        setPayRateTypes([]);
        toast.error('Failed to fetch pay rate types');
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchPayRateTypes();
    }
  }, [token]);

  return (
    <>
      <PayRateTypeForm 
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        initialValues={selectedPayRateType}
        mode={modalMode}
      />
      <CRUDListTemplate
        title="Pay Rate Types"
        onCreate={handleCreate}
        createText="Add Pay Rate Type"
      >
        <Box sx={{ height: 600, width: '100%' }}>
          <FilterToolbar
            onSearch={(searchText) => {
              const searchTerm = searchText.toLowerCase();
              setPayRateTypes(allPayRateTypes.filter(type => 
                (type.name?.toLowerCase() || '').includes(searchTerm)
              ));
            }}
            onReset={() => setPayRateTypes(allPayRateTypes)}
          />
          <DataGrid
            rows={payRateTypes.map(item => {
              console.log('Row data:', item);
              return {
                ...item,
              createdAt: formatDateUSA(item.createdAt || new Date()) // Fallback for missing dates
              };
            })}
            columns={columns}
            loading={loading}
            pageSize={10}
            rowsPerPageOptions={[10, 25, 50]}
            checkboxSelection
            disableSelectionOnClick
            getRowId={(row) => row.id}
            components={{ Toolbar: RoleBasedToolbar }}
            sx={{
              '& .MuiDataGrid-toolbarContainer': {
                visibility: 'visible !important',
                padding: '16px',
                borderBottom: '1px solid rgba(224, 224, 224, 1)',
                backgroundColor: '#f5f5f5'
              }
            }}
          />
        </Box>
      </CRUDListTemplate>

      <ConfirmationDialog />
    </>
  );
};

export default PayRateTypeManagement;
