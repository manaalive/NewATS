const cron = require('node-cron');
const WorkflowAutomation = require('../middleware/workflowAutomation');

/**
 * Scheduled jobs for workflow automation
 */
class WorkflowScheduler {
  
  static initializeScheduledJobs() {
    console.log('Initializing workflow automation jobs...');

    // Run every hour to check for auto-advancement
    cron.schedule('0 * * * *', async () => {
      console.log('Running auto-advance check...');
      await WorkflowAutomation.autoAdvanceStaleApplications();
    });

    // Run every 10 minutes for demo simulation (remove in production)
    cron.schedule('*/10 * * * *', async () => {
      console.log('Running workflow simulation...');
      await WorkflowAutomation.simulateWorkflowProgression();
    });

    // Run daily to initialize new applications
    cron.schedule('0 0 * * *', async () => {
      console.log('Initializing new applications...');
      await WorkflowAutomation.initializeNewApplications();
    });

    console.log('Workflow automation jobs initialized successfully');
  }

  static stopScheduledJobs() {
    cron.destroy();
    console.log('All scheduled jobs stopped');
  }
}

module.exports = WorkflowScheduler;
