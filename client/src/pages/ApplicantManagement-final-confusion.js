import { useState, useEffect } from 'react';
import { useAuth } from '../context/authContext';
import { Link } from 'react-router-dom';
import applicantService from '../services/applicantService';
import { CRUDListTemplate } from '../components/shared/CRUDTemplate';
import { formatDateUSA } from '../utils/dateUtils';
import { 
  DataGrid,
  GridActionsCellItem,
  GridToolbar
} from '@mui/x-data-grid';
import {
  Chip,
  Box,
  Typography
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

function ApplicantManagement() {
  const { hasRole, token } = useAuth();
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const applicantsRes = await applicantService.getApplicants(token);
        console.log('Applicants API response:', applicantsRes);
        if (applicantsRes?.data) {
          setApplicants(applicantsRes.data);
        }
      } catch (err) {
        console.error('Error in fetchData:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  if (!hasRole('admin') && !hasRole('hiring_manager')) {
    return <div>Unauthorized</div>;
  }

  const handleDelete = async (applicantId) => {
    if (window.confirm('Are you sure you want to delete this applicant?')) {
      try {
        await applicantService.deleteApplicant(applicantId, token);
        setApplicants(applicants.filter(a => a.id !== applicantId));
      } catch (err) {
        console.error('Error deleting applicant:', err);
      }
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'new': return 'default';
      case 'reviewed': return 'info';
      case 'interview': return 'warning';
      case 'hired': return 'success';
      case 'rejected': return 'error';
      default: return 'default';
    }
  };

  const columns = [
    { 
      field: 'name', 
      headerName: 'Name', 
      flex: 1,
      renderCell: (params) => (
        <Link to={`/applicants/edit/${params.id}`}>{params.value}</Link>
      )
    },
    { 
      field: 'status', 
      headerName: 'Status', 
      flex: 1,
      renderCell: (params) => (
        <Chip 
          label={params.value}
          color={getStatusColor(params.value)}
          size="small"
        />
      )
    },
/*     { 
      field: 'jobTitle',
      headerName: 'Job', 
      flex: 1,
      valueGetter: (params) => {
        return params.row.job?.title || params.row.job?.id || 'N/A';
      }
    }, */
    
    { 
      field: 'jobTitle', 
      headerName: 'Job', 
      flex: 1,
      valueGetter: (params) => {
        console.log('Job title value:', params.row?.jobTitle);
        return params.row?.jobTitle || 'N/A1';
      },
      renderCell: (params) => {
        console.log('Job title render:', params.row?.jobTitle);
        return <span>{params.value || 'N/A2'}</span>;
      }
    },
    { 
      field: 'jobCount',
      headerName: 'Jobs Applied', 
      width: 120,
      type: 'number',
      align: 'center',
      headerAlign: 'center'
    },
    { 
      field: 'email', 
      headerName: 'Email', 
      flex: 1 
    },
  ];

  const rows = applicants.map(applicant => {
    console.log('Full applicant data:', applicant);
    // Get first job title if jobs array exists and has items
    const jobTitle = applicant.jobs?.length > 0 
      ? applicant.jobs[0].title 
      : applicant.job?.title || 'N/A';
      
    return {
      id: applicant.id,
      name: applicant.name,
      status: applicant.status,
      job: applicant.job || (applicant.jobs?.length ? applicant.jobs[0] : null),
      email: applicant.email,
      phone: applicant.phone,
      createdAt: formatDateUSA(applicant.createdAt),
      jobTitle: jobTitle,
      jobCount: applicant.jobCount
    };
  });

  if (loading) {
    return <div>Loading applicants...</div>;
  }

  console.log('Columns:', columns);
  console.log('Rows:', rows);

  return (
    <CRUDListTemplate
      title="Applicant Management"
      createLink="/applicants/create"
      createText="Add New Applicant"
    >
      {applicants.length > 0 ? (
        <DataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          autoHeight
          pageSize={10}
          rowsPerPageOptions={[10, 25, 50]}
          components={{ Toolbar: GridToolbar }}
          getRowId={(row) => row.id}
          sx={{
            border: 'none',
            '& .MuiDataGrid-cell': {
              borderColor: 'rgba(0, 0, 0, 0.05)',
              padding: '16px',
            },
            '& .MuiDataGrid-columnHeaders': {
              backgroundColor: 'rgba(33, 150, 243, 0.04)',
              borderBottom: 'none',
            },
            '& .MuiDataGrid-columnHeader': {
              padding: '16px',
            },
            '& .MuiDataGrid-columnHeaderTitle': {
              fontWeight: 600,
            },
            '& .MuiDataGrid-row:hover': {
              backgroundColor: 'rgba(33, 150, 243, 0.04)',
            },
            '& .MuiDataGrid-cell:focus, & .MuiDataGrid-columnHeader:focus': {
              outline: 'none',
            },
            '& .MuiDataGrid-toolbarContainer': {
              padding: '16px',
              borderBottom: '1px solid rgba(0, 0, 0, 0.05)',
            },
            '& .MuiButton-root': {
              textTransform: 'none',
              fontWeight: 500,
            },
          }}
        />
      ) : (
        <Box 
          sx={{ 
            p: 4, 
            textAlign: 'center',
            color: 'text.secondary'
          }}
        >
          <Typography variant="h6">No applicants found</Typography>
          <Typography variant="body2" sx={{ mt: 1 }}>
            Add a new applicant to get started
          </Typography>
        </Box>
      )}
    </CRUDListTemplate>
  );
}

export default ApplicantManagement;
