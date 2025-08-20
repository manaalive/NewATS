import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  TextField,
  Typography,
  Button,
  Box,
  MenuItem,
  CircularProgress,
  Alert,
  FormControl,
  InputLabel,
  Select,
  Card,
  CardContent
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import { useAuth } from '../context/authContext';
import jobService from '../services/jobService';
import clientService from '../services/clientService';
import jobStatusService from '../services/jobStatusService';
import jobTypeService from '../services/jobTypeService';
import locationService from '../services/locationService';
import currencyService from '../services/currencyService';
import payRateTypeService from '../services/payRateTypeService';
import userService from '../services/userService';
import workStatusService from '../services/workStatusService';
import priorityService from '../services/priorityService';
import idGenerationService from '../services/idGenerationService';
import ThreeColumnBlock from './shared/ThreeColumnBlock';
import TwoColumnBlock from './shared/TwoColumnBlock';
import SingleColumnBlock from './shared/SingleColumnBlock';

function JobForm() {
  const { token, isAuthenticated, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);

  const [clients, setClients] = useState([]);
  const [jobStatuses, setJobStatuses] = useState([]);
  const [jobTypes, setJobTypes] = useState([]);
  const [locations, setLocations] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [payRateTypes, setPayRateTypes] = useState([]);
  const [users, setUsers] = useState([]);
  const [workStatuses, setWorkStatuses] = useState([]);
  const [priorities, setPriorities] = useState([]);
  
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    location: '',
    jobType: '',
    typeOfEmployment: '',
    experienceLevel: '',
    hiringManager: '',
    client: '',
    description: '',
    minSalary: '',
    maxSalary: '',
    salaryPeriod: '',
    hourlyRate: '',
    workStatus: '',
    deadline: '',
    requiredSkills: '',
    jobStatus: '',
    priority: '',
    visibility: 'Public',
    category: '',
    jobId: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      if (!token || !isAuthenticated) return;
      try {
        setLoading(true);
        const [
          clientsRes,
          statusesRes,
          jobTypesRes,
          locationsRes,
          currenciesRes,
          payRateTypesRes,
          usersRes,
          workStatusesRes,
          prioritiesRes
        ] = await Promise.all([
          clientService.getClients(token),
          jobStatusService.getJobStatuses(token),
          jobTypeService.getJobTypes(token),
          locationService.getAllLocations(),
          currencyService.getAll(token),
          payRateTypeService.getAll(token),
          userService.getRecruiters(token),
          workStatusService.getWorkStatuses(token),
          priorityService.getPriorities(token)
        ]);

        console.log('Raw API responses:', {
          payRateTypesRes,
          workStatusesRes
        });

        // Transform data to ensure consistent structure for React components
        // This prevents "Objects are not valid as a React child" errors
        const transformForDropdown = (items, isActiveFilter = true) => {
          if (!Array.isArray(items)) return [];
          return items
            .filter(item => !isActiveFilter || item.isActive !== false)
            .map(item => ({
              id: item.id || item.id,
              _id: item.id || item.id,
              name: item.name || 'Unknown',
              // Keep only essential fields for dropdowns
              ...(item.level && { level: item.level }),
              ...(item.color && { color: item.color })
            }));
        };

        // Transform all data consistently - handle different response formats
        const safeClients = transformForDropdown(clientsRes);
        const safeJobStatuses = transformForDropdown(statusesRes?.data);
        const safeJobTypes = transformForDropdown(jobTypesRes?.data);
        const safeLocations = transformForDropdown(locationsRes?.data);
        const safeCurrencies = transformForDropdown(currenciesRes, false);
        
        // payRateTypeService.getAll() returns data directly from backend
        // Backend returns { success: true, data: [...] }, service extracts the data array
        const safePayRateTypes = transformForDropdown(payRateTypesRes, false);
        
        const safeUsers = transformForDropdown(usersRes, false);
        
        // workStatusService.getWorkStatuses() returns { success: true, count: X, data: [...] }
        // So we need to access workStatusesRes.data directly
        const safeWorkStatuses = transformForDropdown(workStatusesRes?.data);
        
        const activePriorities = transformForDropdown(prioritiesRes);

        console.log('Transformed data:', {
          safePayRateTypes,
          safeWorkStatuses,
          payRateTypesRaw: payRateTypesRes,
          workStatusesRaw: workStatusesRes
        });
        
        setClients(safeClients);
        setJobStatuses(safeJobStatuses);
        setJobTypes(safeJobTypes);
        setLocations(safeLocations);
        setCurrencies(safeCurrencies);
        setPayRateTypes(safePayRateTypes);
        setUsers(safeUsers);
        setWorkStatuses(safeWorkStatuses);
        setPriorities(activePriorities);

        if (isEditMode) {
          const jobRes = await jobService.getJob(id, token);
          const job = jobRes.data;
          
          // Helper function to safely extract ID from object or return the value if it's already an ID
          const extractId = (value) => {
            if (!value) return '';
            if (typeof value === 'object' && value.id) return value.id;
            if (typeof value === 'object' && value.id) return value.id;
            return value.toString();
          };
          
          const newFormData = {
            title: job.title || '',
            location: extractId(job.location),
            jobType: extractId(job.jobType),
            typeOfEmployment: job.typeOfEmployment || '',
            experienceLevel: job.experienceLevel || '',
            hiringManager: extractId(job.hiringManager),
            client: extractId(job.client),
            description: job.description || '',
            minSalary: job.salary?.min?.toString() || '',
            maxSalary: job.salary?.max?.toString() || '',
            salaryPeriod: extractId(job.salary?.payRateType),
            hourlyRate: job.salary?.hourlyRate?.toString() || '',
            workStatus: extractId(job.workStatus),
            deadline: job.deadline ? new Date(job.deadline).toISOString().split('T')[0] : '',
            requiredSkills: Array.isArray(job.requiredSkills) ? job.requiredSkills.join(', ') : '',
            jobStatus: extractId(job.status),
            priority: extractId(job.priority),
            visibility: job.visibility || 'Public',
            category: job.category || '',
            jobId: job.jobId || '',
          };
          
          console.log('Setting form data for edit mode:', newFormData);
          setFormData(newFormData);
        } else {
          // Set default priority for new jobs
          if (activePriorities.length > 0) {
            const defaultPriority = activePriorities.find(p => p.isDefault) || activePriorities[0];
            const priorityId = defaultPriority.id || defaultPriority.id || '';
            setFormData(prev => ({ ...prev, priority: String(priorityId) }));
          }
        }
      } catch (err) {
        toast.error('Failed to load data. ' + err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token, isAuthenticated, isEditMode, id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    // Ensure value is always a string or empty string
    const safeValue = value === null || value === undefined ? '' : String(value);
    console.log(`Form field changed: ${name} = ${safeValue} (type: ${typeof safeValue})`);
    setFormData(prev => ({ ...prev, [name]: safeValue }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Validate required fields before submission
    const requiredFields = {
      title: formData.title,
      description: formData.description,
      jobType: formData.jobType,
      jobStatus: formData.jobStatus,
      deadline: formData.deadline,
      location: formData.location,
      hiringManager: formData.hiringManager,
      client: formData.client,
      salaryPeriod: formData.salaryPeriod
    };

    // Check for missing required fields
    const missingFields = Object.entries(requiredFields)
      .filter(([key, value]) => !value || value === '')
      .map(([key]) => key);

    if (missingFields.length > 0) {
      toast.error(`Please fill in all required fields: ${missingFields.join(', ')}`);
      setLoading(false);
      return;
    }

    const jobData = {
      // Required fields - always include
      title: formData.title,
      description: formData.description,
      jobType: formData.jobType,
      status: formData.jobStatus,
      deadline: formData.deadline,
      location: formData.location,
      hiringManager: formData.hiringManager,
      client: formData.client,
      requiredSkills: formData.requiredSkills.split(',').map(s => s.trim()).filter(Boolean),
      visibility: formData.visibility,
      salary: {
        currency: currencies.find(c => c.code === 'USD')?.id || currencies[0]?.id,
        payRateType: formData.salaryPeriod,
      },
    };

    // Optional ObjectId fields - only include if they have values
    if (formData.workStatus) {
      jobData.workStatus = formData.workStatus;
    }

    if (formData.priority) {
      jobData.priority = formData.priority;
    }

    // Optional string fields - only include if they have values
    if (formData.typeOfEmployment) {
      jobData.typeOfEmployment = formData.typeOfEmployment;
    }

    if (formData.experienceLevel) {
      jobData.experienceLevel = formData.experienceLevel;
    }

    if (formData.category) {
      jobData.category = formData.category;
    }

    if (formData.jobId) {
      jobData.jobId = formData.jobId;
    }

    // Optional salary fields
    if (formData.minSalary) {
      jobData.salary.min = formData.minSalary;
    }

    if (formData.maxSalary) {
      jobData.salary.max = formData.maxSalary;
    }

    if (formData.hourlyRate) {
      jobData.salary.hourlyRate = formData.hourlyRate;
    }

    try {
      if (isEditMode) {
        await jobService.updateJob(id, jobData, token);
        toast.success('Job updated successfully');
      } else {
        await jobService.createJob(jobData, token);
        toast.success('Job created successfully');
      }
      navigate('/jobs');
    } catch (err) {
      toast.error('Failed to save job. ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return <CircularProgress />;
  }

  if (!isAuthenticated) {
    return <Alert severity="error">Please log in to access this page</Alert>;
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 1, fontWeight: 'bold' }}>
        {isEditMode ? 'Edit Job Posting' : 'Create New Job Posting'}
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Fill in the details to create a new job listing
      </Typography>

      <form onSubmit={handleSubmit}>
        <Card sx={{ mb: 3, p: 2, borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: 'text.primary' }}>Job Information</Typography>
            <ThreeColumnBlock>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Job Title *</Typography>
                <TextField name="title" value={formData.title} onChange={handleChange} fullWidth placeholder="e.g., Senior Software Engineer" required />
              </Box>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Location *</Typography>
                <FormControl fullWidth required>
                  <Select name="location" value={formData.location} onChange={handleChange} displayEmpty>
                    <MenuItem value="" disabled>e.g., New York, NY or Remote</MenuItem>
                    {locations.map(l => (
                      <MenuItem key={l.id || l.id} value={l.id || l.id}>
                        {l.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Job Type *</Typography>
                <FormControl fullWidth required>
                  <Select name="jobType" value={formData.jobType} onChange={handleChange} displayEmpty>
                    <MenuItem value="" disabled>Select Job Type</MenuItem>
                    {jobTypes.map(jt => (
                      <MenuItem key={jt.id || jt.id} value={jt.id || jt.id}>
                        {jt.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
            </ThreeColumnBlock>
            <ThreeColumnBlock>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Client Name *</Typography>
                <FormControl fullWidth required>
                  <Select name="client" value={formData.client} onChange={handleChange} displayEmpty>
                    <MenuItem value="" disabled>Select Client</MenuItem>
                    {clients.map(c => (
                      <MenuItem key={c.id || c.id} value={c.id || c.id}>
                        {c.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Type of Employment</Typography>
                <FormControl fullWidth>
                  <Select name="typeOfEmployment" value={formData.typeOfEmployment} onChange={handleChange} displayEmpty>
                    <MenuItem value="" disabled>Select Employment Type</MenuItem>
                    <MenuItem value="Full-time">Full-time</MenuItem>
                    <MenuItem value="Part-time">Part-time</MenuItem>
                    <MenuItem value="Contract">Contract</MenuItem>
                  </Select>
                </FormControl>
              </Box>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Experience Level</Typography>
                <FormControl fullWidth>
                  <Select name="experienceLevel" value={formData.experienceLevel} onChange={handleChange} displayEmpty>
                    <MenuItem value="" disabled>Select Level</MenuItem>
                    <MenuItem value="Entry-Level">Entry-Level</MenuItem>
                    <MenuItem value="Mid-Level">Mid-Level</MenuItem>
                    <MenuItem value="Senior-Level">Senior-Level</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            </ThreeColumnBlock>
            <ThreeColumnBlock>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Recruiter Name *</Typography>
                <FormControl fullWidth required>
                  <Select name="hiringManager" value={formData.hiringManager} onChange={handleChange} displayEmpty>
                    <MenuItem value="" disabled>Select Recruiter</MenuItem>
                    {users.map(u => (
                      <MenuItem key={u.id || u.id} value={u.id || u.id}>
                        {u.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Job Category</Typography>
                <FormControl fullWidth>
                  <Select name="category" value={formData.category} onChange={handleChange} displayEmpty>
                    <MenuItem value="" disabled>Select Category</MenuItem>
                    <MenuItem value="IT">IT</MenuItem>
                    <MenuItem value="Health Care">Health Care</MenuItem>
                    <MenuItem value="Miscellaneous">Miscellaneous</MenuItem>
                  </Select>
                </FormControl>
              </Box>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Job ID</Typography>
                <TextField 
                  name="jobId" 
                  value={formData.jobId} 
                  onChange={handleChange} 
                  fullWidth 
                  placeholder="Auto-generated based on category"
                  disabled={!isEditMode}
                  InputProps={{
                    readOnly: true,
                  }}
                />
              </Box>
            </ThreeColumnBlock>
            <SingleColumnBlock sx={{ p: 0, mt: 2 }}>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Job Description *</Typography>
                <TextField name="description" value={formData.description} onChange={handleChange} fullWidth multiline rows={4} placeholder="Provide a detailed description of the job responsibilities and expectations." required />
              </Box>
            </SingleColumnBlock>
          </CardContent>
        </Card>

        <Card sx={{ mb: 3, p: 2, borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: 'text.primary' }}>Compensation & Requirements</Typography>
            <ThreeColumnBlock>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Minimum Salary</Typography>
                <TextField name="minSalary" value={formData.minSalary} onChange={handleChange} fullWidth placeholder="e.g., 80000" />
              </Box>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Maximum Salary</Typography>
                <TextField name="maxSalary" value={formData.maxSalary} onChange={handleChange} fullWidth placeholder="e.g., 120000" />
              </Box>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Salary Period *</Typography>
                <FormControl fullWidth required>
                  <Select name="salaryPeriod" value={formData.salaryPeriod} onChange={handleChange} displayEmpty>
                    <MenuItem value="" disabled>Select Period</MenuItem>
                    {payRateTypes.map(prt => (
                      <MenuItem key={prt.id || prt.id} value={prt.id || prt.id}>
                        {prt.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
            </ThreeColumnBlock>
            <ThreeColumnBlock>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Hourly Rate</Typography>
                <TextField name="hourlyRate" value={formData.hourlyRate} onChange={handleChange} fullWidth placeholder="e.g., 45" />
              </Box>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Work Authorization</Typography>
                <FormControl fullWidth>
                  <Select name="workStatus" value={formData.workStatus} onChange={handleChange} displayEmpty>
                    <MenuItem value="" disabled>Select Status</MenuItem>
                    {workStatuses.map(ws => (
                      <MenuItem key={ws.id || ws.id} value={ws.id || ws.id}>
                        {ws.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Application Deadline *</Typography>
                <TextField name="deadline" type="date" value={formData.deadline} onChange={handleChange} fullWidth placeholder="MM/DD/YYYY" required />
              </Box>
            </ThreeColumnBlock>
            <SingleColumnBlock sx={{ p: 0, mt: 2 }}>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Skills & Requirements</Typography>
                <TextField name="requiredSkills" value={formData.requiredSkills} onChange={handleChange} fullWidth multiline rows={4} placeholder="List required skills and qualifications, comma-separated." />
              </Box>
            </SingleColumnBlock>
          </CardContent>
        </Card>

        <Card sx={{ mb: 3, p: 2, borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, color: 'text.primary' }}>Publishing Options</Typography>
            <ThreeColumnBlock>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Job Status *</Typography>
                <FormControl fullWidth required>
                  <Select name="jobStatus" value={formData.jobStatus} onChange={handleChange} displayEmpty>
                    <MenuItem value="" disabled>Draft</MenuItem>
                    {jobStatuses.map(js => (
                      <MenuItem key={js.id || js.id} value={js.id || js.id}>
                        {js.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Job Priority</Typography>
                <FormControl fullWidth>
                  <Select name="priority" value={formData.priority} onChange={handleChange} displayEmpty>
                    <MenuItem value="" disabled>Select Priority</MenuItem>
                    {priorities.map(p => (
                      <MenuItem key={p.id || p.id} value={p.id || p.id}>
                        {p.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>Visibility</Typography>
                <FormControl fullWidth>
                  <Select name="visibility" value={formData.visibility} onChange={handleChange} displayEmpty>
                    <MenuItem value="" disabled>Select Visibility</MenuItem>
                    <MenuItem value="Public">Public</MenuItem>
                    <MenuItem value="Private">Private</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            </ThreeColumnBlock>
          </CardContent>
        </Card>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 3, p: 2 }}>
          <Button variant="outlined" onClick={() => navigate('/jobs')}>Cancel</Button>
          <Button variant="outlined" startIcon={<SaveIcon />}>Save Draft</Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={24} /> : (isEditMode ? 'Update Job' : 'Publish Job')}
          </Button>
        </Box>
      </form>
    </Box>
  );
}

export default JobForm;
