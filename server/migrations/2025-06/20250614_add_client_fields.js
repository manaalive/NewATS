const mongoose = require('mongoose');

const migrate = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI environment variable is required');
    }
    
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000
    });

    console.log('MongoDB Connected...');

    const Client = require('../models/Client');

    // Update all client documents
    const result = await Client.updateMany(
      {}, 
      {
        $set: {
          contactPerson: '',
          website: '',
          clientType: 'MSP',
          endClientName: ''
        }
      }
    );

    console.log(`Updated ${result.nModified} client documents`);
    process.exit(0);
  } catch (err) {
    console.error('Migration error:', err.message);
    process.exit(1);
  }
};

migrate();
