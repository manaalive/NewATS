import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  DataGrid,
  GridActionsCellItem
} from '@mui/x-data-grid';
import RoleBasedToolbar from '../components/shared/RoleBasedToolbar';
import FilterToolbar from '../components/shared/FilterToolbar';
import {
  Box,
  Button,
  Chip,
  Typography
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import BusinessIcon from '@mui/icons-material/Business';
import { useNotification } from '../context/notificationContext';
import { getLeads, deleteLead } from '../services/leadService';
import { toast } from 'react-toastify';
import { usePermissions } from '../hooks/usePermissions';
import useConfirmationDialog from '../hooks/useConfirmationDialog';
import { handleDeleteError } from '../utils/deleteErrorHandler';

const LeadsList = () => {
  const [allLeads, setAllLeads] = useState([]);
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  const { hasPermission } = usePermissions();
  const { showDeleteConfirmation, ConfirmationDialog } = useConfirmationDialog();

  useEffect(() => {
    const fetchLeads = async () => {
      try {
        setLoading(true);
        const response = await getLeads();
        // The response should be { success: true, data: array, count: number }
        if (response && response.success && Array.isArray(response.data)) {
          setAllLeads(response.data);
          setLeads(response.data);
        } else {
          console.warn('Invalid leads response structure:', response);
          setAllLeads([]);
          setLeads([]);
        }
        setLoading(false);
      } catch (error) {
        if (error.response?.status === 403) {
          // Don't show error for forbidden access, just set empty data
          setAllLeads([]);
          setLeads([]);
        } else {
          showNotification(error.message, 'error');
        }
        setLoading(false);
      }
    };
    
    fetchLeads();
  }, [showNotification]);


  const columns = [
    { field: 'name', headerName: 'Name', flex: 1 },
    { field: 'email', headerName: 'Email', flex: 1 },
    { field: 'contactPerson', headerName: 'Contact', flex: 1 },
    { field: 'clientType', headerName: 'Client Type', flex: 1 },
    { 
      field: 'leadStatus', 
      headerName: 'Status', 
      flex: 1,
      renderCell: (params) => (
        <Chip 
          label={params.value}
          color={
            params.value === 'New Lead' ? 'primary' :
            params.value === 'Working' ? 'success' :
            params.value === 'Negotiating' ? 'warning' : 'error'
          }
          onClick={() => {}}
        />
      )
    },
    { field: 'industry', headerName: 'Industry', flex: 1 },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      width: 100,
      getActions: (params) => {
        const actions = [];
        
        // View button - show if user has read permission
        if (hasPermission('lead:read')) {
          actions.push(
            <GridActionsCellItem
              icon={<VisibilityIcon />}
              label="View"
              onClick={() => navigate(`/leads/view/${params.id}`)}
            />
          );
        }
        
        if (hasPermission('lead:write')) {
          actions.push(
            <GridActionsCellItem
              icon={<EditIcon />}
              label="Edit"
              onClick={() => navigate(`/leads/edit/${params.id}`)}
            />
          );
        }
        
        if (hasPermission('lead:delete')) {
          actions.push(
            <GridActionsCellItem
              icon={<DeleteIcon />}
              label="Delete"
              onClick={async () => {
                const lead = leads.find(l => (l.id || l.id) === params.id);
                const confirmed = await showDeleteConfirmation(
                  'Delete Lead',
                  `Are you sure you want to delete "${lead?.name}"? This action cannot be undone.`
                );
                
                if (confirmed) {
                  try {
                    await deleteLead(params.id);
                    setLeads(leads.filter(l => (l.id || l.id) !== params.id));
                    setAllLeads(allLeads.filter(l => (l.id || l.id) !== params.id));
                    toast.success('Lead deleted successfully');
                  } catch (error) {
                    handleDeleteError(error, 'lead');
                  }
                }
              }}
            />
          );
        }
        
        return actions;
      },
    },
  ];

  const rows = (leads || []).map(lead => ({
    id: lead.id || lead.id,
    name: lead.name,
    email: lead.email,
    contactPerson: lead.contactPerson,
    clientType: lead.clientType,
    leadStatus: lead.leadStatus,
    industry: lead.industry
  }));

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Leads Management</Typography>
        {hasPermission('lead:write') && (
          <Button 
            variant="contained" 
            onClick={() => navigate('/leads/create')}
            startIcon={<BusinessIcon />}
          >
            Create New Lead
          </Button>
        )}
      </Box>

      <div style={{position: 'relative'}}>
        <FilterToolbar
          onSearch={(searchText) => {
            const searchTerm = searchText.toLowerCase();
            setLeads(allLeads.filter(lead => 
              (lead.name?.toLowerCase() || '').includes(searchTerm) ||
              (lead.email?.toLowerCase() || '').includes(searchTerm) ||
              (lead.contactPerson?.toLowerCase() || '').includes(searchTerm) ||
              (lead.clientType?.toLowerCase() || '').includes(searchTerm) ||
              (lead.industry?.toLowerCase() || '').includes(searchTerm)
            ));
          }}
          onReset={() => setLeads(allLeads)}
          onFilter={(filters) => {
            setLeads(allLeads.filter(lead => {
              const matchesStatus = !filters.leadStatus || lead.leadStatus === filters.leadStatus;
              const matchesClientType = !filters.clientType || lead.clientType === filters.clientType;
              return matchesStatus && matchesClientType;
            }));
          }}
          filterOptions={[
            {
              field: 'leadStatus',
              label: 'Lead Status',
              values: ['New Lead', 'Working', 'Negotiating', 'DNC']
            },
            {
              field: 'clientType',
              label: 'Client Type',
              values: ['MSP', 'SI', 'End Client']
            }
          ]}
        />
        <DataGrid
        rows={rows}
        columns={columns}
        loading={loading}
        autoHeight
        pageSize={10}
        rowsPerPageOptions={[10]}
        onRowClick={(params) => {
          navigate(`/leads/edit/${params.id}`);
        }}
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

      <ConfirmationDialog />
    </Box>
  );
};

export default LeadsList;
