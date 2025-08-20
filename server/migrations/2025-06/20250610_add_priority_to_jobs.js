const mongoose = require('mongoose');
const logger = require('../utils/logger');

module.exports = async function() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    const Job = mongoose.model('Job');
    const Priority = mongoose.model('Priority');

    // Get the default priority (Medium)
    const defaultPriority = await Priority.findOne({ name: 'Medium' });
    if (!defaultPriority) {
      throw new Error('Default priority (Medium) not found. Please seed priorities first.');
    }

    // Update all jobs to have the default priority
    const result = await Job.updateMany(
      { priority: { $exists: false } },
      { $set: { priority: defaultPriority._id } }
    );

    logger.info(`Added priority field to ${result.nModified} jobs with default value (Medium)`);
    process.exit(0);
  } catch (err) {
    logger.error('Migration failed:', err);
    process.exit(1);
  }
};
