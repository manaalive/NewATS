import { useState, useEffect } from 'react';
import { useAuth } from '../context/authContext';
import { usePermissions } from '../hooks/usePermissions';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { CRUDListTemplate } from '../components/shared/CRUDTemplate';
import useConfirmationDialog from '../hooks/useConfirmationDialog';
import { handleDeleteError } from '../utils/deleteErrorHandler';
import { 
  DataGrid,
  GridActionsCellItem
} from '@mui/x-data-grid';
import RoleBasedToolbar from '../components/shared/RoleBasedToolbar';
import FilterToolbar from '../components/shared/FilterToolbar';
import {
  Tab,
  Tabs,
  Box,
  Typography,
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit'; 
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import BusinessIcon from '@mui/icons-material/Business';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import ClientAnalytics from '../components/ClientAnalytics';

function ClientManagement() {
  const { hasRole } = useAuth();
  const { hasPermission } = usePermissions();
  const navigate = useNavigate();
  const [allClients, setAllClients] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedClient, setSelectedClient] = useState(null);
  const [clientJobCounts, setClientJobCounts] = useState({});
  const { showDeleteConfirmation, ConfirmationDialog } = useConfirmationDialog();

  useEffect(() => {
    const fetchClientsAndJobCounts = async () => {
      try {
        const [clientsRes, jobsRes] = await Promise.all([
          axios.get('/api/clients'),
          axios.get('/api/jobs')
        ]);
        
        setAllClients(clientsRes.data.data);
        setClients(clientsRes.data.data);
        
        // Count jobs per client
        const jobCounts = {};
        jobsRes.data.data.forEach(job => {
          const clientId = typeof job.client === 'object' ? job.client.id : job.client;
          jobCounts[clientId] = (jobCounts[clientId] || 0) + 1;
        });
        setClientJobCounts(jobCounts);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching clients:', err);
        setLoading(false);
      }
    };
    fetchClientsAndJobCounts();
  }, []);


  const columns = [
    { field: 'name', headerName: 'Name', flex: 1 },
    { field: 'email', headerName: 'Email', flex: 1 },
    { field: 'industry', headerName: 'Industry', flex: 1 },
    { field: 'clientType', headerName: 'Type', flex: 0.5 },
    { 
      field: 'endClients', 
      headerName: 'End Clients', 
      flex: 0.5,
      renderCell: (params) => {
        const client = clients.find(c => c.id === params.id);
        if (!client || client.clientType === 'End Client') {
          return '-';
        }
        const endClientCount = client.endClients ? client.endClients.length : 0;
        return (
          <Chip 
            label={endClientCount}
            color={endClientCount > 0 ? 'primary' : 'default'}
            size="small"
            variant={endClientCount > 0 ? 'filled' : 'outlined'}
          />
        );
      }
    },
    { 
      field: 'jobs', 
      headerName: 'Jobs', 
      flex: 0.5,
      renderCell: (params) => {
        const jobCount = clientJobCounts[params.id] || 0;
        return (
          <Chip 
            label={jobCount}
            color={jobCount > 0 ? 'warning' : 'default'}
            size="small"
            variant={jobCount > 0 ? 'filled' : 'outlined'}
            onClick={() => {}}
          />
        );
      }
    },
    { 
      field: 'isActive', 
      headerName: 'Active', 
      type: 'boolean',
      editable: true,
      flex: 0.5
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Actions',
      width: 100,
      getActions: (params) => {
        const actions = [];
        
        // View button - show if user has read permission
        if (hasPermission('client:read')) {
          actions.push(
            <GridActionsCellItem
              icon={<VisibilityIcon />}
              label="View"
              onClick={() => navigate(`/clients/view/${params.id}`)}
            />
          );
        }
        
        if (hasPermission('client:write')) {
          actions.push(
            <GridActionsCellItem
              icon={<EditIcon />}
              label="Edit"
              onClick={() => navigate(`/clients/edit/${params.id}`)}
            />
          );
        }
        
        if (hasPermission('client:delete')) {
          actions.push(
            <GridActionsCellItem
              icon={<DeleteIcon />}
              label="Delete"
              onClick={async () => {
                const client = clients.find(c => c.id === params.id);
                const jobCount = clientJobCounts[params.id] || 0;
                
                let message = `Are you sure you want to delete "${client?.name}"?`;
                if (jobCount > 0) {
                  message += ` This client has ${jobCount} associated job${jobCount > 1 ? 's' : ''} and cannot be deleted until those jobs are reassigned or deleted.`;
                } else {
                  message += ' This action cannot be undone.';
                }
                
                const confirmed = await showDeleteConfirmation('Delete Client', message);
                
                if (confirmed && jobCount === 0) {
                  try {
                    await axios.delete(`/api/clients/${params.id}`);
                    setClients(clients.filter(c => c.id !== params.id));
                    setAllClients(allClients.filter(c => c.id !== params.id));
                    toast.success('Client deleted successfully');
                  } catch (error) {
                    handleDeleteError(error, 'client');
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

  const handleToggleActive = async (clientId, isActive) => {
    try {
      await axios.patch(`/api/clients/${clientId}`, { isActive });
      setClients(clients.map(client => 
        client.id === clientId ? {...client, isActive} : client
      ));
    } catch (err) {
      console.error('Error toggling client active status:', err);
    }
  };

  const rows = clients.map(client => ({
    id: client.id,
    name: client.name,
    email: client.email,
    industry: client.industry,
    clientType: client.clientType,
    isActive: client.isActive
  }));

  const processRowUpdate = (newRow) => {
    handleToggleActive(newRow.id, newRow.isActive);
    return newRow;
  };

  const handleRowClick = (params) => {
    setSelectedClient(params.id);
    setSelectedTab(1);
    console.log('Selected client:', params.id); // Debug log
  };

  return (
    <>
      <CRUDListTemplate
        title="Client Management"
        createText="Create New Client"
        canCreate={hasRole('admin')}
        onCreate={() => navigate('/clients/new')}
      >
      <Tabs 
        value={selectedTab} 
        onChange={(e, newValue) => setSelectedTab(newValue)}
        sx={{ mb: 2 }}
      >
        <Tab label="Client List" icon={<BusinessIcon />} />
        <Tab 
          label="Analytics" 
          icon={<AnalyticsIcon />} 
          disabled={!selectedClient}
        />
      </Tabs>

      {selectedTab === 0 ? (
        <div style={{position: 'relative'}}>
          <FilterToolbar
            onSearch={(searchText) => {
              const searchTerm = searchText.toLowerCase();
              setClients(allClients.filter(client => 
                client.name.toLowerCase().includes(searchTerm) ||
                client.email.toLowerCase().includes(searchTerm) ||
                client.industry.toLowerCase().includes(searchTerm)
              ));
            }}
            onReset={() => setClients(allClients)}
            onFilter={(filters) => {
              console.log('Filter values:', filters); // Debug log
              setClients(allClients.filter(client => {
                console.log('Client:', client.id, 'isActive:', client.isActive); // Debug log
                
                // Handle case when no filter is selected
                if (filters.isActive === undefined) {
                  console.log('No filter applied');
                  return true;
                }
                
                // Compare boolean values directly
                if (filters.isActive === 'Active') {
                  return client.isActive === true;
                } else if (filters.isActive === 'Inactive') {
                  return client.isActive === false;
                }
                return true;
              }));
            }}
            filterOptions={[
              {
                field: 'isActive',
                label: 'Active Status',
                values: ['Active', 'Inactive'],
                valueMap: {
                  'Active': true,
                  'Inactive': false
                }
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
          onRowClick={handleRowClick}
          processRowUpdate={processRowUpdate}
          onProcessRowUpdateError={(error) => console.error(error)}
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
      ) : (
        <Box>
          <Typography variant="h6" gutterBottom>
            Analytics for: {rows.find(r => r.id === selectedClient)?.name}
          </Typography>
          <ClientAnalytics clientId={selectedClient} />
          <Box sx={{ mt: 2 }}>
            <Button 
              variant="outlined" 
              onClick={() => setSelectedTab(0)}
            >
              Back to Client List
            </Button>
          </Box>
        </Box>
      )}
      </CRUDListTemplate>

      <ConfirmationDialog />
    </>
  );
}

export default ClientManagement;
