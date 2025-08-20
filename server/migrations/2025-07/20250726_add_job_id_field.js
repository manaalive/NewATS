const mongoose = require('mongoose');

async function up() {
  console.log('Adding jobId field to jobs collection...');
  
  try {
    // Connect to MongoDB if not already connected
    if (mongoose.connection.readyState === 0) {
      if (!process.env.MONGODB_URI) {
        throw new Error('MONGODB_URI environment variable is required');
      }
      await mongoose.connect(process.env.MONGODB_URI);
    }

    const db = mongoose.connection.db;
    const collection = db.collection('jobs');

    // Add jobId field to existing documents (will be null initially)
    const result = await collection.updateMany(
      { jobId: { $exists: false } },
      { $set: { jobId: null } }
    );

    console.log(`Updated ${result.modifiedCount} existing jobs with jobId field`);

    // Create index on jobId field for better performance
    await collection.createIndex({ jobId: 1 }, { unique: true, sparse: true });
    console.log('Created unique index on jobId field');

    // Create compound index for category and createdAt for efficient job ID generation
    await collection.createIndex({ category: 1, createdAt: -1 });
    console.log('Created compound index on category and createdAt');

    console.log('Migration completed successfully');
    return true;
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
}

async function down() {
  console.log('Removing jobId field from jobs collection...');
  
  try {
    if (mongoose.connection.readyState === 0) {
      if (!process.env.MONGODB_URI) {
        throw new Error('MONGODB_URI environment variable is required');
      }
      await mongoose.connect(process.env.MONGODB_URI);
    }

    const db = mongoose.connection.db;
    const collection = db.collection('jobs');

    // Remove jobId field from all documents
    const result = await collection.updateMany(
      {},
      { $unset: { jobId: "" } }
    );

    console.log(`Removed jobId field from ${result.modifiedCount} jobs`);

    // Drop the indexes
    try {
      await collection.dropIndex({ jobId: 1 });
      console.log('Dropped jobId index');
    } catch (err) {
      console.log('jobId index may not exist:', err.message);
    }

    try {
      await collection.dropIndex({ category: 1, createdAt: -1 });
      console.log('Dropped category/createdAt compound index');
    } catch (err) {
      console.log('Category/createdAt index may not exist:', err.message);
    }

    console.log('Rollback completed successfully');
    return true;
  } catch (error) {
    console.error('Rollback failed:', error);
    throw error;
  }
}

module.exports = { up, down };
