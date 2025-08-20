const mongoose = require('mongoose');
const Role = require('../models/Role');
const User = require('../models/User');

// Ensure we connect to the correct database
const connectDB = async () => {
  if (mongoose.connection.readyState === 0) {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI environment variable is required');
    }
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB:', process.env.MONGO_URI);
  }
};

// Streamlined roles - only essential ones based on actual usage
const essentialRoles = [
  {
    name: 'admin',
    description: 'System Administrator with full access to all features',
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
    description: 'HR Manager with comprehensive access to recruitment processes',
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
    description: 'Recruiter with access to assigned jobs and applicants',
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
  }
];

async function up() {
  console.log('Starting role cleanup and streamlining migration...');
  
  try {
    // Ensure database connection
    await connectDB();
    // Step 1: Remove all existing roles
    const existingRoles = await Role.find({});
    console.log(`Found ${existingRoles.length} existing roles to remove`);
    
    if (existingRoles.length > 0) {
      await Role.deleteMany({});
      console.log('✓ Removed all existing roles');
    }

    // Step 2: Create streamlined essential roles
    console.log('Creating streamlined essential roles...');
    for (const roleData of essentialRoles) {
      await Role.create(roleData);
      console.log(`✓ Created role: ${roleData.name} with ${roleData.permissions.length} permissions`);
    }

    // Step 3: Update any existing users with invalid roles
    const users = await User.find({});
    console.log(`Checking ${users.length} users for role updates...`);
    
    const validRoles = essentialRoles.map(r => r.name);
    let updatedUsers = 0;
    
    for (const user of users) {
      if (!validRoles.includes(user.role)) {
        // Convert old roles to new streamlined roles
        let newRole = 'hr'; // default
        
        if (user.role === 'admin') newRole = 'admin';
        else if (user.role === 'hiring-manager' || user.role === 'manager') newRole = 'hr';
        else if (user.role === 'recruiter') newRole = 'recruiter';
        else if (user.role === 'client') newRole = 'recruiter'; // clients become recruiters
        
        await User.findByIdAndUpdate(user._id, { role: newRole });
        console.log(`✓ Updated user ${user.email}: ${user.role} → ${newRole}`);
        updatedUsers++;
      }
    }
    
    if (updatedUsers === 0) {
      console.log('✓ No user role updates needed');
    }

    // Step 4: Display final summary
    const finalRoles = await Role.find({});
    console.log('\n=== STREAMLINED ROLE SYSTEM ===');
    finalRoles.forEach(role => {
      console.log(`${role.name}: ${role.permissions.length} permissions`);
      console.log(`  Description: ${role.description}`);
    });
    
    console.log('\n✅ Role cleanup and streamlining completed successfully!');
    console.log(`✅ Reduced from 6 roles to ${finalRoles.length} essential roles`);
    console.log(`✅ Updated ${updatedUsers} user role assignments`);
    
  } catch (error) {
    console.error('❌ Error during role cleanup migration:', error);
    throw error;
  }
}

async function down() {
  console.log('Rolling back role cleanup migration...');
  
  try {
    // Ensure database connection
    await connectDB();
    // Remove streamlined roles
    const roleNames = essentialRoles.map(role => role.name);
    const result = await Role.deleteMany({ name: { $in: roleNames } });
    console.log(`Removed ${result.deletedCount} streamlined roles`);
    
    console.log('Role cleanup migration rollback completed!');
  } catch (error) {
    console.error('Error during role cleanup migration rollback:', error);
    throw error;
  }
}

module.exports = { up, down };
