const mongoose = require('mongoose');
const Role = require('../models/Role');

const defaultRoles = [
  {
    name: 'admin',
    description: 'System Administrator with full access to all features and settings',
    permissions: [
      // User Management - Full Access
      'user:read', 'user:write', 'user:delete', 'user:read:all', 'user:read:own', 
      'user:read:subordinates', 'user:manage:subordinates',
      
      // Role Management - Full Access
      'role:read', 'role:write', 'role:delete', 'role:assign',
      
      // Job Management - Full Access
      'job:read', 'job:write', 'job:delete', 'job:read:all', 'job:read:own', 
      'job:read:assigned', 'job:publish', 'job:archive', 'job:assign',
      
      // Client Management - Full Access
      'client:read', 'client:write', 'client:delete', 'client:read:all', 
      'client:read:assigned', 'client:assign',
      
      // Applicant Management - Full Access
      'applicant:read', 'applicant:write', 'applicant:delete', 'applicant:read:all', 
      'applicant:read:assigned', 'applicant:interview', 'applicant:hire', 
      'applicant:reject', 'applicant:move_stage',
      
      // Application Management - Full Access
      'application:read', 'application:write', 'application:delete', 'application:read:all', 
      'application:read:assigned', 'application:review', 'application:approve',
      
      // System Configuration - Full Access
      'jobstatus:read', 'jobstatus:write', 'jobstatus:delete',
      'joblocation:read', 'joblocation:write', 'joblocation:delete',
      'jobtype:read', 'jobtype:write', 'jobtype:delete',
      'priority:read', 'priority:write', 'priority:delete',
      'workstatus:read', 'workstatus:write', 'workstatus:delete',
      
      // Reporting & Analytics - Full Access
      'reports:read', 'reports:generate', 'reports:export', 'analytics:read', 'dashboard:read',
      
      // Workflow Management - Full Access
      'workflow:read', 'workflow:write', 'workflow:execute', 'workflow:manage',
      
      // System Administration - Full Access
      'system:backup', 'system:restore', 'system:logs', 'system:settings',
      
      // Audit & Security - Full Access
      'audit:read', 'security:manage', 'permissions:manage'
    ]
  },
  {
    name: 'hr',
    description: 'HR Manager with comprehensive access to user and job management',
    permissions: [
      // User Management - Limited
      'user:read', 'user:write', 'user:read:all', 'user:read:subordinates', 'user:manage:subordinates',
      
      // Role Management - Read Only
      'role:read',
      
      // Job Management - Full Access
      'job:read', 'job:write', 'job:delete', 'job:read:all', 'job:publish', 'job:archive', 'job:assign',
      
      // Client Management - Full Access
      'client:read', 'client:write', 'client:read:all', 'client:assign',
      
      // Applicant Management - Full Access
      'applicant:read', 'applicant:write', 'applicant:read:all', 'applicant:interview', 
      'applicant:hire', 'applicant:reject', 'applicant:move_stage',
      
      // Application Management - Full Access
      'application:read', 'application:write', 'application:read:all', 'application:review', 'application:approve',
      
      // System Configuration - Read/Write
      'jobstatus:read', 'jobstatus:write',
      'joblocation:read', 'joblocation:write',
      'jobtype:read', 'jobtype:write',
      'priority:read', 'priority:write',
      'workstatus:read', 'workstatus:write',
      
      // Reporting & Analytics
      'reports:read', 'reports:generate', 'analytics:read', 'dashboard:read',
      
      // Workflow Management
      'workflow:read', 'workflow:write', 'workflow:execute'
    ]
  },
  {
    name: 'recruiter',
    description: 'Recruiter with access to job and applicant management',
    permissions: [
      // User Management - Limited
      'user:read:own', 'user:read:subordinates',
      
      // Job Management - Assigned Jobs
      'job:read', 'job:write', 'job:read:assigned', 'job:read:own',
      
      // Client Management - Assigned Clients
      'client:read', 'client:read:assigned',
      
      // Applicant Management - Full Access
      'applicant:read', 'applicant:write', 'applicant:read:assigned', 'applicant:interview', 
      'applicant:move_stage',
      
      // Application Management - Assigned Applications
      'application:read', 'application:write', 'application:read:assigned', 'application:review',
      
      // System Configuration - Read Only
      'jobstatus:read', 'joblocation:read', 'jobtype:read', 'priority:read', 'workstatus:read',
      
      // Reporting & Analytics - Limited
      'reports:read', 'dashboard:read',
      
      // Workflow Management - Execute Only
      'workflow:read', 'workflow:execute'
    ]
  },
  {
    name: 'hiring-manager',
    description: 'Hiring Manager with job creation and applicant review capabilities',
    permissions: [
      // User Management - Limited
      'user:read:own', 'user:read:subordinates',
      
      // Job Management - Own Jobs
      'job:read', 'job:write', 'job:read:own', 'job:read:assigned', 'job:publish',
      
      // Client Management - Assigned Clients
      'client:read', 'client:read:assigned',
      
      // Applicant Management - Review and Interview
      'applicant:read', 'applicant:read:assigned', 'applicant:interview', 'applicant:hire', 
      'applicant:reject', 'applicant:move_stage',
      
      // Application Management - Review and Approve
      'application:read', 'application:read:assigned', 'application:review', 'application:approve',
      
      // System Configuration - Read Only
      'jobstatus:read', 'joblocation:read', 'jobtype:read', 'priority:read', 'workstatus:read',
      
      // Reporting & Analytics - Limited
      'reports:read', 'dashboard:read',
      
      // Workflow Management - Execute
      'workflow:read', 'workflow:execute'
    ]
  },
  {
    name: 'manager',
    description: 'Team Manager with team oversight and reporting capabilities',
    permissions: [
      // User Management - Subordinates
      'user:read', 'user:read:subordinates', 'user:manage:subordinates',
      
      // Job Management - Team Jobs
      'job:read', 'job:read:assigned', 'job:assign',
      
      // Client Management - Assigned Clients
      'client:read', 'client:read:assigned',
      
      // Applicant Management - Team Applicants
      'applicant:read', 'applicant:read:assigned', 'applicant:move_stage',
      
      // Application Management - Team Applications
      'application:read', 'application:read:assigned', 'application:review',
      
      // System Configuration - Read Only
      'jobstatus:read', 'joblocation:read', 'jobtype:read', 'priority:read', 'workstatus:read',
      
      // Reporting & Analytics - Full Access
      'reports:read', 'reports:generate', 'reports:export', 'analytics:read', 'dashboard:read',
      
      // Workflow Management - Manage
      'workflow:read', 'workflow:write', 'workflow:execute', 'workflow:manage'
    ]
  },
  {
    name: 'client',
    description: 'External Client with limited access to assigned jobs and applications',
    permissions: [
      // User Management - Own Profile Only
      'user:read:own',
      
      // Job Management - Assigned Jobs Only
      'job:read', 'job:read:assigned',
      
      // Applicant Management - Assigned Applicants Only
      'applicant:read', 'applicant:read:assigned',
      
      // Application Management - Assigned Applications Only
      'application:read', 'application:read:assigned',
      
      // System Configuration - Read Only
      'jobstatus:read', 'joblocation:read', 'jobtype:read', 'workstatus:read',
      
      // Dashboard - Basic View
      'dashboard:read'
    ]
  }
];

