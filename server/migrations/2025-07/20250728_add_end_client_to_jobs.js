const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

// Migration to add endClient field to Jobs collection
const migrateJobsSchema = async () => {
  try {
    console.log('Starting Jobs schema migration...');
    
    const db = mongoose.connection.db;
    const jobsCollection = db.collection('jobs');
    
    // Add endClient field to all existing jobs (set to null initially)
    const result = await jobsCollection.updateMany(
      { endClient: { $exists: false } }, // Only update documents that don't have endClient field
      { 
        $set: { 
          endClient: null // Will be populated when jobs are updated with End Client selection
        } 
      }
    );
    
    console.log(`Migration completed. Updated ${result.modifiedCount} job documents.`);
    
    // Verify the migration
    const totalJobs = await jobsCollection.countDocuments();
    const jobsWithEndClientField = await jobsCollection.countDocuments({ endClient: { $exists: true } });
    
    console.log(`Total jobs: ${totalJobs}`);
    console.log(`Jobs with endClient field: ${jobsWithEndClientField}`);
    
    if (totalJobs === jobsWithEndClientField) {
      console.log('✅ Migration successful - all jobs now have endClient field');
    } else {
      console.log('⚠️  Migration incomplete - some jobs may be missing endClient field');
    }
    
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
};

// Run migration
const runMigration = async () => {
  try {
    await connectDB();
    await migrateJobsSchema();
    console.log('Migration completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
};

// Run if called directly
if (require.main === module) {
  runMigration();
}

module.exports = { migrateJobsSchema };
