const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB

    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI environment variable is required');
    }
    mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const Applicant = require('../models/Applicant');
const SequenceCounter = require('../models/SequenceCounter');

async function addUniqueIdToExistingApplicants() {
  try {
    console.log('Starting migration: Add uniqueId to existing applicants...');
    
    // Find all applicants without uniqueId
    const applicantsWithoutId = await Applicant.find({ 
      $or: [
        { uniqueId: { $exists: false } },
        { uniqueId: null },
        { uniqueId: '' }
      ]
    });
    
    console.log(`Found ${applicantsWithoutId.length} applicants without uniqueId`);
    
    if (applicantsWithoutId.length === 0) {
      console.log('No applicants need uniqueId assignment');
      return;
    }
    
    // Get current year
    const currentYear = new Date().getFullYear();
    const yearSuffix = currentYear.toString().slice(-2);
    
    // Get or create sequence counter for applicants
    let sequenceCounter = await SequenceCounter.findOne({
      entityType: 'applicant',
      year: currentYear
    });
    
    if (!sequenceCounter) {
      sequenceCounter = new SequenceCounter({
        entityType: 'applicant',
        year: currentYear,
        lastSequenceNumber: 0,
        prefix: 'IT',
        format: `${yearSuffix}-IT-nnnnn`
      });
      await sequenceCounter.save();
      console.log('Created new sequence counter for applicants');
    }
    
    console.log(`Starting sequence from: ${sequenceCounter.lastSequenceNumber + 1}`);
    
    // Assign uniqueId to each applicant
    for (let i = 0; i < applicantsWithoutId.length; i++) {
      const applicant = applicantsWithoutId[i];
      
      // Increment sequence counter
      sequenceCounter.lastSequenceNumber += 1;
      const paddedNumber = sequenceCounter.lastSequenceNumber.toString().padStart(5, '0');
      const uniqueId = `${yearSuffix}-IT-${paddedNumber}`;
      
      // Update applicant
      applicant.uniqueId = uniqueId;
      await applicant.save();
      
      console.log(`Assigned ${uniqueId} to applicant: ${applicant.name} (${applicant._id})`);
    }
    
    // Save the updated sequence counter
    await sequenceCounter.save();
    
    console.log(`Migration completed successfully!`);
    console.log(`Assigned uniqueId to ${applicantsWithoutId.length} applicants`);
    console.log(`Next sequence number will be: ${sequenceCounter.lastSequenceNumber + 1}`);
    
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    mongoose.connection.close();
  }
}

addUniqueIdToExistingApplicants();
