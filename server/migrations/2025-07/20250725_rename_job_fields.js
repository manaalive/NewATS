const mongoose = require('mongoose');

/**
 * Migration to rename job fields to match frontend naming:
 * - requirements -> requiredSkills
 * - responsibilities -> requiredExperience
 */

async function up() {
  console.log('Starting migration: Rename job fields to match frontend naming...');
  
  try {
    const db = mongoose.connection.db;
    const collection = db.collection('jobs');
    
    // Get count of documents to migrate
    const totalDocs = await collection.countDocuments({});
    console.log(`Found ${totalDocs} job documents to migrate`);
    
    if (totalDocs === 0) {
      console.log('No documents to migrate');
      return;
    }
    
    // Rename requirements -> requiredSkills
    const requirementsResult = await collection.updateMany(
      { requirements: { $exists: true } },
      { $rename: { requirements: 'requiredSkills' } }
    );
    console.log(`Renamed 'requirements' to 'requiredSkills' in ${requirementsResult.modifiedCount} documents`);
    
    // Rename responsibilities -> requiredExperience
    const responsibilitiesResult = await collection.updateMany(
      { responsibilities: { $exists: true } },
      { $rename: { responsibilities: 'requiredExperience' } }
    );
    console.log(`Renamed 'responsibilities' to 'requiredExperience' in ${responsibilitiesResult.modifiedCount} documents`);
    
    console.log('Migration completed successfully!');
    
    // Verify the migration
    const docsWithOldFields = await collection.countDocuments({
      $or: [
        { requirements: { $exists: true } },
        { responsibilities: { $exists: true } }
      ]
    });
    
    if (docsWithOldFields > 0) {
      console.warn(`Warning: ${docsWithOldFields} documents still have old field names`);
    } else {
      console.log('Verification passed: No documents with old field names found');
    }
    
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
}

async function down() {
  console.log('Starting rollback: Rename job fields back to original naming...');
  
  try {
    const db = mongoose.connection.db;
    const collection = db.collection('jobs');
    
    // Rollback: requiredSkills -> requirements
    const skillsResult = await collection.updateMany(
      { requiredSkills: { $exists: true } },
      { $rename: { requiredSkills: 'requirements' } }
    );
    console.log(`Rolled back 'requiredSkills' to 'requirements' in ${skillsResult.modifiedCount} documents`);
    
    // Rollback: requiredExperience -> responsibilities
    const experienceResult = await collection.updateMany(
      { requiredExperience: { $exists: true } },
      { $rename: { requiredExperience: 'responsibilities' } }
    );
    console.log(`Rolled back 'requiredExperience' to 'responsibilities' in ${experienceResult.modifiedCount} documents`);
    
    console.log('Rollback completed successfully!');
    
  } catch (error) {
    console.error('Rollback failed:', error);
    throw error;
  }
}

module.exports = { up, down };
