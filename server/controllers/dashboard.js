const { Op, fn, col, literal } = require('sequelize');
const { sequelize } = require('../config/database');
const models = require('../models/sequelize');
const ErrorResponse = require('../utils/errorResponse');

// Initialize models and associations
const initModels = async () => {
  if (!models.initialized) {
    await models.initializeModels();
    models.initialized = true;
  }
  return models;
};

const { User, Role, Job, Applicant, ApplicantApplication, WorkflowStage, PayRateType, JobLocation, Priority, JobStatus } = models;

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Private/Admin
exports.getDashboardStats = async (req, res, next) => {
  try {
    // Initialize models and associations
    await initModels();
    
    // Get job status IDs for filtering
    const openStatus = await JobStatus.findOne({ where: { name: 'Open' } });
    const inProgressStatus = await JobStatus.findOne({ where: { name: 'In Progress' } });
    const completedStatus = await JobStatus.findOne({ where: { name: 'Completed' } });
    const onHoldStatus = await JobStatus.findOne({ where: { name: 'On Hold' } });
    const closedStatus = await JobStatus.findOne({ where: { name: 'Closed' } });

    const [userCount, roleCount, openJobs, inProgressJobs, completedJobs, onHoldJobs, closedJobs, applicantStats, jobLocations, jobPriorities] = await Promise.all([
      User.count(),
      Role.count(),
      Job.count({ where: { statusId: openStatus?.id } }),
      Job.count({ where: { statusId: inProgressStatus?.id } }),
      Job.count({ where: { statusId: completedStatus?.id } }),
      Job.count({ where: { statusId: onHoldStatus?.id } }),
      Job.count({ where: { statusId: closedStatus?.id } }),
      
      // Applicant stats by status
      Applicant.findAll({
        attributes: [
          'status',
          [fn('COUNT', col('id')), 'count']
        ],
        group: ['status'],
        raw: true
      }),
      
      // Job locations with counts
      Job.findAll({
        attributes: [
          'locationId',
          [fn('COUNT', col('Job.id')), 'count']
        ],
        include: [{
          model: JobLocation,
          as: 'locationInfo',
          attributes: ['id', 'name', 'city', 'state', 'country']
        }],
        where: {
          locationId: { [Op.ne]: null }
        },
        group: ['locationId', 'locationInfo.id'],
        order: [[fn('COUNT', col('Job.id')), 'DESC']],
        raw: false
      }),
      
      // Job priorities with counts and deadline analysis
      sequelize.query(`
        SELECT 
          j."priority_id" as priority_id,
          p.name as priority_name,
          COUNT(j.id) as count,
          AVG(
            CASE 
              WHEN j.deadline IS NOT NULL THEN 
                EXTRACT(EPOCH FROM (j.deadline - NOW())) / (24 * 60 * 60)
              ELSE 30
            END
          ) as avg_days_to_deadline
        FROM jobs j
        LEFT JOIN priorities p ON j."priority_id" = p.id
        WHERE j."priority_id" IS NOT NULL AND p.id IS NOT NULL
        GROUP BY j."priority_id", p.name
        ORDER BY avg_days_to_deadline ASC
      `, { type: sequelize.QueryTypes.SELECT })
    ]);

    // Format applicant stats
    const applicantStatusMap = applicantStats.reduce((acc, curr) => {
      acc[curr.status] = parseInt(curr.count);
      return acc;
    }, {});

    // Format job locations
    const formattedJobLocations = jobLocations.map(job => ({
      id: job.locationId,
      name: job.locationInfo ? 
        job.locationInfo.name || `${job.locationInfo.city}, ${job.locationInfo.state}` || `${job.locationInfo.state}, ${job.locationInfo.country}` || 'Unknown Location' :
        'Unknown Location',
      count: parseInt(job.dataValues.count),
      city: job.locationInfo?.city,
      state: job.locationInfo?.state,
      country: job.locationInfo?.country
    }));

    // Format job priorities
    const formattedJobPriorities = jobPriorities.map(pri => ({
      id: pri.priority_id,
      name: pri.priority_name,
      count: parseInt(pri.count),
      avgDaysToDeadline: parseFloat(pri.avg_days_to_deadline)
    }));

    res.status(200).json({
      success: true,
      data: {
        users: userCount,
        roles: roleCount,
        applicants: {
          statuses: applicantStatusMap
        },
        jobs: {
          total: (openJobs || 0) + (inProgressJobs || 0) + (completedJobs || 0) + (onHoldJobs || 0) + (closedJobs || 0),
          open: openJobs || 0,
          inProgress: inProgressJobs || 0,
          completed: completedJobs || 0,
          closed: closedJobs || 0,
          onHold: onHoldJobs || 0,
          locations: formattedJobLocations,
          priorities: formattedJobPriorities
        }
      }
    });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    next(err);
  }
};

