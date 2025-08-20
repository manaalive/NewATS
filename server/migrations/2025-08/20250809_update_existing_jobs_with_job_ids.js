const Job = require('../models/Job');
const SequenceCounter = require('../models/SequenceCounter');

async function up() {
  try {
    console.log('Starting migration: Update existing jobs with Job IDs...');

    // Find all jobs that have a category but no jobId
    const jobsToUpdate = await Job.find({
      category: { $exists: true, $ne: null, $ne: '' },
      $or: [
        { jobId: { $exists: false } },
        { jobId: null },
        { jobId: '' }
      ]
    });

    console.log(`Found ${jobsToUpdate.length} jobs to update with Job IDs`);

    if (jobsToUpdate.length === 0) {
      console.log('No jobs need Job ID updates');
      return;
    }

    // Category to entity type mapping
    const categoryEntityMap = {
      'IT': 'job-IT',
      'Health Care': 'job-HC',
      'Miscellaneous': 'job-MS'
    };

    let updatedCount = 0;

    for (const job of jobsToUpdate) {
      try {
        const entityType = categoryEntityMap[job.category];
        
        if (entityType) {
          // Generate unique Job ID using SequenceCounter
          const result = await SequenceCounter.getNextSequence(entityType);
          
          // Update the job with the new jobId
          await Job.findByIdAndUpdate(job._id, { jobId: result.id });
          
          console.log(`Updated job ${job._id} (${job.category}) with jobId: ${result.id}`);
          updatedCount++;
        } else {
          console.log(`Skipping job ${job._id} - unknown category: ${job.category}`);
        }
      } catch (error) {
        console.error(`Error updating job ${job._id}:`, error.message);
      }
    }

    console.log(`Migration completed. Updated ${updatedCount} jobs with Job IDs`);

    // Display summary of generated IDs by category
    const summary = await Job.aggregate([
      {
        $match: {
          category: { $exists: true, $ne: null, $ne: '' },
          jobId: { $exists: true, $ne: null, $ne: '' }
        }
      },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          jobIds: { $push: '$jobId' }
        }
      }
    ]);

    console.log('\nSummary of jobs with Job IDs by category:');
    summary.forEach(cat => {
      console.log(`${cat._id}: ${cat.count} jobs`);
      console.log(`Sample IDs: ${cat.jobIds.slice(0, 3).join(', ')}${cat.jobIds.length > 3 ? '...' : ''}`);
    });

  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
}

module.exports = { up };
