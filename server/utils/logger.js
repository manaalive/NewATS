const fs = require('fs');
const path = require('path');
const winston = require('winston');
const { combine, timestamp, printf, json } = winston.format;

// Create logs directory if it doesn't exist
const logDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

// Custom log formats
const textFormat = printf(({ level, message, timestamp }) => {
  return `${timestamp} [${level.toUpperCase()}]: ${message}`;
});

// Configure loggers
const createLogger = (filename, level = 'info', format = 'text') => {
  return winston.createLogger({
    level,
    format: combine(
      timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      format === 'json' ? json() : textFormat
    ),
    transports: [
      new winston.transports.File({ 
        filename: path.join(logDir, filename),
        maxsize: 5242880, // 5MB
        maxFiles: 5
      })
    ]
  });
};

// Main loggers
const loggers = {
  error: createLogger('error.log', 'error'),
  app: createLogger('application.log'),
  audit: createLogger('audit.log', 'info', 'json'),
  access: createLogger('access.log', 'info', 'json'),
  transaction: createLogger('transactions.log', 'info', 'json'),
  performance: createLogger('performance.log', 'info', 'json')
};

// Add console logging in development
if (process.env.NODE_ENV !== 'production') {
  Object.values(loggers).forEach(logger => {
    logger.add(new winston.transports.Console({
      format: winston.format.simple()
    }));
  });
}

// Helper methods
loggers.change = (message, metadata = {}) => {
  loggers.app.info(`CHANGE: ${message}`, metadata);
};

loggers.security = (event, user, metadata = {}) => {
  loggers.audit.info('SECURITY_EVENT', { 
    event,
    user: user ? user.id : 'system',
    ...metadata 
  });
};

// Error logging wrapper
loggers.errorHandler = (error, context = '') => {
  if (error instanceof Error) {
    loggers.error.error(`${context}: ${error.message}`, { stack: error.stack });
  } else {
    loggers.error.error(`${context}: ${error}`);
  }
};

module.exports = loggers;