// @desc    Get salary comparison data
// @route   GET /api/dashboard/salary-comparison
// @access  Private/Admin
exports.getSalaryComparison = async (req, res, next) => {
  try {
    const salaryData = await Applicant.findAll({
      attributes: [
        ['expected_pay', 'expectedSalary'],
        ['salary_expectation_amount', 'offeredSalary'],
        [literal('"salary_expectation_amount" - "expected_pay"'), 'difference']
      ],
      where: {
        expected_pay: { [Op.ne]: null },
        salary_expectation_amount: { [Op.ne]: null }
      },
      raw: true
    });

    res.status(200).json({
      success: true,
      data: salaryData
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get pay rate distribution
// @route   GET /api/dashboard/pay-rate-distribution
// @access  Private/Admin
exports.getPayRateDistribution = async (req, res, next) => {
  try {
    const payRateData = await Job.findAll({
      attributes: [
        'payRateTypeId',
        [fn('COUNT', col('Job.id')), 'count']
      ],
      include: [{
        model: PayRateType,
        as: 'payRateTypeInfo',
        attributes: ['id', 'name']
      }],
      where: {
        payRateTypeId: { [Op.ne]: null }
      },
      group: ['payRateTypeId', 'payRateTypeInfo.id'],
      raw: false
    });

    const formattedData = payRateData.map(item => ({
      id: item.payRateTypeId,
      name: item.payRateTypeInfo?.name || 'Unknown',
      count: parseInt(item.dataValues.count)
    }));

    res.status(200).json({
      success: true,
      data: formattedData
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get application volume trends
// @route   GET /api/dashboard/application-volume
// @access  Private/Admin
exports.getApplicationVolume = async (req, res, next) => {
  try {
    const volumeData = await sequelize.query(`
      SELECT 
        EXTRACT(YEAR FROM "created_at") as year,
        EXTRACT(MONTH FROM "created_at") as month,
        EXTRACT(DAY FROM "created_at") as day,
        COUNT(*) as count
      FROM applicants
      GROUP BY EXTRACT(YEAR FROM "created_at"), EXTRACT(MONTH FROM "created_at"), EXTRACT(DAY FROM "created_at")
      ORDER BY year, month, day
    `, { type: sequelize.QueryTypes.SELECT });

    const formattedData = volumeData.map(item => ({
      _id: {
        year: parseInt(item.year),
        month: parseInt(item.month),
        day: parseInt(item.day)
      },
      count: parseInt(item.count)
    }));

    res.status(200).json({
      success: true,
      data: formattedData
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get seasonal hiring patterns
// @route   GET /api/dashboard/seasonal-hiring
// @access  Private/Admin
exports.getSeasonalHiring = async (req, res, next) => {
  try {
    const hiringData = await sequelize.query(`
      SELECT 
        EXTRACT(YEAR FROM "created_at") as year,
        EXTRACT(MONTH FROM "created_at") as month,
        COUNT(*) as count
      FROM jobs
      GROUP BY EXTRACT(YEAR FROM "created_at"), EXTRACT(MONTH FROM "created_at")
      ORDER BY year, month
    `, { type: sequelize.QueryTypes.SELECT });

    const formattedData = hiringData.map(item => ({
      _id: {
        year: parseInt(item.year),
        month: parseInt(item.month)
      },
      count: parseInt(item.count)
    }));

    res.status(200).json({
      success: true,
      data: formattedData
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get applicant management statistics
// @route   GET /api/dashboard/applicant-stats
// @access  Private/Admin/HiringManager
exports.getApplicantManagementStats = async (req, res, next) => {
  try {
    // Get all applicants with their status and creation dates
    const allApplicants = await Applicant.findAll({
      attributes: ['status', 'createdAt'],
      raw: true
    });
    
    // Count applicants by status
    let newApplicants = 0;
    let reviewedApplicants = 0;
    let interviewApplicants = 0;
    let hiredApplicants = 0;
    let rejectedApplicants = 0;
    
    allApplicants.forEach(applicant => {
      const status = (applicant.status || 'new').toLowerCase().trim();
      
      switch (status) {
        case 'new':
          newApplicants++;
          break;
        case 'reviewed':
          reviewedApplicants++;
          break;
        case 'interview':
          interviewApplicants++;
          break;
        case 'hired':
          hiredApplicants++;
          break;
        case 'rejected':
          rejectedApplicants++;
          break;
        default:
          newApplicants++; // Default to new
      }
    });

    // Calculate total applicants
    const totalApplicants = allApplicants.length;

    // Calculate average applicants per week
    let avgApplicantsPerWeek = 0;
    if (allApplicants.length > 0) {
      // Get the oldest applicant creation date
      const oldestApplicant = allApplicants.reduce((oldest, applicant) => {
        return new Date(applicant.createdAt) < new Date(oldest.createdAt) ? applicant : oldest;
      });
      
      // Calculate weeks since the first applicant was created
      const now = new Date();
      const firstApplicantDate = new Date(oldestApplicant.createdAt);
      const timeDifference = now - firstApplicantDate;
      const weeksDifference = Math.max(1, Math.floor(timeDifference / (1000 * 60 * 60 * 24 * 7))); // At least 1 week
      
      avgApplicantsPerWeek = Math.round(totalApplicants / weeksDifference);
    }

    const result = {
      newApplicants: newApplicants,
      reviewedApplicants: reviewedApplicants,
      interviewApplicants: interviewApplicants,
      hiredApplicants: hiredApplicants,
      rejectedApplicants: rejectedApplicants,
      totalApplicants: totalApplicants,
      avgApplicantsPerWeek: avgApplicantsPerWeek
    };

    console.log('Applicant stats result:', result);

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (err) {
    console.error('Error in getApplicantManagementStats:', err);
    next(err);
  }
};

// @desc    Get job management statistics
// @route   GET /api/dashboard/job-stats
// @access  Private/Admin/HiringManager
exports.getJobManagementStats = async (req, res, next) => {
  try {
    // Get all jobs with their status populated and creation dates
    const allJobsWithStatus = await Job.findAll({
      include: [{
        model: JobStatus,
        as: 'statusInfo',
        attributes: ['name']
      }],
      attributes: ['id', 'createdAt'],
      raw: false
    });
    
    console.log('All jobs with status:', allJobsWithStatus.map(job => ({
      id: job.id,
      status: job.statusInfo,
      createdAt: job.createdAt
    })));

    // Count jobs by status name (case insensitive and flexible matching)
    let openJobs = 0;
    let inProgressJobs = 0;
    let completedJobs = 0;
    let onHoldJobs = 0;
    
    allJobsWithStatus.forEach(job => {
      if (job.statusInfo && job.statusInfo.name) {
        const statusName = job.statusInfo.name.toLowerCase().trim();
        console.log('Processing job status:', statusName);
        
        if (statusName === 'open') {
          openJobs++;
        } else if (statusName === 'in progress' || statusName === 'inprogress' || statusName === 'progress') {
          inProgressJobs++;
        } else if (statusName === 'completed' || statusName === 'complete' || statusName === 'closed') {
          completedJobs++;
        } else if (statusName === 'on hold' || statusName === 'onhold' || statusName === 'hold') {
          onHoldJobs++;
        }
      }
    });

    console.log('Job counts:', { openJobs, inProgressJobs, completedJobs, onHoldJobs });

    // Calculate total jobs
    const totalJobs = allJobsWithStatus.length;

    // Calculate average job postings per week
    let avgJobPostingsPerWeek = 0;
    if (allJobsWithStatus.length > 0) {
      // Get the oldest job creation date
      const oldestJob = allJobsWithStatus.reduce((oldest, job) => {
        return new Date(job.createdAt) < new Date(oldest.createdAt) ? job : oldest;
      });
      
      // Calculate weeks since the first job was created
      const now = new Date();
      const firstJobDate = new Date(oldestJob.createdAt);
      const timeDifference = now - firstJobDate;
      const weeksDifference = Math.max(1, Math.floor(timeDifference / (1000 * 60 * 60 * 24 * 7))); // At least 1 week
      
      avgJobPostingsPerWeek = Math.round(totalJobs / weeksDifference);
    }

    const result = {
      openJobs: openJobs,
      inProgressJobs: inProgressJobs,
      totalJobs: totalJobs,
      completedJobs: completedJobs,
      avgJobPostingsPerWeek: avgJobPostingsPerWeek
    };

    console.log('Final result:', result);

    res.status(200).json({
      success: true,
      data: result
    });
  } catch (err) {
    console.error('Error in getJobManagementStats:', err);
    next(err);
  }
};

// @desc    Get workflow stage statistics
// @route   GET /api/dashboard/workflow-stages
// @access  Private/Admin
exports.getWorkflowStageStats = async (req, res, next) => {
  try {
    // Initialize models and associations
    await initModels();
    
    const workflowStageData = await ApplicantApplication.findAll({
      attributes: [
        'currentStageId',
        [fn('COUNT', col('ApplicantApplication.id')), 'count']
      ],
      include: [{
        model: WorkflowStage,
        as: 'currentStage',
        attributes: ['id', 'name', 'color', 'order']
      }],
      where: {
        status: 'active',
        currentStageId: { [Op.ne]: null }
      },
      group: ['currentStageId', 'currentStage.id'],
      order: [[{ model: WorkflowStage, as: 'currentStage' }, 'order', 'ASC']],
      raw: false
    });

    const formattedData = workflowStageData.map(item => ({
      id: item.currentStageId,
      name: item.currentStage?.name || 'Unknown Stage',
      count: parseInt(item.dataValues.count),
      color: item.currentStage?.color,
      order: item.currentStage?.order
    }));

    res.status(200).json({
      success: true,
      data: formattedData
    });
  } catch (err) {
    next(err);
  }
};
