const express = require('express');
const cors = require('cors');
const path = require('path'); // Moved to the top
require('dotenv').config({ path: path.join(__dirname, '.env') });

// Check if we should use PostgreSQL
const usePostgreSQL = process.env.USE_POSTGRESQL === 'true';
console.log(`🔧 Database Mode: ${usePostgreSQL ? 'PostgreSQL' : 'MongoDB'} (ENV: ${process.env.USE_POSTGRESQL})`);

// Verify required environment variables
let requiredEnvVars = ['JWT_SECRET', 'JWT_EXPIRE', 'SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASSWORD'];
if (usePostgreSQL) {
  requiredEnvVars.push('DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD');
}

const missingVars = requiredEnvVars.filter(v => !process.env[v]);
if (missingVars.length > 0) {
  console.error('Missing required environment variables:', missingVars);
  process.exit(1);
}

const app = express();

// Enhanced request logging middleware
app.use((req, res, next) => {
  console.log('Incoming request:', {
    method: req.method,
    originalUrl: req.originalUrl,
    path: req.path,
    baseUrl: req.baseUrl,
    headers: req.headers,
    time: new Date().toISOString()
  });
  next();
});

// Standard Middleware
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? process.env.FRONTEND_URL || 'http://localhost:3000'
    : 'http://localhost:3000',
  credentials: true
}));
const accessLogger = require('./middleware/accessLogger');
app.use(accessLogger);
app.use(express.json({
  verify: (req, res, buf) => {
    try {
      JSON.parse(buf.toString());
    } catch (e) {
      console.error('Invalid JSON received:', buf.toString());
      throw new Error('Invalid JSON');
    }
  },
  strict: true
}));

// Database Connection
if (usePostgreSQL) {
  console.log('🐘 Initializing PostgreSQL connection...');
  const { initializeModels } = require('./models/sequelize');
  
  initializeModels()
    .then(() => {
      console.log('✅ PostgreSQL connection established successfully');
      console.log('✅ Sequelize model associations set up successfully');
      
      // Initialize workflow automation scheduler (if needed for PostgreSQL)
      // const WorkflowScheduler = require('./jobs/workflowScheduler');
      // WorkflowScheduler.initializeScheduledJobs();
    })
    .catch(err => {
      console.error('❌ PostgreSQL connection error:', err);
      process.exit(1);
    });
}

// Mount routers
console.log('Mounting routers...');

// Use database-appropriate auth middleware
const authMiddleware = usePostgreSQL ? 
  require('./middleware/auth-postgresql') : 
  require('./middleware/auth');

app.use('/api/auth', require('./routes/auth'));

// Use PostgreSQL routes for users and roles
console.log('Using PostgreSQL routes for users and roles');
app.use('/api/users', require('./routes/users-postgresql'));
app.use('/api/roles', require('./routes/roles-postgresql'));

app.use('/api/jobs', 
  authMiddleware.protect,
  require('./routes/jobs')
);
app.use('/api/applicants', 
  authMiddleware.protect,
  require('./routes/applicants')
);
app.use('/api/applicant-applications', 
  authMiddleware.protect,
  require('./routes/applicantApplications')
);
app.use('/api/workflow', 
  authMiddleware.protect,
  require('./routes/workflow')
);
app.use('/api/clients', 
  authMiddleware.protect,
  require('./routes/clients')
);
app.use('/api/reports', 
  authMiddleware.protect,
  require('./routes/reports')
);
app.use('/api/jobstatuses', 
  authMiddleware.protect,
  require('./routes/jobStatuses')
);
app.use('/api/jobtypes', 
  authMiddleware.protect,
  require('./routes/jobTypes')
);
console.log('Mounting joblocations router');
app.use('/api/joblocations', 
  authMiddleware.protect,
  require('./routes/jobLocations')
);
console.log('Joblocations router mounted at /api/joblocations');

app.use('/api/dashboard', 
  authMiddleware.protect,
  require('./routes/dashboard')
);

app.use('/api/currencies', 
  authMiddleware.protect,
  require('./routes/currencies')
);

app.use('/api/payratetypes', 
  authMiddleware.protect,
  require('./routes/payRateTypes')
);

app.use('/api/priorities', 
  authMiddleware.protect,
  require('./routes/priorities')
);
app.use('/api/work-statuses', 
  authMiddleware.protect,
  require('./routes/workStatuses')
);

// Use database-appropriate auth middleware for leads
const leadsAuthMiddleware = usePostgreSQL ? 
  require('./middleware/auth-postgresql') : 
  require('./middleware/auth');

app.use('/api/leads', 
  leadsAuthMiddleware.protect,
  require('./routes/leads')
);

app.use('/api/workflow-automation', 
  authMiddleware.protect,
  require('./routes/workflowAutomation')
);

app.use('/api/id-generation', 
  authMiddleware.protect,
  require('./routes/idGeneration')
);


// Explicit 404 for undefined API routes
app.all('/api/*', (req, res) => {
  res.status(404).json({ 
    success: false,
    error: 'API endpoint not found'
  });
});

// Test protected route
app.get('/api/test', authMiddleware.protect, (req, res) => {
  res.json({ success: true, user: req.user });
});

const errorHandler = require('./middleware/errorHandler');

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '../../uploads')));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Serve static files from React app
app.use(express.static(path.join(__dirname, '../client/build')));

// Handle React routing, return all non-API requests to React app
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(__dirname, '../client/build', 'index.html'));
  } else {
    res.status(404).json({ msg: 'API route not found' });
  }
});

// Error handler middleware (must be after all routes)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
