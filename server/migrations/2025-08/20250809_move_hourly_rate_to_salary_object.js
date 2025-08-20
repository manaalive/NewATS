const Job = require('../models/Job');

module.exports = {
  async up() {
    try {
      console.log('Starting to move hourlyRate to salary object...');
      
      const jobsToUpdate = await Job.find({ hourlyRate: { $exists: true } });

      for (const job of jobsToUpdate) {
        job.salary.hourlyRate = job.hourlyRate;
        job.hourlyRate = undefined;
        await job.save();
      }

      console.log(`Successfully moved hourlyRate for ${jobsToUpdate.length} documents.`);
    } catch (error) {
      console.error('Error moving hourlyRate to salary object:', error);
      throw error;
    }
  },

  async down() {
    try {
      console.log('Starting to revert hourlyRate migration...');
      
      const jobsToUpdate = await Job.find({ 'salary.hourlyRate': { $exists: true } });

      for (const job of jobsToUpdate) {
        job.hourlyRate = job.salary.hourlyRate;
        job.salary.hourlyRate = undefined;
        await job.save();
      }

      console.log(`Successfully reverted hourlyRate for ${jobsToUpdate.length} documents.`);
    } catch (error) {
      console.error('Error reverting hourlyRate migration:', error);
      throw error;
    }
  }
};
