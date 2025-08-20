/**
 * All Lookup Table Controllers for PostgreSQL
 * Uses the generic lookup controller factory to create controllers for all lookup tables
 */

const createLookupController = require('./lookupController-postgresql');
const {
  JobType,
  JobLocation,
  Currency,
  PayRateType,
  Priority,
  WorkStatus
} = require('../models/sequelize');

// Create controllers for each lookup table
const jobTypeController = createLookupController(JobType, 'JobType');
const jobLocationController = createLookupController(JobLocation, 'JobLocation');
const currencyController = createLookupController(Currency, 'Currency');
const payRateTypeController = createLookupController(PayRateType, 'PayRateType');
const priorityController = createLookupController(Priority, 'Priority');
const workStatusController = createLookupController(WorkStatus, 'WorkStatus');

// Export all controllers
module.exports = {
  // JobType controllers
  getJobTypes: jobTypeController.getJobTypes,
  getJobType: jobTypeController.getJobType,
  createJobType: jobTypeController.createJobType,
  updateJobType: jobTypeController.updateJobType,
  deleteJobType: jobTypeController.deleteJobType,
  getActiveJobTypes: jobTypeController.getActiveJobTypes,
  bulkCreateJobTypes: jobTypeController.bulkCreateJobTypes,

  // JobLocation controllers
  getJobLocations: jobLocationController.getJobLocations,
  getJobLocation: jobLocationController.getJobLocation,
  createJobLocation: jobLocationController.createJobLocation,
  updateJobLocation: jobLocationController.updateJobLocation,
  deleteJobLocation: jobLocationController.deleteJobLocation,
  getActiveJobLocations: jobLocationController.getActiveJobLocations,
  bulkCreateJobLocations: jobLocationController.bulkCreateJobLocations,

  // Currency controllers
  getCurrencies: currencyController.getCurrencies,
  getCurrency: currencyController.getCurrency,
  createCurrency: currencyController.createCurrency,
  updateCurrency: currencyController.updateCurrency,
  deleteCurrency: currencyController.deleteCurrency,
  getActiveCurrencies: currencyController.getActiveCurrencies,
  bulkCreateCurrencies: currencyController.bulkCreateCurrencies,

  // PayRateType controllers
  getPayRateTypes: payRateTypeController.getPayRateTypes,
  getPayRateType: payRateTypeController.getPayRateType,
  createPayRateType: payRateTypeController.createPayRateType,
  updatePayRateType: payRateTypeController.updatePayRateType,
  deletePayRateType: payRateTypeController.deletePayRateType,
  getActivePayRateTypes: payRateTypeController.getActivePayRateTypes,
  bulkCreatePayRateTypes: payRateTypeController.bulkCreatePayRateTypes,

  // Priority controllers
  getPriorities: priorityController.getPriorities,
  getPriority: priorityController.getPriority,
  createPriority: priorityController.createPriority,
  updatePriority: priorityController.updatePriority,
  deletePriority: priorityController.deletePriority,
  getActivePriorities: priorityController.getActivePriorities,
  bulkCreatePriorities: priorityController.bulkCreatePriorities,

  // WorkStatus controllers
  getWorkStatuses: workStatusController.getWorkStatuses,
  getWorkStatus: workStatusController.getWorkStatus,
  createWorkStatus: workStatusController.createWorkStatus,
  updateWorkStatus: workStatusController.updateWorkStatus,
  deleteWorkStatus: workStatusController.deleteWorkStatus,
  getActiveWorkStatuses: workStatusController.getActiveWorkStatuses,
  bulkCreateWorkStatuses: workStatusController.bulkCreateWorkStatuses
};
