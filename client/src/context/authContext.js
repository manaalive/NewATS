import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Set auth token in axios headers and localStorage
  const setAuthToken = useCallback((token) => {
    if (token && typeof token === 'string' && token.trim() !== '') {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      localStorage.setItem('token', token);
      setToken(token);
      setIsAuthenticated(true);
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('token');
      setToken(null);
      setIsAuthenticated(false);
    }
  }, []);

  // Logout function
  const logout = useCallback(() => {
    console.log('Logging out user...');
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
    delete axios.defaults.headers.common['Authorization'];
    localStorage.removeItem('token');
  }, []);

  // Load user data from server
  const loadUser = useCallback(async (authToken) => {
    try {
      console.log('Loading user with token:', authToken ? 'exists' : 'missing');
      
      if (!authToken) {
        console.log('No token provided to loadUser');
      setLoading(false);
      return null;
      }

      // Set the token in headers before making the request
      axios.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;

      const response = await axios.get('/api/auth/me');
      console.log('User data loaded:', response.data);

      const userData = response.data;
      
      // Ensure roles array exists
      if (!userData.roles && userData.role) {
        userData.roles = [userData.role];
      }

      setUser(userData);
      setToken(authToken);
      setIsAuthenticated(true);
      setLoading(false);
      
      return userData;
    } catch (error) {
      console.error('Error loading user:', error.response?.data || error.message);
      
      // If token is invalid, clear everything
      if (error.response?.status === 401) {
        logout();
      }
      
      setLoading(false);
      return null;
    }
  }, [logout]);

  // Login function
  const login = useCallback(async (credentials) => {
    try {
      console.log('Attempting login...');
      setLoading(true);
      
      const response = await axios.post('/api/auth/login', credentials);
      console.log('Login response:', response.data);
      
      const { token: authToken, user: userData } = response.data;
      
      if (!authToken) {
        throw new Error('No token received from server');
      }

      // Set token in axios headers and localStorage
      setAuthToken(authToken);
      
      // Set user data
      const userWithRoles = {
        ...userData,
        roles: userData.roles || [userData.role]
      };
      
      setUser(userWithRoles);
      setIsAuthenticated(true);
      setLoading(false);
      
      console.log('Login successful, user set:', userWithRoles);
      
      return { token: authToken, user: userWithRoles };
    } catch (error) {
      console.error('Login error:', error.response?.data || error.message);
      logout();
      setLoading(false);
      throw error;
    }
  }, [setAuthToken, logout]);

  // Register function
  const register = useCallback(async (userData) => {
    try {
      setLoading(true);
      const response = await axios.post('/api/auth/register', userData);
      
      const { token: authToken, user } = response.data;
      setAuthToken(authToken);
      setUser(user);
      setIsAuthenticated(true);
      setLoading(false);
      
      return response.data;
    } catch (error) {
      console.error('Registration error:', error.response?.data || error.message);
      logout();
      setLoading(false);
      throw error;
    }
  }, [setAuthToken, logout]);

  // Check if user has specific role
  const hasRole = useCallback((role) => {
    return user?.roles?.includes(role) || user?.role === role;
  }, [user]);

  // Initialize authentication on app start
  useEffect(() => {
    const initAuth = async () => {
      console.log('Initializing authentication...');
      const storedToken = localStorage.getItem('token');
      
      if (storedToken && storedToken.trim() !== '') {
        console.log('Found stored token, loading user...');
        const userData = await loadUser(storedToken);
        if (!userData) {
          console.log('Failed to load user with stored token - invalid token');
          logout();
        }
      } else {
        console.log('No stored token found');
        setLoading(false);
      }
    };

    initAuth();
  }, [loadUser, logout]);

  const contextValue = {
    user,
    token,
    loading,
    isAuthenticated,
    login,
    register,
    logout,
    loadUser,
    hasRole
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
