import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import useConfirmationDialog from '../hooks/useConfirmationDialog';
import { toast } from 'react-toastify';
import { handleDeleteError } from '../utils/deleteErrorHandler';
import {
  Container,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton
} from '@mui/material';
import { Edit, Delete, Visibility } from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';
import RoleBasedToolbar from '../components/shared/RoleBasedToolbar';
import FilterToolbar from '../components/shared/FilterToolbar';
import currencyService from '../services/currencyService';
import { CRUDListTemplate } from '../components/shared/CRUDTemplate';
import { usePermissions } from '../hooks/usePermissions';

const CurrencyManagement = () => {
  const { token } = useAuth();
  const { hasPermission, PERMISSIONS } = usePermissions();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showDeleteConfirmation, ConfirmationDialog } = useConfirmationDialog();
  const [allCurrencies, setAllCurrencies] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [currentCurrency, setCurrentCurrency] = useState(null);

  useEffect(() => {
    fetchCurrencies();
  }, []);

  // Handle edit parameter from URL
  useEffect(() => {
    const editId = searchParams.get('edit');
    if (editId && currencies.length > 0) {
      const currency = currencies.find(c => c.id === editId);
      if (currency) {
        handleOpenDialog(currency);
        // Clear the edit parameter from URL
        setSearchParams({});
      }
    }
  }, [searchParams, currencies, setSearchParams]);

  const fetchCurrencies = async () => {
    try {
      const currenciesData = await currencyService.getAll();
      console.log('Currencies fetched in CurrencyManagement:', currenciesData);
      const data = Array.isArray(currenciesData) ? currenciesData : [];
      setAllCurrencies(data);
      setCurrencies(data);
    } catch (error) {
      console.error('Error fetching currencies:', error);
      setCurrencies([]);
      toast.error('Failed to fetch currencies');
    }
  };

  const handleOpenDialog = (currency = null) => {
    setCurrentCurrency(currency || { code: '', name: '', symbol: '' });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setCurrentCurrency(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentCurrency(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    try {
      // Validate required fields
      if (!currentCurrency.code || !currentCurrency.name) {
        toast.error('Currency code and name are required');
        return;
      }

      // Validate currency code length
      if (currentCurrency.code.length !== 3) {
        toast.error('Currency code must be exactly 3 characters');
        return;
      }

      // Prepare data with proper formatting
      const currencyData = {
        ...currentCurrency,
        code: currentCurrency.code.toUpperCase(), // Ensure uppercase
        name: currentCurrency.name.trim(),
        symbol: currentCurrency.symbol?.trim() || ''
      };

      if (currentCurrency.id) {
        await currencyService.update(currentCurrency.id, currencyData);
        toast.success('Currency updated successfully');
      } else {
        await currencyService.create(currencyData);
        toast.success('Currency created successfully');
      }
      fetchCurrencies();
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving currency:', error);
      
      // Handle specific validation errors
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else if (error.response?.status === 400) {
        toast.error('Invalid currency data. Please check your input.');
      } else {
        toast.error('Failed to save currency');
      }
    }
  };

  const handleDelete = async (id) => {
    try {
      const confirmed = await showDeleteConfirmation(
        'Delete Currency',
        'Are you sure you want to delete this currency? This action cannot be undone.'
      );
      
      if (confirmed) {
        await currencyService.remove(id);
        toast.success('Currency deleted successfully');
        fetchCurrencies();
      }
    } catch (error) {
      console.error('Error deleting currency:', error);
      handleDeleteError(error, 'currency');
    }
  };


  return (
    <Container maxWidth="lg">
      <CRUDListTemplate
        title="Currency Management"
        onCreate={() => handleOpenDialog()}
        createText="Add Currency"
      >
        <div style={{position: 'relative'}}>
          <FilterToolbar
            onSearch={(searchText) => {
              const searchTerm = searchText.toLowerCase();
              setCurrencies(allCurrencies.filter(currency => 
                (currency.code?.toLowerCase() || '').includes(searchTerm) ||
                (currency.name?.toLowerCase() || '').includes(searchTerm) ||
                (currency.symbol?.toLowerCase() || '').includes(searchTerm)
              ));
            }}
            onReset={() => setCurrencies(allCurrencies)}
          />
          <DataGrid
            rows={currencies.map(currency => ({
              id: currency.id,
              code: currency.code,
              name: currency.name,
              symbol: currency.symbol,
              row: currency
            }))}
            columns={[
              { field: 'code', headerName: 'Code', flex: 1 },
              { field: 'name', headerName: 'Name', flex: 1 },
              { field: 'symbol', headerName: 'Symbol', flex: 1 },
              {
                field: 'actions',
                headerName: 'Actions',
                flex: 1,
                renderCell: (params) => (
                  <>
                    {hasPermission(PERMISSIONS.CURRENCY_READ) && (
                      <IconButton onClick={() => navigate(`/currencies/view/${params.id}`)}>
                        <Visibility />
                      </IconButton>
                    )}
                    {hasPermission(PERMISSIONS.CURRENCY_WRITE) && (
                      <IconButton onClick={() => handleOpenDialog(params.row.row)}>
                        <Edit />
                      </IconButton>
                    )}
                    {hasPermission(PERMISSIONS.CURRENCY_DELETE) && (
                      <IconButton onClick={() => handleDelete(params.id)}>
                        <Delete />
                      </IconButton>
                    )}
                  </>
                )
              }
            ]}
            autoHeight
            pageSize={10}
            rowsPerPageOptions={[10]}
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
        </div>
      </CRUDListTemplate>

      <Dialog open={openDialog} onClose={handleCloseDialog}>
        <DialogTitle>{currentCurrency?.id ? 'Edit Currency' : 'Add New Currency'}</DialogTitle>
        <DialogContent>
          <TextField
            margin="dense"
            name="code"
            label="Currency Code"
            fullWidth
            variant="outlined"
            value={currentCurrency?.code || ''}
            onChange={handleInputChange}
            inputProps={{ maxLength: 3 }}
            helperText="Exactly 3 characters (e.g., USD, EUR, GBP)"
            required
          />
          <TextField
            margin="dense"
            name="name"
            label="Currency Name"
            fullWidth
            variant="outlined"
            value={currentCurrency?.name || ''}
            onChange={handleInputChange}
            inputProps={{ maxLength: 50 }}
            helperText="Full currency name (e.g., US Dollar, Euro)"
            required
          />
          <TextField
            margin="dense"
            name="symbol"
            label="Currency Symbol"
            fullWidth
            variant="outlined"
            value={currentCurrency?.symbol || ''}
            onChange={handleInputChange}
            inputProps={{ maxLength: 5 }}
            helperText="Currency symbol (e.g., $, €, £) - Optional"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSubmit} color="primary">
            {currentCurrency?.id ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>


      <ConfirmationDialog />
    </Container>
  );
};

export default CurrencyManagement;
