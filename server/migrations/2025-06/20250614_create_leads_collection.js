const mongoose = require('mongoose');

async function up() {
  const collection = mongoose.connection.db.collection('leads');
  
  // Create collection if it doesn't exist
  const collections = await mongoose.connection.db.listCollections().toArray();
  const exists = collections.some(c => c.name === 'leads');
  
  if (!exists) {
    await collection.createIndex({ name: 1 });
    await collection.createIndex({ email: 1 }, { unique: true });
    await collection.createIndex({ assignedTo: 1 });
    await collection.createIndex({ leadStatus: 1 });
    console.log('Created leads collection with indexes');
  }
}

async function down() {
  await mongoose.connection.db.dropCollection('leads');
  console.log('Dropped leads collection');
}

module.exports = { up, down };
