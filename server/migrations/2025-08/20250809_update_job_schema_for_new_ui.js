const mongoose = require('mongoose');
const Job = require('../models/Job');
const Priority = require('../models/Priority'); // Assuming a Priority model exists
const migrateJobs = async () => {
  try {
    const mongoURI = process.argv[2];
    if (!mongoURI) {
      console.error('Please provide the MONGO_URI as a command-line argument.');
      process.exit(1);
    }
    await mongoose.connect(mongoURI);
    console.log('MongoDB Connected');

    const jobs = await Job.find({}).lean(); // Use .lean() for faster, plain JS objects
    const defaultPriority = await Priority.findOne({ name: 'Medium' }).lean();

    const operations = jobs.map(job => {
      const updateFields = {};
      let needsUpdate = false;

      if (!job.typeOfEmployment) {
        updateFields.typeOfEmployment = 'Full-time';
        needsUpdate = true;
      }
      if (!job.experienceLevel) {
        updateFields.experienceLevel = 'Not Specified';
        needsUpdate = true;
      }
      if (job.hourlyRate === undefined) {
        updateFields.hourlyRate = null;
        needsUpdate = true;
      }
      if (!job.visibility) {
        updateFields.visibility = 'Public';
        needsUpdate = true;
      }
      if (typeof job.description === 'object' && job.description !== null) {
        const descriptionText = job.description.blocks && job.description.blocks[0] && job.description.blocks[0].text;
        updateFields.description = descriptionText || JSON.stringify(job.description);
        needsUpdate = true;
      }
      if (!job.priority && defaultPriority) {
        updateFields.priority = defaultPriority._id;
        needsUpdate = true;
      }

      if (needsUpdate) {
        return {
          updateOne: {
            filter: { _id: job._id },
            update: { $set: updateFields }
          }
        };
      }
      return null;
    }).filter(op => op !== null);

    if (operations.length > 0) {
      await Job.bulkWrite(operations);
      console.log(`Successfully updated ${operations.length} jobs.`);
    } else {
      console.log('No jobs needed migration.');
    }

    console.log('Job migration completed successfully.');
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('MongoDB Disconnected');
  }
};

migrateJobs();
