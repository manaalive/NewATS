const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Database configuration
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'ats_system',
  user: process.env.DB_USER || 'ats_user',
  password: process.env.DB_PASSWORD || 'ats_password',
});

async function runMigration() {
  try {
    console.log('Running migration: 002_add_permissions_to_roles.sql');
    
    const migrationPath = path.join(__dirname, '../migrations/postgresql/002_add_permissions_to_roles.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    await pool.query(migrationSQL);
    
    console.log('✅ Migration completed successfully');
    console.log('✅ Added permissions column to roles table');
    
    // Verify the migration
    const result = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'roles' AND column_name = 'permissions'");
    if (result.rows.length > 0) {
      console.log('✅ Permissions column verified in roles table');
    } else {
      console.log('❌ Permissions column not found in roles table');
    }
    
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
  } finally {
    await pool.end();
  }
}

runMigration();
