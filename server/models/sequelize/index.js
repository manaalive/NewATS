const { sequelize } = require('../../config/database');

// Import models
const User = require('./User');
const Role = require('./Role');
const UserPermission = require('./UserPermission');

// Import lookup table models
const JobStatus = require('./JobStatus');
const JobType = require('./JobType');
const JobLocation = require('./JobLocation');
const Currency = require('./Currency');
const PayRateType = require('./PayRateType');
const Priority = require('./Priority');
const WorkStatus = require('./WorkStatus');

// Import business models
const Client = require('./Client');
const UserClient = require('./UserClient');
const Lead = require('./Lead');
const Job = require('./Job');
const JobSkill = require('./JobSkill');
const SequenceCounter = require('./SequenceCounter');
const Applicant = require('./Applicant');
const ApplicantJob = require('./ApplicantJob');
const ApplicantSocialMedia = require('./ApplicantSocialMedia');
const ApplicantNote = require('./ApplicantNote');
const WorkflowStage = require('./WorkflowStage');
const WorkflowStageTransition = require('./WorkflowStageTransition');
const ApplicantApplication = require('./ApplicantApplication');
const ApplicationStageHistory = require('./ApplicationStageHistory');

// Define associations
const setupAssociations = () => {
  // Check if associations are already set up to prevent duplicates
  if (User.associations && Object.keys(User.associations).length > 0) {
    console.log('✅ Associations already set up, skipping...');
    return;
  }

  // User associations
  User.belongsTo(User, {
    as: 'supervisor',
    foreignKey: 'supervisorId'
  });

  User.hasMany(User, {
    as: 'subordinates',
    foreignKey: 'supervisorId'
  });

  User.hasMany(UserPermission, {
    as: 'permissions',
    foreignKey: 'userId',
    onDelete: 'CASCADE'
  });

  // UserPermission associations
  UserPermission.belongsTo(User, {
    as: 'user',
    foreignKey: 'userId'
  });

  // Client associations
  Client.belongsTo(User, {
    as: 'addedByUser',
    foreignKey: 'addedBy'
  });

  Client.belongsTo(Currency, {
    as: 'currency',
    foreignKey: 'defaultCurrency'
  });

  // User-Client many-to-many through UserClient
  User.belongsToMany(Client, {
    through: UserClient,
    as: 'clients',
    foreignKey: 'userId',
    otherKey: 'clientId'
  });

  Client.belongsToMany(User, {
    through: UserClient,
    as: 'users',
    foreignKey: 'clientId',
    otherKey: 'userId'
  });

  // UserClient associations
  UserClient.belongsTo(User, {
    as: 'user',
    foreignKey: 'userId'
  });

  UserClient.belongsTo(Client, {
    as: 'client',
    foreignKey: 'clientId'
  });

  // Lead associations
  Lead.belongsTo(Currency, {
    as: 'defaultCurrency',
    foreignKey: 'defaultCurrencyId'
  });

  Lead.belongsTo(User, {
    as: 'assignedTo',
    foreignKey: 'assignedToId'
  });

  // Job associations - NOW USING CORRECT FIELD NAMES
  Job.belongsTo(JobType, {
    as: 'jobTypeInfo',
    foreignKey: 'jobTypeId'
  });

  Job.belongsTo(JobStatus, {
    as: 'statusInfo',
    foreignKey: 'statusId'
  });

  Job.belongsTo(JobLocation, {
    as: 'locationInfo',
    foreignKey: 'locationId'
  });

  Job.belongsTo(Currency, {
    as: 'currencyInfo',
    foreignKey: 'currencyId'
  });

  Job.belongsTo(PayRateType, {
    as: 'payRateTypeInfo',
    foreignKey: 'payRateTypeId'
  });

  Job.belongsTo(User, {
    as: 'hiringManagerInfo',
    foreignKey: 'hiringManagerId'
  });

  Job.belongsTo(Client, {
    as: 'clientInfo',
    foreignKey: 'clientId'
  });

  Job.belongsTo(Client, {
    as: 'endClientInfo',
    foreignKey: 'endClientId'
  });

  Job.belongsTo(Priority, {
    as: 'priorityInfo',
    foreignKey: 'priorityId'
  });

  Job.belongsTo(WorkStatus, {
    as: 'workStatusInfo',
    foreignKey: 'workStatusId'
  });

  // Job-Skill many-to-many through JobSkill
  Job.hasMany(JobSkill, {
    as: 'skills',
    foreignKey: 'jobId',
    onDelete: 'CASCADE'
  });

  JobSkill.belongsTo(Job, {
    as: 'job',
    foreignKey: 'jobId'
  });

  // Applicant associations - NOW USING CORRECT FIELD NAMES FROM DATABASE
  Applicant.belongsTo(JobLocation, {
    as: 'locationInfo',
    foreignKey: 'locationId'
  });

  Applicant.belongsTo(User, {
    as: 'ownerInfo',
    foreignKey: 'ownershipId'
  });

  Applicant.belongsTo(User, {
    as: 'appliedByInfo',
    foreignKey: 'appliedById'
  });

  Applicant.belongsTo(Currency, {
    as: 'currencyInfo',
    foreignKey: 'currencyId'
  });

  Applicant.belongsTo(PayRateType, {
    as: 'payRateTypeInfo',
    foreignKey: 'payRateTypeId'
  });

  Applicant.belongsTo(Currency, {
    as: 'salaryExpectationCurrencyInfo',
    foreignKey: 'salaryExpectationCurrencyId'
  });

  // Applicant-SocialMedia one-to-many
  Applicant.hasMany(ApplicantSocialMedia, {
    as: 'socialMediaLinks',
    foreignKey: 'applicantId',
    onDelete: 'CASCADE'
  });

  ApplicantSocialMedia.belongsTo(Applicant, {
    as: 'applicant',
    foreignKey: 'applicantId'
  });

  // Applicant-Note one-to-many
  Applicant.hasMany(ApplicantNote, {
    as: 'notes',
    foreignKey: 'applicantId',
    onDelete: 'CASCADE'
  });

  ApplicantNote.belongsTo(Applicant, {
    as: 'applicant',
    foreignKey: 'applicantId'
  });

  ApplicantNote.belongsTo(User, {
    as: 'addedByUser',
    foreignKey: 'addedBy'
  });

  // Job-Applicant many-to-many through ApplicantJob
  Job.belongsToMany(Applicant, {
    through: ApplicantJob,
    as: 'applicants',
    foreignKey: 'jobId',
    otherKey: 'applicantId'
  });

  Applicant.belongsToMany(Job, {
    through: ApplicantJob,
    as: 'jobs',
    foreignKey: 'applicantId',
    otherKey: 'jobId'
  });

  // ApplicantJob associations
  ApplicantJob.belongsTo(Applicant, {
    as: 'applicant',
    foreignKey: 'applicantId'
  });

  ApplicantJob.belongsTo(Job, {
    as: 'job',
    foreignKey: 'jobId'
  });

  // WorkflowStage associations
  WorkflowStage.hasMany(WorkflowStageTransition, {
    as: 'allowedTransitions',
    foreignKey: 'fromStageId',
    onDelete: 'CASCADE'
  });

  WorkflowStageTransition.belongsTo(WorkflowStage, {
    as: 'fromStage',
    foreignKey: 'fromStageId'
  });

  WorkflowStageTransition.belongsTo(WorkflowStage, {
    as: 'toStage',
    foreignKey: 'toStageId'
  });

  // ApplicantApplication associations
  ApplicantApplication.belongsTo(Applicant, {
    as: 'applicant',
    foreignKey: 'applicantId'
  });

  ApplicantApplication.belongsTo(Job, {
    as: 'job',
    foreignKey: 'jobId'
  });

  ApplicantApplication.belongsTo(WorkflowStage, {
    as: 'currentStage',
    foreignKey: 'currentStageId'
  });

  // Reverse associations
  Applicant.hasMany(ApplicantApplication, {
    as: 'applications',
    foreignKey: 'applicantId',
    onDelete: 'CASCADE'
  });

  Job.hasMany(ApplicantApplication, {
    as: 'applications',
    foreignKey: 'jobId',
    onDelete: 'CASCADE'
  });

  WorkflowStage.hasMany(ApplicantApplication, {
    as: 'applications',
    foreignKey: 'currentStageId'
  });

  // ApplicationStageHistory associations
  ApplicationStageHistory.belongsTo(ApplicantApplication, {
    as: 'application',
    foreignKey: 'applicationId'
  });

  ApplicationStageHistory.belongsTo(WorkflowStage, {
    as: 'fromStage',
    foreignKey: 'fromStageId'
  });

  ApplicationStageHistory.belongsTo(WorkflowStage, {
    as: 'toStage',
    foreignKey: 'toStageId'
  });

  ApplicationStageHistory.belongsTo(User, {
    as: 'changedBy',
    foreignKey: 'changedById'
  });

  // Reverse associations for ApplicationStageHistory
  ApplicantApplication.hasMany(ApplicationStageHistory, {
    as: 'stageHistory',
    foreignKey: 'applicationId',
    onDelete: 'CASCADE'
  });

  console.log('✅ Sequelize model associations set up successfully');
};

