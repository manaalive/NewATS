const { Applicant, Job, ApplicantApplication, WorkflowStage, ApplicantJob } = require('../models/sequelize/index');
const { initializeModels } = require('../models/sequelize');

async function migrateExistingApplicantsToWorkflow() {
  try {
    console.log('🔄 Starting migration of existing applicants to workflow system...');
    
    // Initialize database connection
    await initializeModels();
    console.log('✅ Database connection established');

    // Get the first workflow stage (Applied)
    const firstStage = await WorkflowStage.findOne({
      order: [['order', 'ASC']]
    });

    if (!firstStage) {
      console.error('❌ No workflow stages found. Please run setup-workflow-stages.js first');
      process.exit(1);
    }

    console.log(`✅ Found first workflow stage: ${firstStage.name} (ID: ${firstStage.id})`);

    // Get all existing applicants
    const applicants = await Applicant.findAll({
      include: [
        {
          model: Job,
          as: 'jobs',
          through: { attributes: [] }
        }
      ]
    });

    console.log(`📊 Found ${applicants.length} existing applicants`);

    let migratedCount = 0;
    let skippedCount = 0;

    for (const applicant of applicants) {
      console.log(`\n🔍 Processing applicant: ${applicant.name} (ID: ${applicant.id})`);
      
      // Check if this applicant already has workflow applications
      const existingApplications = await ApplicantApplication.findAll({
        where: { applicantId: applicant.id }
      });

      if (existingApplications.length > 0) {
        console.log(`⏭️  Skipping ${applicant.name} - already has ${existingApplications.length} workflow applications`);
        skippedCount++;
        continue;
      }

      // Get jobs associated with this applicant from the junction table
      const applicantJobs = applicant.jobs || [];
      
      if (applicantJobs.length === 0) {
        console.log(`⚠️  ${applicant.name} has no associated jobs, checking ApplicantJob table...`);
        
        // Check the ApplicantJob junction table directly
        const jobAssociations = await ApplicantJob.findAll({
          where: { applicantId: applicant.id },
          include: [
            {
              model: Job,
              as: 'job',
              attributes: ['id', 'title']
            }
          ]
        });

        if (jobAssociations.length === 0) {
          console.log(`⚠️  ${applicant.name} has no job associations, skipping...`);
          skippedCount++;
          continue;
        }

        // Create workflow applications for each job association
        for (const jobAssoc of jobAssociations) {
          try {
            const application = await ApplicantApplication.create({
              applicantId: applicant.id,
              jobId: jobAssoc.job.id,
              currentStageId: firstStage.id,
              appliedDate: applicant.createdAt || new Date(),
              lastStageChange: applicant.createdAt || new Date(),
              status: 'active'
            });

            console.log(`✅ Created workflow application for ${applicant.name} -> ${jobAssoc.job.title} (App ID: ${application.id})`);
            migratedCount++;
          } catch (error) {
            console.error(`❌ Error creating application for ${applicant.name} -> ${jobAssoc.job.title}:`, error.message);
          }
        }
      } else {
        // Create workflow applications for each associated job
        for (const job of applicantJobs) {
          try {
            const application = await ApplicantApplication.create({
              applicantId: applicant.id,
              jobId: job.id,
              currentStageId: firstStage.id,
              appliedDate: applicant.createdAt || new Date(),
              lastStageChange: applicant.createdAt || new Date(),
              status: 'active'
            });

            console.log(`✅ Created workflow application for ${applicant.name} -> ${job.title} (App ID: ${application.id})`);
            migratedCount++;
          } catch (error) {
            console.error(`❌ Error creating application for ${applicant.name} -> ${job.title}:`, error.message);
          }
        }
      }
    }

    console.log('\n📊 Migration Summary:');
    console.log(`✅ Successfully migrated: ${migratedCount} applications`);
    console.log(`⏭️  Skipped: ${skippedCount} applicants`);
    console.log(`📋 Total applicants processed: ${applicants.length}`);

    // Verify the migration
    const totalApplications = await ApplicantApplication.count();
    console.log(`\n🔍 Verification: Total workflow applications in database: ${totalApplications}`);

    if (totalApplications > 0) {
      console.log('\n🎉 Migration completed successfully!');
      console.log('✅ Existing applicants have been migrated to the workflow system');
      console.log('✅ You should now see workflow data in the frontend');
    } else {
      console.log('\n⚠️  No applications were created. This might indicate:');
      console.log('   - No applicants have job associations');
      console.log('   - All applicants were already migrated');
      console.log('   - There was an error during migration');
    }

  } catch (error) {
    console.error('❌ Migration failed:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    process.exit(1);
  }
}

// Run the migration if this script is executed directly
if (require.main === module) {
  migrateExistingApplicantsToWorkflow()
    .then(() => {
      console.log('\n✅ Migration script completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Migration script failed:', error);
      process.exit(1);
    });
}

module.exports = { migrateExistingApplicantsToWorkflow };
