const mongoose = require('mongoose');
const Client = require('../models/Client');

async function migrateEndClients() {
  try {
    console.log('Starting migration: Convert endClientName to endClients array...');
    
    // Find all clients that have endClientName field
    const clientsWithEndClientName = await Client.find({
      endClientName: { $exists: true, $ne: '' }
    });
    
    console.log(`Found ${clientsWithEndClientName.length} clients with endClientName to migrate`);
    
    let migratedCount = 0;
    
    for (const client of clientsWithEndClientName) {
      // Create endClients array with the existing endClientName
      const endClients = [{
        name: client.endClientName,
        contactPerson: '',
        email: '',
        phone: '',
        address: '',
        isActive: true,
        addedAt: new Date()
      }];
      
      // Update the client document
      await Client.findByIdAndUpdate(
        client._id,
        {
          $set: { endClients: endClients },
          $unset: { endClientName: 1 }
        }
      );
      
      migratedCount++;
      console.log(`Migrated client: ${client.name} - End Client: ${client.endClientName}`);
    }
    
    // For clients without endClientName, just remove the field and set empty endClients array
    const clientsWithoutEndClientName = await Client.find({
      $or: [
        { endClientName: { $exists: false } },
        { endClientName: '' }
      ]
    });
    
    console.log(`Found ${clientsWithoutEndClientName.length} clients without endClientName`);
    
    for (const client of clientsWithoutEndClientName) {
      await Client.findByIdAndUpdate(
        client._id,
        {
          $set: { endClients: [] },
          $unset: { endClientName: 1 }
        }
      );
    }
    
    console.log(`Migration completed successfully!`);
    console.log(`- Migrated ${migratedCount} clients with existing end client names`);
    console.log(`- Updated ${clientsWithoutEndClientName.length} clients without end client names`);
    
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
}

// Export for use in run-migration.js
module.exports = migrateEndClients;

// Allow direct execution
if (require.main === module) {
  const mongoose = require('mongoose');
  const path = require('path');
  require('dotenv').config({ path: path.join(__dirname, '../.env') });
  
  const runMigration = async () => {
    try {
      // Connect to MongoDB
      
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI environment variable is required');
    }
    await mongoose.connect(process.env.MONGO_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log('Connected to MongoDB');
      
      await migrateEndClients();
      console.log('Migration completed successfully');
      
      await mongoose.connection.close();
      process.exit(0);
    } catch (error) {
      console.error('Migration failed:', error);
      process.exit(1);
    }
  };
  
  runMigration();
}