async function up() {
  console.log('Starting role seeding migration...');
  
  try {
    // Check if roles already exist
    const existingRoles = await Role.find({});
    console.log(`Found ${existingRoles.length} existing roles`);
    
    for (const roleData of defaultRoles) {
      const existingRole = await Role.findOne({ name: roleData.name });
      
      if (existingRole) {
        // Update existing role with new permissions
        console.log(`Updating existing role: ${roleData.name}`);
        await Role.findByIdAndUpdate(existingRole._id, {
          description: roleData.description,
          permissions: roleData.permissions
        });
        console.log(`✓ Updated role: ${roleData.name} with ${roleData.permissions.length} permissions`);
      } else {
        // Create new role
        console.log(`Creating new role: ${roleData.name}`);
        await Role.create(roleData);
        console.log(`✓ Created role: ${roleData.name} with ${roleData.permissions.length} permissions`);
      }
    }
    
    console.log('Role seeding migration completed successfully!');
    
    // Display summary
    const finalRoles = await Role.find({});
    console.log('\n=== ROLE SUMMARY ===');
    for (const role of finalRoles) {
      console.log(`${role.name}: ${role.permissions.length} permissions`);
    }
    
  } catch (error) {
    console.error('Error during role seeding migration:', error);
    throw error;
  }
}

async function down() {
  console.log('Rolling back role seeding migration...');
  
  try {
    // Remove all seeded roles
    const roleNames = defaultRoles.map(role => role.name);
    const result = await Role.deleteMany({ name: { $in: roleNames } });
    console.log(`Removed ${result.deletedCount} roles`);
    
    console.log('Role seeding migration rollback completed!');
  } catch (error) {
    console.error('Error during role seeding migration rollback:', error);
    throw error;
  }
}

module.exports = { up, down };
