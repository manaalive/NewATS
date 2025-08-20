const mongoose = require('mongoose');
const Client = require('../models/Client');

async function migrateEndClientsToReferences() {
  try {
    console.log('Starting migration: Convert endClients embedded documents to references...');
    
    // Find all clients that have endClients with embedded data (old structure)
    const clientsWithEmbeddedEndClients = await Client.find({
      'endClients.name': { $exists: true }
    });
    
    console.log(`Found ${clientsWithEmbeddedEndClients.length} clients with embedded end client data to migrate`);
    
    let migratedCount = 0;
    let createdEndClientsCount = 0;
    
    for (const client of clientsWithEmbeddedEndClients) {
      console.log(`Processing client: ${client.name}`);
      
      const newEndClientsArray = [];
      
      for (const embeddedEndClient of client.endClients) {
        // Skip if this is already a reference (has client field instead of name)
        if (embeddedEndClient.client && !embeddedEndClient.name) {
          newEndClientsArray.push(embeddedEndClient);
          continue;
        }
        
        // Check if an End Client with this name already exists
        let existingEndClient = await Client.findOne({
          name: embeddedEndClient.name,
          clientType: 'End Client'
        });
        
        if (!existingEndClient) {
          // Create a new End Client record
          try {
            existingEndClient = await Client.create({
              name: embeddedEndClient.name,
              email: embeddedEndClient.email || '',
              contactPerson: embeddedEndClient.contactPerson || '',
              phone: embeddedEndClient.phone || '',
              address: embeddedEndClient.address || '',
              industry: 'Unknown', // Default industry since it's required
              clientType: 'End Client',
              addedBy: client.addedBy, // Use the same user who added the parent client
              defaultCurrency: client.defaultCurrency, // Use same currency as parent
              isActive: embeddedEndClient.isActive !== undefined ? embeddedEndClient.isActive : true
            });
            
            createdEndClientsCount++;
            console.log(`  Created new End Client: ${existingEndClient.name}`);
          } catch (createError) {
            console.error(`  Error creating End Client ${embeddedEndClient.name}:`, createError.message);
            continue; // Skip this end client if creation fails
          }
        } else {
          console.log(`  Found existing End Client: ${existingEndClient.name}`);
        }
        
        // Create reference to the End Client
        newEndClientsArray.push({
          client: existingEndClient._id,
          addedAt: embeddedEndClient.addedAt || new Date(),
          isActive: embeddedEndClient.isActive !== undefined ? embeddedEndClient.isActive : true
        });
      }
      
      // Update the client with the new reference-based endClients array
      await Client.findByIdAndUpdate(
        client._id,
        { $set: { endClients: newEndClientsArray } }
      );
      
      migratedCount++;
      console.log(`  Migrated client: ${client.name} with ${newEndClientsArray.length} end client references`);
    }
    
    console.log(`Migration completed successfully!`);
    console.log(`- Migrated ${migratedCount} clients to use end client references`);
    console.log(`- Created ${createdEndClientsCount} new End Client records`);
    
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
}

// Export for use in run-migration.js
module.exports = migrateEndClientsToReferences;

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
      
      await migrateEndClientsToReferences();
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
