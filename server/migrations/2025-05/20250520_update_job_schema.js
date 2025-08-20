const { MongoClient } = require('mongodb');

async function migrate() {
  // Use explicit connection with admin privileges
  const uri = process.env.MONGODB_URI;
  const client = new MongoClient(uri);

  try {
    await client.connect();
    const db = client.db();
    const jobs = db.collection('jobs');

    // Verify collection exists and has documents
    const count = await jobs.countDocuments();
    if (count === 0) {
      console.log('No jobs found in collection - nothing to migrate');
      return;
    }

    // Force remove categories field from all documents
    const removeResult = await jobs.updateMany(
      {},
      { $unset: { categories: 1 } },
      { writeConcern: { w: "majority" } }
    );
    
    // Force add jobType field to all documents
    const addResult = await jobs.updateMany(
      {},
      { $set: { jobType: null } },
      { writeConcern: { w: "majority" } }
    );
    
    console.log(`Migration completed:
    - Removed categories from ${removeResult.modifiedCount} jobs
    - Added jobType to ${addResult.modifiedCount} jobs`);
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  } finally {
    await client.close();
    process.exit(0);
  }
}

migrate();
