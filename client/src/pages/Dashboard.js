import { useState, useEffect } from 'react';
import { useAuth } from '../context/authContext';
import { 
  Button, 
  Container, 
  Typography, 
  Box, 
  Card, 
  CardContent, 
  Grid,
  CircularProgress,
  Paper,
  Chip
} from '@mui/material';
import axios from 'axios';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Title, BarElement, Filler } from 'chart.js';
import { Pie, Line, Bar, Scatter } from 'react-chartjs-2';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import WorkIcon from '@mui/icons-material/Work';
import CloseIcon from '@mui/icons-material/Close';
import PauseIcon from '@mui/icons-material/Pause';

// Register ChartJS components
ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  BarElement,
  Filler
);

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [salaryData, setSalaryData] = useState([]);
  const [payRateData, setPayRateData] = useState([]);
  const [volumeData, setVolumeData] = useState([]);
  const [workflowStageData, setWorkflowStageData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get('/api/dashboard/stats');
        console.log('API Response:', res.data);
        setStats(res.data.data);
        console.log('Locations data:', res.data.data?.jobs?.locations);
        console.log('Priorities data:', res.data.data?.jobs?.priorities);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchStats();
      fetchSalaryComparison();
      fetchPayRateDistribution();
      fetchApplicationVolume();
      fetchWorkflowStageData();
    }
  }, [user]);

  const fetchSalaryComparison = async () => {
    try {
      const res = await axios.get('/api/dashboard/salary-comparison');
      setSalaryData(res.data.data);
    } catch (err) {
      console.error('Error fetching salary data:', err);
    }
  };

  const fetchPayRateDistribution = async () => {
    try {
      const res = await axios.get('/api/dashboard/pay-rate-distribution');
      setPayRateData(res.data.data);
    } catch (err) {
      console.error('Error fetching pay rate data:', err);
    }
  };

  const fetchApplicationVolume = async () => {
    try {
      const res = await axios.get('/api/dashboard/application-volume');
      setVolumeData(res.data.data);
    } catch (err) {
      console.error('Error fetching application volume:', err);
    }
  };


  const fetchWorkflowStageData = async () => {
    try {
      const res = await axios.get('/api/dashboard/workflow-stages');
      setWorkflowStageData(res.data.data);
    } catch (err) {
      console.error('Error fetching workflow stage data:', err);
    }
  };

  const MetricCard = ({ title, value, subtitle, icon, color }) => (
    <Card sx={{ height: '100%', border: `1px solid ${color}20`, borderRadius: 2 }}>
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
            {title}
          </Typography>
          <Box sx={{ color: color, opacity: 0.7 }}>
            {icon}
          </Box>
        </Box>
        <Typography variant="h3" sx={{ fontWeight: 'bold', color: color, mb: 1 }}>
          {value}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {subtitle}
        </Typography>
      </CardContent>
    </Card>
  );

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ mb: 4, fontWeight: 'bold' }}>
        Dashboard
      </Typography>

      {user && (
        <Box>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
              <CircularProgress />
            </Box>
          ) : error ? (
            <Typography color="error" sx={{ textAlign: 'center', py: 4 }}>
              {error}
            </Typography>
          ) : (
            <Box>
              {/* Top Metrics Row */}
              <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <MetricCard
                    title="Total Jobs"
                    value={stats?.jobs?.total || 0}
                    subtitle="all active positions"
                    icon={<TrendingUpIcon />}
                    color="#3b82f6"
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <MetricCard
                    title="Open Jobs"
                    value={stats?.jobs?.open || 0}
                    subtitle="currently recruiting"
                    icon={<WorkIcon />}
                    color="#10b981"
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <MetricCard
                    title="Closed Jobs"
                    value={stats?.jobs?.closed || 0}
                    subtitle="completed positions"
                    icon={<CloseIcon />}
                    color="#ef4444"
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <MetricCard
                    title="On Hold Jobs"
                    value={stats?.jobs?.onHold || 0}
                    subtitle="paused positions"
                    icon={<PauseIcon />}
                    color="#f59e0b"
                  />
                </Grid>
              </Grid>

              {/* Applicant Tracking Section */}
              <Paper sx={{ p: 3, mb: 4, borderRadius: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <TrendingUpIcon sx={{ mr: 1, color: '#3b82f6' }} />
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    Applicant Tracking
                  </Typography>
                </Box>
                <Grid container spacing={4}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                      Workflow Stage Status
                    </Typography>
                    <Box sx={{ height: 300, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                      {workflowStageData.length > 0 ? (
                        <Pie 
                          data={{
                            labels: workflowStageData.map(stage => stage.name),
                            datasets: [{
                              data: workflowStageData.map(stage => stage.count),
                              backgroundColor: workflowStageData.map(stage => stage.color || '#3b82f6'),
                              borderWidth: 0
                            }]
                          }}
                          options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                              legend: {
                                position: 'bottom',
                                labels: {
                                  padding: 20,
                                  usePointStyle: true
                                }
                              }
                            }
                          }}
                        />
                      ) : (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                          <Typography color="text.secondary">No workflow stage data available</Typography>
                        </Box>
                      )}
                    </Box>
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                      Application Timeline
                    </Typography>
                    <Box sx={{ height: 300 }}>
                      {volumeData.length > 0 ? (
                        <Line 
                          data={{
                            labels: volumeData.filter(item => item && item.id).map(item => `${item.id.month}/${item.id.day}`),
                            datasets: [{
                              label: 'Applications',
                              data: volumeData.filter(item => item && item.count !== undefined).map(item => item.count),
                              borderColor: '#10b981',
                              backgroundColor: 'rgba(16, 185, 129, 0.1)',
                              fill: true,
                              tension: 0.4,
                              pointBackgroundColor: '#10b981',
                              pointBorderColor: '#ffffff',
                              pointBorderWidth: 2,
                              pointRadius: 6
                            }]
                          }}
                          options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                              legend: {
                                display: false
                              }
                            },
                            scales: {
                              y: {
                                beginAtZero: true,
                                grid: {
                                  color: '#f3f4f6'
                                }
                              },
                              x: {
                                grid: {
                                  display: false
                                }
                              }
                            }
                          }}
                        />
                      ) : (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                          <Typography color="text.secondary">No application data available</Typography>
                        </Box>
                      )}
                    </Box>
                  </Grid>
                </Grid>
              </Paper>

              {/* Three Column Section */}
              <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid size={{ xs: 12, md: 4 }}>
                  <Paper sx={{ p: 3, height: '100%', borderRadius: 3, bgcolor: '#f0fdf4' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <WorkIcon sx={{ mr: 1, color: '#10b981' }} />
                      <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                        Job Status
                      </Typography>
                    </Box>
                    <Box sx={{ height: 200 }}>
                      {stats?.jobs && (
                        <Bar
                          data={{
                            labels: ['Open', 'In Progress', 'Completed'],
                            datasets: [{
                              data: [
                                stats.jobs.open,
                                stats.jobs.inProgress,
                                stats.jobs.completed
                              ],
                              backgroundColor: [
                                '#10b981',
                                '#3b82f6',
                                '#6b7280'
                              ],
                              borderRadius: 8,
                              borderSkipped: false
                            }]
                          }}
                          options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                              legend: {
                                display: false
                              },
                              datalabels: {
                                display: true,
                                color: 'white',
                                font: {
                                  weight: 'bold',
                                  size: 14
                                },
                                anchor: 'center',
                                align: 'center'
                              }
                            },
                            scales: {
                              y: {
                                beginAtZero: true,
                                grid: {
                                  display: false
                                },
                                ticks: {
                                  display: false
                                }
                              },
                              x: {
                                grid: {
                                  display: false
                                }
                              }
                            },
                            animation: {
                              onComplete: function(context) {
                                const ctx = context.chart.ctx;
                                ctx.font = 'bold 16px Arial';
                                ctx.fillStyle = 'white';
                                ctx.textAlign = 'center';
                                ctx.textBaseline = 'middle';
                                ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
                                ctx.shadowBlur = 2;
                                
                                context.chart.data.datasets.forEach((dataset, i) => {
                                  const meta = context.chart.getDatasetMeta(i);
                                  meta.data.forEach((bar, index) => {
                                    const data = dataset.data[index];
                                    if (data > 0) {
                                      // Calculate the center of the bar
                                      const centerY = bar.y + (bar.height / 2);
                                      ctx.fillText(data, bar.x, centerY);
                                    }
                                  });
                                });
                                
                                // Reset shadow
                                ctx.shadowColor = 'transparent';
                                ctx.shadowBlur = 0;
                              }
                            }
                          }}
                        />
                      )}
                    </Box>
                  </Paper>
                </Grid>

                <Grid size={{ xs: 12, md: 4 }}>
                  <Paper sx={{ p: 3, height: '100%', borderRadius: 3, bgcolor: '#fef7ff' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#8b5cf6', mr: 1 }} />
                        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                          Job Locations
                        </Typography>
                      </Box>
                      <Chip 
                        label={`${stats?.jobs?.locations?.length || 0} locations`}
                        size="small"
                        sx={{ 
                          bgcolor: '#8b5cf6',
                          color: 'white',
                          fontWeight: 'bold'
                        }}
                      />
                    </Box>
                    
                    {/* Progress bars for top locations */}
                    <Box sx={{ mb: 2 }}>
                      {stats?.jobs?.locations && stats.jobs.locations.length > 0 ? (
                        stats.jobs.locations.slice(0, 5).map((location, index) => {
                          const maxCount = Math.max(...(stats.jobs.locations.map(l => l.count) || [1]));
                          const percentage = (location.count / maxCount) * 100;
                          const colors = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'];
                          
                          console.log('Rendering location:', location.name, 'with count:', location.count);
                          
                          return (
                            <Box key={location.id || index} sx={{ mb: 2 }}>
                              {/* Location name above the bar - ALWAYS VISIBLE */}
                              <Typography variant="body2" sx={{ 
                                fontWeight: 700, 
                                fontSize: '0.9rem',
                                mb: 0.8,
                                color: '#1f2937',
                                lineHeight: 1.2
                              }}>
                                {location.name || `Location ${index + 1}`}
                              </Typography>
                              
                              {/* Progress bar with count */}
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                <Box sx={{ 
                                  flex: 1,
                                  height: 10, 
                                  bgcolor: '#e5e7eb', 
                                  borderRadius: 5,
                                  overflow: 'hidden',
                                  position: 'relative',
                                  boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.1)'
                                }}>
                                  <Box sx={{ 
                                    width: `${Math.max(percentage, 5)}%`, // Minimum 5% width for visibility
                                    height: '100%', 
                                    bgcolor: colors[index],
                                    borderRadius: 5,
                                    transition: 'width 0.5s ease-in-out',
                                    boxShadow: `0 1px 3px ${colors[index]}40`
                                  }} />
                                </Box>
                                <Typography variant="body2" sx={{ 
                                  fontWeight: 'bold', 
                                  color: colors[index],
                                  minWidth: '35px',
                                  textAlign: 'right',
                                  fontSize: '0.875rem'
                                }}>
                                  {location.count}
                                </Typography>
                              </Box>
                            </Box>
                          );
                        })
                      ) : (
                        <Box sx={{ textAlign: 'center', py: 2 }}>
                          <Typography variant="body2" color="text.secondary">
                            No location data available
                          </Typography>
                        </Box>
                      )}
                    </Box>

                    {/* Summary stats */}
                    <Box sx={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      pt: 2, 
                      borderTop: '1px solid #e5e7eb',
                      mt: 'auto'
                    }}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#8b5cf6' }}>
                          {stats?.jobs?.total || 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Total Jobs
                        </Typography>
                      </Box>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#10b981' }}>
                          {stats?.jobs?.locations?.length || 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Locations
                        </Typography>
                      </Box>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#f59e0b' }}>
                          {stats?.jobs?.locations?.length > 0 ? 
                            Math.round((stats?.jobs?.total || 0) / stats.jobs.locations.length) : 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Avg/Location
                        </Typography>
                      </Box>
                    </Box>
                  </Paper>
                </Grid>

                <Grid size={{ xs: 12, md: 4 }}>
                  <Paper sx={{ p: 3, height: '100%', borderRadius: 3, bgcolor: '#fff7ed' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#f59e0b', mr: 1 }} />
                        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                          Priority vs Deadline
                        </Typography>
                      </Box>
                      <Chip 
                        label={`${stats?.jobs?.priorities?.length || 0} priorities`}
                        size="small"
                        sx={{ 
                          bgcolor: '#f59e0b',
                          color: 'white',
                          fontWeight: 'bold'
                        }}
                      />
                    </Box>
                    
                    <Box sx={{ mb: 2 }}>
                      {stats?.jobs?.priorities && stats.jobs.priorities.length > 0 ? (
                        stats.jobs.priorities.slice(0, 3).map((priority, index) => (
                          <Box key={priority.id} sx={{ mb: 2.5 }}>
                            {/* Priority header with average days */}
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                              <Typography variant="body2" sx={{ 
                                fontWeight: 700, 
                                fontSize: '0.9rem',
                                color: '#1f2937'
                              }}>
                                {priority.name}
                              </Typography>
                              <Chip 
                                label={`${Math.abs(Math.round(priority.avgDaysToDeadline))} days avg`}
                                size="small"
                                sx={{ 
                                  bgcolor: priority.avgDaysToDeadline < 0 ? '#ef4444' : priority.avgDaysToDeadline < 7 ? '#f59e0b' : '#10b981',
                                  color: 'white',
                                  fontWeight: 'bold',
                                  fontSize: '0.75rem'
                                }}
                              />
                            </Box>
                            
                            {/* Job titles list */}
                            <Box sx={{ pl: 1 }}>
                              {priority.jobs && priority.jobs.length > 0 ? (
                                priority.jobs.slice(0, 2).map((job, jobIndex) => (
                                  <Box key={job.id} sx={{ mb: 0.8 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                      <Typography variant="caption" sx={{ 
                                        color: '#6b7280',
                                        fontSize: '0.75rem',
                                        fontWeight: 500,
                                        flex: 1,
                                        mr: 1,
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap'
                                      }}>
                                        • {job.title || 'Untitled Job'}
                                      </Typography>
                                      <Typography variant="caption" sx={{ 
                                        color: job.daysToDeadline === null ? '#6b7280' : 
                                               job.daysToDeadline < 0 ? '#ef4444' : 
                                               job.daysToDeadline < 7 ? '#f59e0b' : '#10b981',
                                        fontSize: '0.7rem',
                                        fontWeight: 'bold',
                                        minWidth: '45px',
                                        textAlign: 'right'
                                      }}>
                                        {job.daysToDeadline === null ? 'No deadline' : `${Math.round(job.daysToDeadline)}d`}
                                      </Typography>
                                    </Box>
                                  </Box>
                                ))
                              ) : (
                                <Typography variant="caption" sx={{ color: '#9ca3af', fontSize: '0.75rem' }}>
                                  No jobs available
                                </Typography>
                              )}
                              {priority.jobs && priority.jobs.length > 2 && (
                                <Typography variant="caption" sx={{ 
                                  color: '#6b7280', 
                                  fontSize: '0.7rem',
                                  fontStyle: 'italic'
                                }}>
                                  +{priority.jobs.length - 2} more jobs
                                </Typography>
                              )}
                            </Box>
                          </Box>
                        ))
                      ) : (
                        <Box sx={{ textAlign: 'center', py: 2 }}>
                          <Typography variant="body2" color="text.secondary">
                            No priority data available
                          </Typography>
                        </Box>
                      )}
                    </Box>

                    {/* Summary stats */}
                    <Box sx={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      pt: 2, 
                      borderTop: '1px solid #e5e7eb',
                      mt: 'auto'
                    }}>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#f59e0b' }}>
                          {stats?.jobs?.priorities?.reduce((sum, p) => sum + p.count, 0) || 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Total Jobs
                        </Typography>
                      </Box>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#ef4444' }}>
                          {stats?.jobs?.priorities?.filter(p => p.avgDaysToDeadline < 0).length || 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Overdue
                        </Typography>
                      </Box>
                      <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#10b981' }}>
                          {stats?.jobs?.priorities?.filter(p => p.avgDaysToDeadline >= 7).length || 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          On Track
                        </Typography>
                      </Box>
                    </Box>
                  </Paper>
                </Grid>
              </Grid>

              {/* Compensation Analysis Section */}
              <Paper sx={{ p: 3, borderRadius: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#f59e0b', mr: 1 }} />
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    Compensation Analysis
                  </Typography>
                </Box>
                <Grid container spacing={4}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                      Salary Expectation vs Offer
                    </Typography>
                    <Box sx={{ height: 300 }}>
                      {salaryData.length > 0 ? (
                        <Scatter
                          data={{
                            datasets: [{
                              label: 'Salary Comparison',
                              data: salaryData.map(item => ({
                                x: item.expectedSalary,
                                y: item.offeredSalary
                              })),
                              backgroundColor: '#3b82f6',
                              pointRadius: 6,
                              pointHoverRadius: 8
                            }]
                          }}
                          options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                              legend: {
                                display: false
                              }
                            },
                            scales: {
                              x: {
                                title: {
                                  display: true,
                                  text: 'Expected Salary ($)'
                                },
                                grid: {
                                  color: '#f3f4f6'
                                }
                              },
                              y: {
                                title: {
                                  display: true,
                                  text: 'Offered Salary ($)'
                                },
                                grid: {
                                  color: '#f3f4f6'
                                }
                              }
                            }
                          }}
                        />
                      ) : (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                          <Typography color="text.secondary">No salary comparison data available</Typography>
                        </Box>
                      )}
                    </Box>
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                      Pay Rate Distribution
                    </Typography>
                    <Box sx={{ height: 300 }}>
                      {payRateData.length > 0 ? (
                        <Pie
                          data={{
                            labels: payRateData.map(item => item.name),
                            datasets: [{
                              data: payRateData.map(item => item.count),
                              backgroundColor: [
                                '#3b82f6',
                                '#10b981',
                                '#f59e0b',
                                '#ef4444',
                                '#8b5cf6'
                              ],
                              borderWidth: 0
                            }]
                          }}
                          options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                              legend: {
                                position: 'bottom',
                                labels: {
                                  padding: 20,
                                  usePointStyle: true
                                }
                              }
                            }
                          }}
                        />
                      ) : (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                          <Typography color="text.secondary">No pay rate data available</Typography>
                        </Box>
                      )}
                    </Box>
                  </Grid>
                </Grid>
              </Paper>
            </Box>
          )}
        </Box>
      )}

      <Button
        variant="contained"
        color="error"
        onClick={logout}
        sx={{ mt: 4 }}
      >
        Logout
      </Button>
    </Container>
  );
};

export default Dashboard;
