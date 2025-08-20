const mongoose = require('mongoose');
const Applicant = require('../models/Applicant');

async function migrateApplicants() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI);

    // Find all applicants with job field but missing jobs array
    const applicants = await Applicant.find({
      job: { $exists: true },
      jobs: { $exists: false }
    });

    console.log(`Found ${applicants.length} applicants to migrate`);

    // Update each applicant
    for (const applicant of applicants) {
      await Applicant.findByIdAndUpdate(
        applicant._id,
        { 
          $set: { 
            jobs: [applicant.job] 
          } 
        }
      );
      console.log(`Migrated applicant ${applicant._id}`);
    }

    console.log('Migration completed successfully');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

migrateApplicants();
