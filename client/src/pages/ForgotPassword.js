import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { TextField, Button, Container, Typography, Box } from '@mui/material';
import authService from '../services/authService';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    // Clear any existing messages when component mounts
    setMessage('');
    setError('');
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await authService.forgotPassword(email);
      setMessage('If an account exists with this email, you will receive a reset link');
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setError(err.message || 'Failed to send reset email');
    }
  };

  return (
    <Container maxWidth="sm">
      <Box sx={{ mt: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Typography component="h1" variant="h5">
          Reset Password
        </Typography>
        <Box sx={{ mt: 1, textAlign: 'center' }}>
          <Button 
            component={Link} 
            to="/login" 
            variant="text" 
            size="small"
          >
            Back to Login
          </Button>
        </Box>
        {error && <Typography color="error">{error}</Typography>}
        {message && (
          <Box sx={{ mt: 2 }}>
            <Typography color="textSecondary">{message}</Typography>
            <Button 
              variant="outlined" 
              sx={{ mt: 2 }}
              onClick={handleSubmit}
            >
              Resend Reset Link
            </Button>
          </Box>
        )}
        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
          <TextField
            margin="normal"
            required
            fullWidth
            label="Email Address"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
          >
            Send Reset Link
          </Button>
        </Box>
      </Box>
    </Container>
  );
};

export default ForgotPassword;
