import { useState, useEffect, useContext } from 'react';
import { NotificationContext } from '../context/notificationContext';
import { CircularProgress } from '@mui/material';
import { useAuth } from '../context/authContext';
import { usePermissions } from '../hooks/usePermissions';
import axios from 'axios';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormHelperText,
  Typography,
  InputAdornment,
  IconButton,
  MenuItem,
  Select,
  FormControl,
  InputLabel
} from '@mui/material';
import SingleColumnBlock from './shared/SingleColumnBlock';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

function UserForm({ open, onClose, onSubmit, user }) {
  const { user: currentUser } = useAuth();
  const { canManageUsers, isAdmin } = usePermissions();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: '',
    supervisor: null
  });
  const [availableRoles, setAvailableRoles] = useState([]);
  const [availableSupervisors, setAvailableSupervisors] = useState([]);
  const [loading, setLoading] = useState(false);
  const { addNotification } = useContext(NotificationContext);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    // Admin users can always manage users, others need permission
    if (!open) return;
    
    // Check if user has permission (admin users bypass this check)
    if (!isAdmin() && !canManageUsers()) {
      console.log('User does not have permission to manage users');
      return;
    }

    const fetchRoles = async () => {
      try {
        const res = await axios.get('/api/roles');
        if (res.data && res.data.success && Array.isArray(res.data.data)) {
          setAvailableRoles(res.data.data.map(role => role.name));
        } else {
          console.warn('Invalid roles response structure:', res.data);
          setAvailableRoles([]);
        }
      } catch (err) {
        console.error('Error fetching roles:', err);
      }
    };

    if (user) {
      const fetchUserData = async () => {
        try {
          const [userRes, rolesRes, supervisorsRes] = await Promise.all([
            axios.get(`/api/users/${user.id}`),
            axios.get('/api/roles'),
            axios.get('/api/users', {
              params: {
                role: { $ne: 'admin' },
                _id: { $ne: user.id }
              }
            })
          ]);
          
          // Handle role as a single string value
          const userRole = userRes.data.data.role;
          
          setFormData({
            name: userRes.data.data.name,
            email: userRes.data.data.email,
            password: '',
            role: userRole || '',
            supervisor: userRes.data.data.supervisor?.id || null
          });
          if (rolesRes.data && rolesRes.data.success && Array.isArray(rolesRes.data.data)) {
            setAvailableRoles(rolesRes.data.data.map(role => role.name));
          } else {
            console.warn('Invalid roles response structure:', rolesRes.data);
            setAvailableRoles([]);
          }
          setAvailableSupervisors(supervisorsRes.data.data);
        } catch (err) {
          console.error('Error fetching data:', err);
        }
      };
      fetchUserData();
    } else {
      setFormData({
        name: '',
        email: '',
        password: '',
        role: '',
        supervisor: null
      });
      const fetchInitialData = async () => {
        try {
          const [rolesRes, supervisorsRes] = await Promise.all([
            axios.get('/api/roles'),
            axios.get('/api/users', {
              params: {
                role: { $ne: 'admin' }
              }
            })
          ]);
          if (rolesRes.data && rolesRes.data.success && Array.isArray(rolesRes.data.data)) {
            setAvailableRoles(rolesRes.data.data.map(role => role.name));
          } else {
            console.warn('Invalid roles response structure:', rolesRes.data);
            setAvailableRoles([]);
          }
          setAvailableSupervisors(supervisorsRes.data.data);
        } catch (err) {
          console.error('Error fetching initial data:', err);
        }
      };
      fetchInitialData();
    }
  }, [open, user, isAdmin, canManageUsers]);


  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleRoleChange = (event) => {
    setFormData(prev => ({
      ...prev,
      role: event.target.value
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name) newErrors.name = 'Name is required';
    if (!formData.email || !/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = 'Valid email is required';
    }
    if (!user && (!formData.password || formData.password.length < 6)) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    if (!formData.role) newErrors.role = 'Please select a role';
    if (formData.role !== 'admin' && !formData.supervisor) {
      newErrors.supervisor = 'Supervisor is required for non-admin users';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Form submit triggered');
    
    if (!validateForm()) {
      console.log('Form validation failed', errors);
      return;
    }

    setLoading(true);
    console.log('Submitting payload:', {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role: formData.role || 'hr',
      supervisor: formData.supervisor || undefined
    });

    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role || 'hr',
        supervisor: formData.supervisor || undefined
      };
      
      await onSubmit(payload);
      console.log('Form submitted successfully');
    } catch (err) {
      console.error('Error saving user:', {
        message: err.message,
        response: err.response?.data,
        stack: err.stack
      });
    } finally {
      setLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{user ? 'Edit User' : 'Create User'}</DialogTitle>
      <DialogContent>
        <SingleColumnBlock>
          <TextField
            fullWidth
            label="Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            error={Boolean(errors.name)}
            helperText={errors.name}
            variant="outlined"
            margin="normal"
          />
          <TextField
            fullWidth
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            error={Boolean(errors.email)}
            helperText={errors.email}
            variant="outlined"
            margin="normal"
          />
          <TextField
            fullWidth
            label={`Password ${!user ? '(min 6 characters)' : ''}`}
            name="password"
            type={showPassword ? 'text' : 'password'}
            value={formData.password}
            onChange={handleChange}
            error={Boolean(errors.password)}
            helperText={errors.password}
            variant="outlined"
            margin="normal"
            required={!user}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    aria-label="toggle password visibility"
                    onClick={togglePasswordVisibility}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </SingleColumnBlock>

        {formData.role !== 'admin' && (
          <SingleColumnBlock>
            <FormControl fullWidth margin="normal">
              <InputLabel>Supervisor</InputLabel>
              <Select
                value={formData.supervisor || ''}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  supervisor: e.target.value
                }))}
                error={Boolean(errors.supervisor)}
                label="Supervisor"
              >
                <MenuItem value="">
                  <em>Select a supervisor</em>
                </MenuItem>
                {availableSupervisors.map(supervisor => (
                  <MenuItem 
                    key={supervisor.id} 
                    value={supervisor.id}
                  >
                    {supervisor.name}
                  </MenuItem>
                ))}
              </Select>
              {errors.supervisor && (
                <FormHelperText error>{errors.supervisor}</FormHelperText>
              )}
            </FormControl>
          </SingleColumnBlock>
        )}

        <SingleColumnBlock>
          <FormControl component="fieldset" margin="normal" error={Boolean(errors.role)}>
            <Typography variant="subtitle1" gutterBottom>
              Role
            </Typography>
            {errors.role && (
              <FormHelperText error>{errors.role}</FormHelperText>
            )}
            <RadioGroup
              value={formData.role}
              onChange={handleRoleChange}
            >
              {availableRoles.length > 0 ? (
                availableRoles.map(role => (
                  <FormControlLabel
                    key={role}
                    value={role}
                    control={<Radio />}
                    label={role}
                  />
                ))
              ) : (
                <Typography variant="body2">Loading roles...</Typography>
              )}
            </RadioGroup>
          </FormControl>
        </SingleColumnBlock>

      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button 
          onClick={handleSubmit}
          variant="contained"
          disabled={loading}
          startIcon={loading ? <CircularProgress size={20} /> : null}
        >
          {loading ? 'Processing...' : (user ? 'Update' : 'Create')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default UserForm;
