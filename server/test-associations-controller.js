require('dotenv').config();
const { initializeModels } = require('./models/sequelize/index');

async function testAssociationsController() {
  try {
    console.log('🔍 Testing controller with associations...');
    
    // Initialize models first
    await initializeModels();
    console.log('✅ Models initialized');
    
    // Get models
    const models = require('./models/sequelize');
    const { Applicant, ApplicantApplication, Job, WorkflowStage, Client, WorkStatus, JobLocation } = models;
    
    console.log('📊 Testing applicants with associations...');
    
    // Replicate the updated controller logic
    const applicants = await Applicant.findAll({
      include: [
        {
          model: ApplicantApplication,
          as: 'applications',
          required: false, // LEFT JOIN to include applicants without applications
          include: [
            {
              model: Job,
              as: 'job',
              required: false,
              attributes: ['id', 'title', 'description'],
              include: [
                {
                  model: Client,
                  as: 'clientInfo',
                  required: false,
                  attributes: ['id', 'name', 'industry']
                },
                {
                  model: WorkStatus,
                  as: 'workStatusInfo',
                  required: false,
                  attributes: ['id', 'name', 'description']
                },
                {
                  model: JobLocation,
                  as: 'locationInfo',
                  required: false,
                  attributes: ['id', 'name', 'city', 'state']
                }
              ]
            },
            {
              model: WorkflowStage,
              as: 'currentStage',
              required: false,
              attributes: ['id', 'name', 'color', 'order']
            }
          ]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    console.log(`✅ Found ${applicants.length} applicants`);

    // Transform data to plain objects with proper associations
    const transformedApplicants = applicants.map(applicant => {
      const applicantData = applicant.get({ plain: true });
      
      // Add _id field for frontend compatibility
      applicantData._id = applicantData.id;
      
      // Transform applications to include proper job data
      if (applicantData.applications && applicantData.applications.length > 0) {
        applicantData.applications = applicantData.applications.map(app => {
          return {
            id: app.id,
            _id: app.id,
            status: app.status,
            appliedDate: app.appliedDate,
            lastStageChange: app.lastStageChange,
            currentStage: app.currentStage ? {
              id: app.currentStage.id,
              _id: app.currentStage.id,
              name: app.currentStage.name,
              color: app.currentStage.color,
              order: app.currentStage.order
            } : null,
            job: app.job ? {
              id: app.job.id,
              _id: app.job.id,
              title: app.job.title,
              description: app.job.description,
              company: app.job.clientInfo?.name || 'N/A',
              location: app.job.locationInfo?.name || 'N/A',
              workStatus: app.job.workStatusInfo?.name || 'N/A'
            } : null
          };
        });
      } else {
        applicantData.applications = [];
      }
      
      return applicantData;
    });

    console.log('✅ Successfully retrieved applicant data with associations');
    
    // Show sample data with applications
    console.log('📋 Sample applicants with applications:');
    transformedApplicants.slice(0, 5).forEach((applicant, index) => {
      console.log(`  ${index + 1}. ${applicant.name} (ID: ${applicant.id}) - ${applicant.applications.length} applications`);
      if (applicant.applications.length > 0) {
        applicant.applications.forEach((app, appIndex) => {
          console.log(`     App ${appIndex + 1}: ${app.job?.title || 'Unknown Job'} - Stage: ${app.currentStage?.name || 'No Stage'}`);
        });
      }
    });

    const response = {
      success: true,
      count: transformedApplicants.length,
      data: transformedApplicants
    };

    console.log(`📊 Final response count: ${response.count}`);
    console.log(`📊 Total applications across all applicants: ${transformedApplicants.reduce((total, app) => total + app.applications.length, 0)}`);
    
    console.log('✅ Associations controller test successful');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      sql: error.sql,
      stack: error.stack
    });
  } finally {
    process.exit(0);
  }
}

testAssociationsController();
