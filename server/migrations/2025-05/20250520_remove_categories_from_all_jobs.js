const mongoose = require('mongoose');
const Job = require('../models/Job');

async function runMigration() {
  try {
    // Connect directly using default local MongoDB URI
    
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI environment variable is required');
    }
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Remove categories from all jobs
    const result = await Job.updateMany(
      {}, 
      { $unset: { categories: "" } }
    );

    // Get actual count of modified documents
    const count = await Job.countDocuments({ categories: { $exists: true } });
    
    console.log(`Migration completed:
    - Removed categories from ${count} jobs
    - MongoDB result: ${JSON.stringify(result)}`);

    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

runMigration();
