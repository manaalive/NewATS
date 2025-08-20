const Applicant = require('../models/Applicant');

async function up() {
  try {
    console.log('Starting migration: Update applicant IDs with "A" prefix...');

    // Find all applicants that have uniqueId but don't start with "A"
    const applicantsToUpdate = await Applicant.find({
      uniqueId: { 
        $exists: true, 
        $ne: null, 
        $ne: '',
        $not: /^A/  // Don't start with "A"
      }
    });

    console.log(`Found ${applicantsToUpdate.length} applicants to update with "A" prefix`);

    if (applicantsToUpdate.length === 0) {
      console.log('No applicants need ID updates');
      return;
    }

    let updatedCount = 0;

    for (const applicant of applicantsToUpdate) {
      try {
        const oldId = applicant.uniqueId;
        const newId = `A${oldId}`;
        
        // Update the applicant with the new uniqueId
        await Applicant.findByIdAndUpdate(applicant._id, { uniqueId: newId });
        
        console.log(`Updated applicant ${applicant._id}: ${oldId} → ${newId}`);
        updatedCount++;
      } catch (error) {
        console.error(`Error updating applicant ${applicant._id}:`, error.message);
      }
    }

    console.log(`Migration completed. Updated ${updatedCount} applicant IDs with "A" prefix`);

    // Display summary of updated IDs
    const sampleUpdated = await Applicant.find({
      uniqueId: { $regex: /^A/ }
    }).limit(5).select('uniqueId');

    console.log('\nSample updated applicant IDs:');
    sampleUpdated.forEach(applicant => {
      console.log(`- ${applicant.uniqueId}`);
    });

    // Count total applicants with "A" prefix
    const totalWithPrefix = await Applicant.countDocuments({
      uniqueId: { $regex: /^A/ }
    });

    console.log(`\nTotal applicants with "A" prefix: ${totalWithPrefix}`);

  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
}

module.exports = { up };
