const mongoose = require('mongoose');
const Applicant = require('../models/Applicant');
let Job;

try {
  Job = require('../models/Job');
} catch (err) {
  console.warn('Job model not available - skipping job reference validation');
}

async function migrateApplicantJobs() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    // Verify connection and collection access
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    const applicantCollectionExists = collections.some(c => c.name === 'applicants');
    
    if (!applicantCollectionExists) {
      throw new Error('Applicants collection not found in database');
    }

    console.log('Starting migration of applicant jobs...');
    console.log('Database connection verified');
    console.log('Collections found:', collections.map(c => c.name));
    
    // Get all applicants
    const applicants = await Applicant.find({});
    console.log(`Found ${applicants.length} applicants to migrate`);

    let updatedCount = 0;
    
    // Process each applicant
    for (const applicant of applicants) {
      // Handle revoked proxies and initialize jobs array
      if (!applicant.jobs || applicant.jobs.toString() === '[object Revoked Proxy]') {
        applicant.jobs = [];
      } else if (!Array.isArray(applicant.jobs)) {
        applicant.jobs = [applicant.jobs].filter(Boolean);
      }

      // Debug log original job field
      console.log(`Processing applicant ${applicant._id}`);
      console.log('Original job field:', applicant.job);
      console.log('Existing jobs array:', JSON.parse(JSON.stringify(applicant.jobs)));

      // Convert job field to ObjectId if it exists
      if (applicant.job) {
        try {
          let jobId = applicant.job;
          
          // Handle string job IDs
          if (typeof jobId === 'string') {
            console.log(`Converting string job ID: ${jobId}`);
            jobId = mongoose.Types.ObjectId(jobId);
          }
          
          // Validate the job ID
          if (mongoose.Types.ObjectId.isValid(jobId)) {
            console.log(`Valid job ID: ${jobId}`);
            
            // Add to jobs array if not already present
            if (!applicant.jobs.some(j => j && j.equals(jobId))) {
              applicant.jobs.push(jobId);
              console.log(`Added job ${jobId} to applicant ${applicant._id}`);
            }
          } else {
            console.warn(`Invalid job ID format for applicant ${applicant._id}:`, jobId);
          }
        } catch (err) {
          console.error(`Error processing job ID for applicant ${applicant._id}:`, err);
        }
      }

      // Clean up jobs array - handle both ObjectIds and string IDs
      applicant.jobs = applicant.jobs.filter(job => {
        if (!job) return false;
        
        try {
          // Handle string IDs
          if (typeof job === 'string') {
            return mongoose.Types.ObjectId.isValid(job);
          }
          // Handle ObjectIds
          return mongoose.Types.ObjectId.isValid(job);
        } catch (err) {
          return false;
        }
      }).map(job => {
        // Convert valid string IDs to ObjectIds
        return typeof job === 'string' ? mongoose.Types.ObjectId(job) : job;
      });

      // Remove old job field if it exists
      if (applicant.job !== undefined) {
        applicant.job = undefined;
      }

      // Ensure jobs is properly formatted
      if (!Array.isArray(applicant.jobs)) {
        applicant.jobs = [];
      }

      // Clean up any invalid job references
      applicant.jobs = applicant.jobs.filter(job => 
        job && mongoose.isValidObjectId(job)
      );

      // Skip job existence validation if Job model isn't available
      if (!Job) {
        console.warn('Job model not available - migrating without reference validation');
      } else if (applicant.jobs.length === 0) {
        console.warn(`Applicant ${applicant._id} has no valid jobs - skipping`);
        continue;
      }

      // Remove old job field if it exists
      if (applicant.job !== undefined) {
        applicant.job = undefined;
      }

      await applicant.save();
      updatedCount++;
    }

    console.log(`Migration complete. Updated ${updatedCount} applicants`);
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

migrateApplicantJobs();