// Initialize models and associations
const initializeModels = async () => {
  try {
    // Set up associations
    setupAssociations();

    // Test database connection
    await sequelize.authenticate();
    console.log('✅ PostgreSQL connection established successfully');

    // Sync models (only in development)
    if (process.env.NODE_ENV === 'development') {
      // Don't alter existing tables, just verify structure
      await sequelize.sync({ alter: false });
      console.log('✅ Database models synchronized');
    }

    return {
      sequelize,
      User,
      Role,
      UserPermission,
      JobStatus,
      JobType,
      JobLocation,
      Currency,
      PayRateType,
      Priority,
      WorkStatus,
      Client,
      UserClient,
      Lead,
      Job,
      JobSkill,
      SequenceCounter,
      Applicant,
      ApplicantJob,
      ApplicantSocialMedia,
      ApplicantNote,
      WorkflowStage,
      WorkflowStageTransition,
      ApplicantApplication,
      ApplicationStageHistory
    };
  } catch (error) {
    console.error('❌ Error initializing Sequelize models:', error);
    throw error;
  }
};

module.exports = {
  sequelize,
  User,
  Role,
  UserPermission,
  JobStatus,
  JobType,
  JobLocation,
  Currency,
  PayRateType,
  Priority,
  WorkStatus,
  Client,
  UserClient,
  Lead,
  Job,
  JobSkill,
  SequenceCounter,
  Applicant,
  ApplicantJob,
  ApplicantSocialMedia,
  ApplicantNote,
  WorkflowStage,
  WorkflowStageTransition,
  ApplicantApplication,
  ApplicationStageHistory,
  initializeModels,
  setupAssociations
};
