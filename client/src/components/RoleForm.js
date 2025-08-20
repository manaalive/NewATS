import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { NotificationContext } from '../context/notificationContext';
import {
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Checkbox,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import SingleColumnBlock from './shared/SingleColumnBlock';
import ThreeColumnBlock from './shared/ThreeColumnBlock';

const permissions = [
  // User Management
  'user:read',
  'user:write',
  'user:delete',
  'user:read:all',
  'user:read:own',
  'user:read:subordinates',
  'user:manage:subordinates',
  
  // Role Management
  'role:read',
  'role:write',
  'role:delete',
  'role:assign',
  
  // Job Management
  'job:read',
  'job:write',
  'job:delete',
  'job:read:all',
  'job:read:own',
  'job:read:assigned',
  'job:publish',
  'job:archive',
  'job:assign',
  
  // Client Management
  'client:read',
  'client:write',
  'client:delete',
  'client:read:all',
  'client:read:assigned',
  'client:assign',
  
  // Lead Management
  'lead:read',
  'lead:write',
  'lead:delete',
  'lead:read:all',
  'lead:read:assigned',
  'lead:convert',
  
  // Applicant Management
  'applicant:read',
  'applicant:write',
  'applicant:delete',
  'applicant:read:all',
  'applicant:read:assigned',
  'applicant:interview',
  'applicant:hire',
  'applicant:reject',
  'applicant:move_stage',
  
  // Application Management
  'application:read',
  'application:write',
  'application:delete',
  'application:read:all',
  'application:read:assigned',
  'application:review',
  'application:approve',
  
  // Job Status Configuration
  'jobstatus:read',
  'jobstatus:write',
  'jobstatus:delete',
  
  // Job Location Configuration
  'joblocation:read',
  'joblocation:write',
  'joblocation:delete',
  
  // Job Type Configuration
  'jobtype:read',
  'jobtype:write',
  'jobtype:delete',
  
  // Priority Configuration
  'priority:read',
  'priority:write',
  'priority:delete',
  
  // Work Status Configuration
  'workstatus:read',
  'workstatus:write',
  'workstatus:delete',
  
  // Currency Management
  'currency:read',
  'currency:write',
  'currency:delete',
  
  // Pay Rate Type Management
  'payratetype:read',
  'payratetype:write',
  'payratetype:delete',
  
  // Dashboard & Analytics
  'dashboard:read',
  'analytics:read',
  
  // Reporting
  'reports:read',
  'reports:generate',
  'reports:export',
  
  // Workflow Management
  'workflow:read',
  'workflow:write',
  'workflow:execute',
  'workflow:manage',
  
  // System Administration
  'system:backup',
  'system:restore',
  'system:logs',
  'system:settings',
  
  // Audit & Security
  'audit:read',
  'security:manage',
  'permissions:manage'
];

function RoleForm({ open, onClose, onSubmit, role }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissions: []
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const safePermissions = formData.permissions || [];

  useEffect(() => {
    if (open && role) {
      setFormData({
        name: role.name || '',
        description: role.description || '',
        permissions: role.permissions || []
      });
    } else if (open) {
      setFormData({
        name: '',
        description: '',
        permissions: []
      });
    }
  }, [open, role]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Validate immediately while typing for name and description
    if (name === 'name' || name === 'description') {
      const newErrors = { ...errors };
      if (name === 'name') {
        if (!value.trim()) {
          newErrors.name = 'Please enter a role name';
        } else if (value.length > 50) {
          newErrors.name = 'Name must be 50 characters or less';
        } else {
          delete newErrors.name;
        }
      }
      if (name === 'description') {
        if (!value.trim()) {
          newErrors.description = 'Please describe the role\'s purpose';
        } else if (value.length > 200) {
          newErrors.description = 'Description must be 200 characters or less';
        } else {
          delete newErrors.description;
        }
      }
      setErrors(newErrors);
    }
  };

  const handlePermissionChange = (permission) => {
    setFormData(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permission)
        ? prev.permissions.filter(p => p !== permission)
        : [...prev.permissions, permission]
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Please enter a role name';
    } else if (formData.name.length > 50) {
      newErrors.name = 'Name must be 50 characters or less';
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'Please describe the role\'s purpose';
    } else if (formData.description.length > 200) {
      newErrors.description = 'Description must be 200 characters or less';
    }
    
    if (formData.permissions.length === 0) {
      newErrors.permissions = 'Please select at least one permission';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    if (name === 'name' || name === 'description') {
      validateForm();
    }
  };

  const { addNotification } = useContext(NotificationContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      // Pass setLoading to parent component to properly coordinate submission state
      if (typeof onSubmit === 'function') {
        await onSubmit(formData, (isSubmitting) => {
          setLoading(isSubmitting);
        });
      }
      addNotification(
        role ? 'Role updated successfully' : 'Role created successfully', 
        'success'
      );
      onClose();
    } catch (err) {
      console.error('Error saving role:', err);
      addNotification(
        `Failed to ${role ? 'update' : 'create'} role: ${err.message}`,
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  // Group permissions by module
  const groupedPermissions = permissions.reduce((acc, permission) => {
    const [module] = permission.split(':');
    if (!acc[module]) acc[module] = [];
    acc[module].push(permission);
    return acc;
  }, {});

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{role ? 'Edit Role' : 'Create Role'}</DialogTitle>
      <DialogContent sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2
      }}>
        <SingleColumnBlock>
          <TextField
            fullWidth
            label="Role Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            onBlur={handleBlur}
            error={Boolean(errors.name)}
            helperText={errors.name}
            variant="outlined"
            margin="normal"
            inputProps={{ maxLength: 50 }}
            FormHelperTextProps={{ sx: { display: 'flex', justifyContent: 'space-between' } }}
          />

          <TextField
            fullWidth
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            onBlur={handleBlur}
            error={Boolean(errors.description)}
            helperText={errors.description}
            variant="outlined"
            margin="normal"
            multiline
            rows={4}
            inputProps={{ maxLength: 200 }}
            FormHelperTextProps={{ sx: { display: 'flex', justifyContent: 'space-between' } }}
          />
        </SingleColumnBlock>

        <TextField
          fullWidth
          label="Search Permissions"
          variant="outlined"
          margin="normal"
          sx={{ mb: 2 }}
          onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
        />
        
        {Object.entries(groupedPermissions).map(([module, modulePermissions]) => {
          const filteredPermissions = modulePermissions.filter(p => 
            p.toLowerCase().includes(searchTerm)
          );
          if (filteredPermissions.length === 0) return null;
          
          return (
            <Accordion key={module} defaultExpanded={searchTerm !== ''}>
              <AccordionSummary
                expandIcon={<ExpandMoreIcon />}
                aria-controls={`${module}-permissions-content`}
                id={`${module}-permissions-header`}
                sx={{
                  backgroundColor: 'rgba(0, 0, 0, 0.03)',
                  borderBottom: '1px solid rgba(0, 0, 0, 0.12)',
                  '&:hover': {
                    backgroundColor: 'rgba(0, 0, 0, 0.05)'
                  }
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {module.charAt(0).toUpperCase() + module.slice(1)} Permissions
                    <Typography variant="caption" sx={{ ml: 1 }}>
                      ({filteredPermissions.length}/{modulePermissions.length})
                    </Typography>
                  </Typography>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={filteredPermissions.every(p => safePermissions.includes(p))}
                        indeterminate={
                          filteredPermissions.some(p => safePermissions.includes(p)) && 
                          !filteredPermissions.every(p => safePermissions.includes(p))
                        }
                        onChange={() => {
                          const allSelected = filteredPermissions.every(p => safePermissions.includes(p));
                          if (allSelected) {
                            // Deselect all
                            setFormData(prev => ({
                              ...prev,
                              permissions: prev.permissions.filter(p => !filteredPermissions.includes(p))
                            }));
                          } else {
                            // Select all
                            setFormData(prev => ({
                              ...prev,
                              permissions: [...new Set([...prev.permissions, ...filteredPermissions])]
                            }));
                          }
                          if (errors.permissions) {
                            setErrors(prev => {
                              const newErrors = { ...prev };
                              delete newErrors.permissions;
                              return newErrors;
                            });
                          }
                        }}
                        color="primary"
                        sx={{ ml: 'auto' }}
                      />
                    }
                    label="Select all"
                    sx={{ ml: 0 }}
                    componentsProps={{
                      typography: { variant: 'caption' }
                    }}
                  />
                </Box>
              </AccordionSummary>
              <AccordionDetails>
                <ThreeColumnBlock>
                  {filteredPermissions.map((permission) => (
                    <FormControlLabel
                      key={permission}
                      control={
                        <Checkbox
                          checked={safePermissions.includes(permission)}
                          onChange={() => {
                            handlePermissionChange(permission);
                            if (errors.permissions && safePermissions.length === 0) {
                              setErrors(prev => {
                                const newErrors = { ...prev };
                                delete newErrors.permissions;
                                return newErrors;
                              });
                            }
                          }}
                          color="primary"
                        />
                      }
                      label={permission}
                      sx={{
                        '& .MuiFormControlLabel-label': {
                          fontSize: '0.875rem',
                          color: safePermissions.includes(permission) ? 
                            'primary.main' : 'text.secondary'
                        }
                      }}
                    />
                  ))}
                </ThreeColumnBlock>
              </AccordionDetails>
            </Accordion>
          );
        })}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button 
          onClick={handleSubmit}
          variant="contained"
          disabled={loading}
        >
          {role ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default RoleForm;
