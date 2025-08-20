const mongoose = require('mongoose');

const migrationName = '20250726_add_applicant_fields';

async function up() {
  console.log(`Running migration: ${migrationName}`);
  
  try {
    const db = mongoose.connection.db;
    const collection = db.collection('applicants');
    
    // Get all applicants
    const applicants = await collection.find({}).toArray();
    console.log(`Found ${applicants.length} applicants to update`);
    
    let updatedCount = 0;
    
    for (const applicant of applicants) {
      const updateFields = {};
      
      // Add new fields with default values if they don't exist
      if (!applicant.socialMediaLinks) {
        updateFields.socialMediaLinks = [];
      }
      
      if (!applicant.dateOfBirth) {
        updateFields.dateOfBirth = null;
      }
      
      if (!applicant.ssn) {
        updateFields.ssn = null;
      }
      
      if (!applicant.country) {
        updateFields.country = null;
      }
      
      if (!applicant.state) {
        updateFields.state = null;
      }
      
      if (!applicant.zipCode) {
        updateFields.zipCode = null;
      }
      
      if (!applicant.source) {
        updateFields.source = null;
      }
      
      if (!applicant.experienceInYears) {
        updateFields.experienceInYears = null;
      }
      
      if (!applicant.ownership) {
        updateFields.ownership = null;
      }
      
      if (!applicant.jobTitle) {
        updateFields.jobTitle = null;
      }
      
      if (!applicant.currency) {
        updateFields.currency = null;
      }
      
      if (!applicant.payRateType) {
        updateFields.payRateType = null;
      }
      
      if (!applicant.expectedPay) {
        updateFields.expectedPay = null;
      }
      
      // Only update if there are fields to update
      if (Object.keys(updateFields).length > 0) {
        await collection.updateOne(
          { _id: applicant._id },
          { $set: updateFields }
        );
        updatedCount++;
      }
    }
    
    console.log(`Migration ${migrationName} completed successfully`);
    console.log(`Updated ${updatedCount} applicants with new fields`);
    
    return { success: true, message: `Updated ${updatedCount} applicants` };
  } catch (error) {
    console.error(`Migration ${migrationName} failed:`, error);
    throw error;
  }
}

async function down() {
  console.log(`Rolling back migration: ${migrationName}`);
  
  try {
    const db = mongoose.connection.db;
    const collection = db.collection('applicants');
    
    // Remove the new fields
    const result = await collection.updateMany(
      {},
      {
        $unset: {
          socialMediaLinks: "",
          dateOfBirth: "",
          ssn: "",
          country: "",
          state: "",
          zipCode: "",
          source: "",
          experienceInYears: "",
          ownership: "",
          jobTitle: "",
          currency: "",
          payRateType: "",
          expectedPay: ""
        }
      }
    );
    
    console.log(`Rollback ${migrationName} completed successfully`);
    console.log(`Removed new fields from ${result.modifiedCount} applicants`);
    
    return { success: true, message: `Removed fields from ${result.modifiedCount} applicants` };
  } catch (error) {
    console.error(`Rollback ${migrationName} failed:`, error);
    throw error;
  }
}

module.exports = {
  up,
  down,
  migrationName
};
