const { ApplicantApplication, WorkflowStage, ApplicationStageHistory } = require('../models/sequelize');
const { Op } = require('sequelize');

/**
 * Middleware to automatically advance workflow stages based on certain conditions
 */
class WorkflowAutomation {
  
  /**
   * Auto-advance applications that have been in a stage too long
   */
  static async autoAdvanceStaleApplications() {
    try {
      // Get stages with auto-advance settings
      const stagesWithAutoAdvance = await WorkflowStage.findAll({
        where: {
          autoAdvanceAfterDays: { [Op.ne]: null },
          isActive: true
        }
      });

      for (const stage of stagesWithAutoAdvance) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - stage.autoAdvanceAfterDays);

        // Find applications that have been in this stage too long
        const staleApplications = await ApplicantApplication.findAll({
          where: {
            currentStage: stage.id,
            status: 'active'
          },
          include: [{
            model: ApplicationStageHistory,
            as: 'stageHistory',
            where: {
              enteredAt: { [Op.lte]: cutoffDate }
            }
          }]
        });

        // Get next stage in sequence
        const nextStage = await WorkflowStage.findOne({
          where: {
            order: stage.order + 1,
            isActive: true
          }
        });

        if (nextStage && staleApplications.length > 0) {
          for (const app of staleApplications) {
            await this.moveToStage(app.id, nextStage.id, null, 'Auto-advanced due to time limit');
          }
          console.log(`Auto-advanced ${staleApplications.length} applications from ${stage.name} to ${nextStage.name}`);
        }
      }
    } catch (error) {
      console.error('Error in auto-advance:', error);
    }
  }

  /**
   * Move an application to a specific workflow stage
   */
  static async moveToStage(applicationId, stageId, userId = null, notes = '') {
    try {
      const application = await ApplicantApplication.findByPk(applicationId);
      if (!application) {
        throw new Error('Application not found');
      }

      // Add to stage history
      application.addStageHistory(stageId, userId, notes);
      await application.save();

      return application;
    } catch (error) {
      console.error('Error moving application to stage:', error);
      throw error;
    }
  }

  /**
   * Simulate realistic workflow progression for demo/testing
   */
  static async simulateWorkflowProgression() {
    try {
      const applications = await ApplicantApplication.findAll({ 
        where: { status: 'active' }
      });
      const stages = await WorkflowStage.findAll({ 
        where: { isActive: true },
        order: [['order', 'ASC']]
      });

      for (const app of applications) {
        const currentStage = await WorkflowStage.findByPk(app.currentStage);
        if (!currentStage) continue;

        // 10% chance to advance to next stage each time this runs
        if (Math.random() < 0.1) {
          const nextStage = stages.find(s => s.order === currentStage.order + 1);
          if (nextStage && !nextStage.isTerminal) {
            await this.moveToStage(app.id, nextStage.id, null, 'Simulated progression');
          }
        }
      }
    } catch (error) {
      console.error('Error in workflow simulation:', error);
    }
  }

  /**
   * Initialize applications with proper workflow stages
   */
  static async initializeNewApplications() {
    try {
      // Find applications without workflow stages
      const applicationsWithoutStages = await ApplicantApplication.findAll({
        where: {
          currentStage: { [Op.is]: null }
        }
      });

      if (applicationsWithoutStages.length > 0) {
        const defaultStage = await WorkflowStage.getDefaultStage();
        
        for (const app of applicationsWithoutStages) {
          app.currentStage = defaultStage.id;
          app.addStageHistory(defaultStage.id, null, 'Initial stage assignment');
          await app.save();
        }

        console.log(`Initialized ${applicationsWithoutStages.length} applications with default workflow stage`);
      }
    } catch (error) {
      console.error('Error initializing applications:', error);
    }
  }
}

module.exports = WorkflowAutomation;
