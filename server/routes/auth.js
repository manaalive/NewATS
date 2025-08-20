const express = require('express');
const router = express.Router({ mergeParams: true });
const crypto = require('crypto');

// Database switcher - use PostgreSQL or MongoDB controllers based on environment
const usePostgreSQL = process.env.USE_POSTGRESQL === 'true';

let authController, authMiddleware, UserModel;

if (usePostgreSQL) {
  console.log('🐘 Using PostgreSQL auth controller');
  authController = require('../controllers/auth-postgresql');
  authMiddleware = require('../middleware/auth-postgresql');
  // UserModel will be loaded from Sequelize models
} else {
  console.log('🍃 Using MongoDB auth controller');
  authController = require('../controllers/auth');
  authMiddleware = require('../middleware/auth');
  UserModel = require('../models/User');
}

const { 
  register, 
  login, 
  getMe,
  updateProfile,
  forgotPassword,
  resetPassword 
} = authController;

const { protect } = authMiddleware;

// Register route
router.post('/register', register);

// Login route
router.post('/login', login);

// Get current user route
router.get('/me', protect, getMe);

// Update profile route
router.put('/profile', protect, updateProfile);

// Password reset routes
router.post('/forgot-password', (req, res, next) => {
  console.log('Forgot password route hit:', {
    email: req.body.email,
    time: new Date().toISOString()
  });
  forgotPassword(req, res, next).catch(err => {
    console.error('Unhandled error in forgot password:', {
      message: err.message,
      stack: err.stack,
      requestBody: req.body
    });
    res.status(500).json({ msg: 'Server error' });
  });
});
router.route('/reset-password')
  .get(async (req, res) => {
    try {
      console.log('Processing password reset request for token:', req.query.token);
      
      if (!req.query.token) {
        console.error('No token provided in request');
        return res.status(400).send('Reset token is required');
      }

      // Get user associated with token
      const resetPasswordToken = crypto
        .createHash('sha256')
        .update(req.query.token)
        .digest('hex');

      console.log('Hashed token:', resetPasswordToken);
      
      let user;
      if (usePostgreSQL) {
        const { User } = require('../models/sequelize');
        user = await User.findOne({
          where: {
            resetPasswordToken,
            resetPasswordExpire: { [require('sequelize').Op.gt]: new Date() }
          }
        });
      } else {
        user = await UserModel.findOne({
          resetPasswordToken,
          resetPasswordExpire: { $gt: Date.now() }
        }).select('+resetPasswordExpire');
      }

      console.log('User query result:', user ? user.email : 'No user found');

      if (!user) {
        const errorDetails = {
          error: 'Invalid reset token',
          token: req.query.token,
          hashedToken: resetPasswordToken,
          time: new Date()
        };
        console.error('Invalid reset token:', errorDetails);
        return res.status(400).send('Invalid or expired token');
      }

      // Send HTML form with token and email
      res.status(200).send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Reset Password</title>
          <style>
            body { font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; }
            h1 { color: #333; }
            .form-group { margin-bottom: 15px; }
            label { display: block; margin-bottom: 5px; }
            input { width: 100%; padding: 8px; box-sizing: border-box; }
            button { background: #0066cc; color: white; border: none; padding: 10px 15px; cursor: pointer; }
            .error { color: red; }
          </style>
        </head>
        <body>
          <h1>Reset Password for ${user.email}</h1>
          <form id="resetForm">
            <input type="hidden" name="token" value="${req.query.token}">
            <div class="form-group">
              <label for="password">New Password</label>
              <input type="password" id="password" name="password" required>
            </div>
            <div class="form-group">
              <label for="confirmPassword">Confirm New Password</label>
              <input type="password" id="confirmPassword" name="confirmPassword" required>
            </div>
            <button type="submit">Reset Password</button>
            <div id="error" class="error"></div>
          </form>
          <script>
            document.getElementById('resetForm').addEventListener('submit', async (e) => {
              e.preventDefault();
              const form = e.target;
              const errorEl = document.getElementById('error');
              
              if (form.password.value !== form.confirmPassword.value) {
                errorEl.textContent = 'Passwords do not match';
                return;
              }

              try {
                const response = await fetch('/api/auth/reset-password', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    token: form.token.value,
                    password: form.password.value
                  })
                });

                if (!response.ok) throw new Error(await response.text());
                alert('Password reset successfully!');
                window.location.href = '/login';
              } catch (err) {
                errorEl.textContent = err.message || 'Failed to reset password';
              }
            });
          </script>
        </body>
        </html>
      `);
    } catch (err) {
      res.status(500).send('Server error');
    }
  })
  .post(resetPassword);

module.exports = router;
