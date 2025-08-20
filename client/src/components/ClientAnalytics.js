import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Card,
  CardContent,
  Typography,
  Grid,
  CircularProgress,
  Box
} from '@mui/material';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  ResponsiveContainer
} from 'recharts';

const ClientAnalytics = ({ clientId }) => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await axios.get(`/api/clients/${clientId}/analytics`);
        setAnalytics(res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };

    if (clientId) {
      fetchAnalytics();
    }
  }, [clientId]);

  if (loading) return <CircularProgress />;
  if (error) return <Typography color="error">{error}</Typography>;

  const chartData = [
    {
      name: 'Jobs',
      Total: analytics.totalJobsPosted,
      Active: analytics.activeJobsCount
    },
    {
      name: 'Hires',
      hired: analytics.hiredCandidatesCount
    }
  ];

  return (
    <Box sx={{ mt: 4 }}>
      <Grid container spacing={3} display="grid" gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr' }}>
        <Grid>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Job Statistics
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Total" fill="#8884d8" />
                  <Bar dataKey="Active" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Performance Metrics
              </Typography>
              <Grid container spacing={2} display="grid" gridTemplateColumns="1fr 1fr">
                <Grid>
                  <Typography variant="body1">
                    Total Hires: {analytics.hiredCandidatesCount}
                  </Typography>
                </Grid>
                <Grid>
                  <Typography variant="body1">
                    Avg Time to Hire: {analytics.avgTimeToHire} days
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ClientAnalytics;
