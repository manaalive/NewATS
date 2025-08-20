const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const ApplicantJob = sequelize.define('ApplicantJob', {
  // EXACTLY MATCHING THE PROVIDED DATABASE SCHEMA
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  applicantId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'applicant_id'
  },
  jobId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'job_id'
  },
  createdAt: {
    type: DataTypes.DATE,
    allowNull: true,
    defaultValue: DataTypes.NOW,
    field: 'created_at'
  }
}, {
  tableName: 'applicant_jobs',
  timestamps: false, // No updated_at column exists
  indexes: [
    {
      unique: true,
      fields: ['applicant_id', 'job_id']
    }
  ]
});

module.exports = ApplicantJob;
