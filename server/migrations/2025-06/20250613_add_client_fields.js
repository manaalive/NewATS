const mongoose = require('mongoose');
const Client = require('../models/Client');
require('dotenv').config();

async function migrate() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    console.log('Connected to MongoDB');

    // Update all existing clients
    const result = await Client.updateMany(
      {}, 
      {
        $set: {
          clientType: 'End Client',
          endClientName: '',
          website: '',
          contactPerson: ''
        },
        $unset: {
          isEndClient: ""
        }
      }
    );

    console.log(`Updated ${result.nModified} client documents`);
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

migrate();
