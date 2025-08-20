# Server Scripts Organization

This directory contains all utility scripts, testing tools, and maintenance scripts organized by category for better maintainability and easier navigation.

## Folder Structure

```
server/scripts/
├── database/         # Database-related scripts
├── users/           # User management scripts
├── testing/         # Testing and validation scripts
├── utilities/       # General utility scripts
├── debugging/       # Debugging and troubleshooting scripts
└── README.md        # This file
```

## Scripts by Category

### 📊 Database Scripts (`database/`)
Scripts for database connectivity, validation, and system checks.

- `check-databases.js` - Validates database connections and configurations
- `check-kavin-ats-system.js` - Specific system check for user "kavin" access issues
- `test-db-connection.js` - Tests database connectivity and performance

**Usage:**
```bash
node server/scripts/database/check-databases.js
node server/scripts/database/test-db-connection.js
```

### 👥 User Management Scripts (`users/`)
Scripts for user administration, role management, and user-related operations.

- `assign-test-roles.js` - Assigns test roles to users for development
- `check-kavin-user.js` - Checks specific user "kavin" configuration
- `check-test-users.js` - Validates test user accounts
- `checkRecruiters.js` - Lists and validates recruiter accounts
- `checkUser.js` - General user account validation
- `checkUserRoles.js` - Validates user role assignments
- `deleteUser.js` - Safely removes user accounts
- `list-all-users.js` - Lists all users in the system
- `listUsers.js` - Alternative user listing script

**Usage:**
```bash
node server/scripts/users/list-all-users.js
node server/scripts/users/check-kavin-user.js
node server/scripts/users/assign-test-roles.js
```

### 🧪 Testing Scripts (`testing/`)
Scripts for testing authentication, validation, and system functionality.

- `test_login.ps1` - PowerShell script for login testing
- `test-auto-application-creation.js` - Tests automatic application creation
- `test-workflow-api.js` - Tests workflow API endpoints
- `testBcrypt.js` - Tests password hashing functionality
- `testBcryptVersion.js` - Validates bcrypt version compatibility
- `testlogin.js` - Tests login functionality
- `testPasswordFlow.js` - Tests password reset flow
- `testSMTP.js` - Tests email/SMTP configuration
- `testSpecificHash.js` - Tests specific hash validation
- `verifyPassword.js` - Password verification utility

**Usage:**
```bash
node server/scripts/testing/test-db-connection.js
node server/scripts/testing/testlogin.js
powershell server/scripts/testing/test_login.ps1
```

### 🔧 Utility Scripts (`utilities/`)
General maintenance, migration, and administrative utilities.

- `cleanup-duplicate-applications.js` - Removes duplicate application records
- `create-applicant-applications.js` - Creates applicant-application relationships
- `directMongoUpdate.js` - Direct MongoDB update operations
- `generateAdminHash.js` - Generates admin password hashes
- `manualReset.js` - Manual system reset utility
- `reset-sequence-counter.js` - Resets ID sequence counters
- `run-applicant-migration.js` - Runs applicant-specific migrations
- `run-migration.js` - **Main migration runner script**
- `run-new-workflow-seed.js` - Seeds new workflow data
- `seed.js` - Database seeding utility
- `verify-auto-creation.js` - Verifies automatic record creation

**Usage:**
```bash
node server/scripts/utilities/run-migration.js
node server/scripts/utilities/seed.js
node server/scripts/utilities/cleanup-duplicate-applications.js
```

### 🐛 Debugging Scripts (`debugging/`)
Scripts for troubleshooting, debugging, and system diagnostics.

- `check-documents.js` - Validates document integrity
- `check-rob-applications.js` - Checks specific user applications

**Usage:**
```bash
node server/scripts/debugging/check-documents.js
node server/scripts/debugging/check-rob-applications.js
```

## Key Scripts for Common Tasks

### Database Operations
```bash
# Check database connectivity
node server/scripts/database/test-db-connection.js

# Run migrations
node server/scripts/utilities/run-migration.js

# Seed database
node server/scripts/utilities/seed.js
```

### User Management
```bash
# List all users
node server/scripts/users/list-all-users.js

# Check specific user
node server/scripts/users/check-kavin-user.js

# Assign test roles
node server/scripts/users/assign-test-roles.js
```

### System Testing
```bash
# Test login functionality
node server/scripts/testing/testlogin.js

# Test SMTP configuration
node server/scripts/testing/testSMTP.js

# Test workflow API
node server/scripts/testing/test-workflow-api.js
```

### Maintenance
```bash
# Clean up duplicates
node server/scripts/utilities/cleanup-duplicate-applications.js

# Reset sequence counters
node server/scripts/utilities/reset-sequence-counter.js

# Manual system reset
node server/scripts/utilities/manualReset.js
```

## Important Notes

### Migration Scripts
- **Primary migration runner**: `server/scripts/utilities/run-migration.js`
- Always backup database before running migrations
- Run migrations in development environment first

### User Scripts
- **User "kavin" specific**: Several scripts address the original access issue
- Test user scripts are for development environments only
- Always verify user operations in staging before production

### Testing Scripts
- Testing scripts should be run in development/staging environments
- Some scripts may modify data - use with caution
- PowerShell script requires Windows environment

### Security Considerations
- Scripts with database write access should be used carefully
- Password-related scripts contain sensitive operations
- Always review script contents before execution in production

## Script Dependencies

Most scripts require:
- Node.js environment
- Database connection configured
- Appropriate environment variables set
- Required npm packages installed

## Recent Organization Changes

**August 10, 2025**: Organized all utility scripts from server root into categorized folders for better maintainability and easier navigation.

## Adding New Scripts

When adding new scripts:
1. Place in appropriate category folder
2. Follow existing naming conventions
3. Add documentation to this README
4. Include usage examples
5. Consider security implications

## Troubleshooting

### Common Issues
1. **Permission errors**: Ensure proper file permissions
2. **Database connection**: Verify database is running and accessible
3. **Environment variables**: Check .env file configuration
4. **Dependencies**: Ensure all npm packages are installed

### Getting Help
- Check script comments for specific usage instructions
- Review error messages for debugging information
- Test scripts in development environment first
- Backup data before running maintenance scripts

## Related Documentation
- Database migrations: `server/migrations/README.md`
- API documentation: `docs/`
- RBAC implementation: `docs/RBAC_IMPLEMENTATION_GUIDE.md`
