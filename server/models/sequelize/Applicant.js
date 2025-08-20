const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const Applicant = sequelize.define('Applicant', {
  // EXACTLY MATCHING THE DATABASE SCHEMA PROVIDED
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  uniqueId: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'unique_id'
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false
  },
  resume: {
    type: DataTypes.STRING,
    allowNull: true
  },
  status: {
    type: DataTypes.STRING,
    allowNull: true,
    defaultValue: 'new'
  },
  dateOfBirth: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    field: 'date_of_birth'
  },
  ssn: {
    type: DataTypes.STRING,
    allowNull: true
  },
  driversLicense: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'drivers_license'
  },
  locationId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'location_id'
  },
  workAuthorizationStatus: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'work_authorization_status'
  },
  candidateEmployerDetails: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'candidate_employer_details'
  },
  notesComments: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'notes_comments'
  },
  country: {
    type: DataTypes.STRING,
    allowNull: true
  },
  state: {
    type: DataTypes.STRING,
    allowNull: true
  },
  zipCode: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'zip_code'
  },
  source: {
    type: DataTypes.STRING,
    allowNull: true
  },
  experienceInYears: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'experience_in_years'
  },
  ownershipId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'ownership_id'
  },
  jobTitle: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'job_title'
  },
  currencyId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'currency_id'
  },
  payRateTypeId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'pay_rate_type_id'
  },
  expectedPay: {
    type: DataTypes.DECIMAL,
    allowNull: true,
    field: 'expected_pay'
  },
  appliedById: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'applied_by_id'
  },
  salaryExpectationAmount: {
    type: DataTypes.DECIMAL,
    allowNull: true,
    field: 'salary_expectation_amount'
  },
  salaryExpectationCurrencyId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'salary_expectation_currency_id'
  },
  createdAt: {
    type: DataTypes.DATE,
    allowNull: true,
    defaultValue: DataTypes.NOW,
    field: 'created_at'
  },
  updatedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    defaultValue: DataTypes.NOW,
    field: 'updated_at'
  }
}, {
  tableName: 'applicants',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Class methods
Applicant.findActive = async function() {
  return await this.findAll({
    where: { status: ['new', 'reviewed', 'interview'] },
    include: [
      {
        model: sequelize.models.JobLocation,
        as: 'locationInfo',
        attributes: ['id', 'name', 'city', 'state']
      },
      {
        model: sequelize.models.User,
        as: 'ownerInfo',
        attributes: ['id', 'name', 'email']
      },
      {
        model: sequelize.models.User,
        as: 'appliedByInfo',
        attributes: ['id', 'name', 'email']
      }
    ],
    order: [['createdAt', 'DESC']]
  });
};

Applicant.findByStatus = async function(status) {
  return await this.findAll({
    where: { status },
    include: [
      {
        model: sequelize.models.JobLocation,
        as: 'locationInfo',
        attributes: ['id', 'name', 'city', 'state']
      },
      {
        model: sequelize.models.User,
        as: 'ownerInfo',
        attributes: ['id', 'name', 'email']
      }
    ],
    order: [['createdAt', 'DESC']]
  });
};

Applicant.findByOwner = async function(userId) {
  return await this.findAll({
    where: { ownership: userId },
    include: [
      {
        model: sequelize.models.JobLocation,
        as: 'locationInfo',
        attributes: ['id', 'name', 'city', 'state']
      }
    ],
    order: [['createdAt', 'DESC']]
  });
};

Applicant.findWithFullDetails = async function(applicantId) {
  return await this.findByPk(applicantId, {
    include: [
      {
        model: sequelize.models.JobLocation,
        as: 'locationInfo',
        attributes: ['id', 'name', 'city', 'state', 'country']
      },
      {
        model: sequelize.models.User,
        as: 'ownerInfo',
        attributes: ['id', 'name', 'email', 'role']
      },
      {
        model: sequelize.models.User,
        as: 'appliedByInfo',
        attributes: ['id', 'name', 'email']
      },
      {
        model: sequelize.models.Currency,
        as: 'currencyInfo',
        attributes: ['id', 'code', 'name', 'symbol']
      },
      {
        model: sequelize.models.PayRateType,
        as: 'payRateTypeInfo',
        attributes: ['id', 'name', 'description']
      },
      {
        model: sequelize.models.Currency,
        as: 'salaryExpectationCurrencyInfo',
        attributes: ['id', 'code', 'name', 'symbol']
      },
      {
        model: sequelize.models.ApplicantSocialMedia,
        as: 'socialMediaLinks',
        attributes: ['platform', 'url']
      },
      {
        model: sequelize.models.ApplicantNote,
        as: 'notes',
        attributes: ['text', 'createdAt'],
        include: [
          {
            model: sequelize.models.User,
            as: 'addedByUser',
            attributes: ['id', 'name', 'email']
          }
        ],
        order: [['createdAt', 'DESC']]
      }
    ]
  });
};

// Instance methods
Applicant.prototype.toJSON = function() {
  const values = Object.assign({}, this.get());
  
  // Format salary expectation object for compatibility
  values.salaryExpectation = {
    amount: values.salaryExpectationAmount,
    currency: values.salaryExpectationCurrencyInfo || values.salaryExpectationCurrency
  };
  
  // Clean up flattened fields
  delete values.salaryExpectationAmount;
  delete values.salaryExpectationCurrency;
  delete values.salaryExpectationCurrencyInfo;
  
  // Map relationship fields for compatibility
  if (values.locationInfo) {
    values.location = values.locationInfo;
    delete values.locationInfo;
  }
  
  if (values.ownerInfo) {
    values.ownership = values.ownerInfo;
    delete values.ownerInfo;
  }
  
  if (values.appliedByInfo) {
    values.appliedBy = values.appliedByInfo;
    delete values.appliedByInfo;
  }
  
  if (values.currencyInfo) {
    values.currency = values.currencyInfo;
    delete values.currencyInfo;
  }
  
  if (values.payRateTypeInfo) {
    values.payRateType = values.payRateTypeInfo;
    delete values.payRateTypeInfo;
  }
  
  return values;
};

module.exports = Applicant;
