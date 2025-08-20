const loggers = require('./logger');

class ErrorResponse extends Error {
  constructor(message, statusCode, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    
    // Capture stack trace
    console.error(`${statusCode || 500}: ${message}`);
    
    // Capture stack trace for debugging
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ErrorResponse;
