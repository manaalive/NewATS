const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const JobSkill = sequelize.define('JobSkill', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  jobId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'job_id',
    references: {
      model: 'jobs',
      key: 'id'
    }
  },
  skill: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Skill cannot be empty'
      },
      len: {
        args: [1, 100],
        msg: 'Skill cannot be more than 100 characters'
      }
    }
  }
}, {
  tableName: 'job_skills',
  timestamps: false,
  indexes: [
    {
      fields: ['job_id']
    },
    {
      fields: ['skill']
    },
    {
      unique: true,
      fields: ['job_id', 'skill']
    }
  ]
});

// Class methods
JobSkill.findByJob = async function(jobId) {
  return await this.findAll({
    where: { jobId },
    attributes: ['skill'],
    order: [['skill', 'ASC']]
  });
};

JobSkill.findBySkill = async function(skill) {
  return await this.findAll({
    where: { skill },
    include: [
      {
        model: sequelize.models.Job,
        as: 'job',
        attributes: ['id', 'title', 'status']
      }
    ]
  });
};

JobSkill.addSkillToJob = async function(jobId, skill) {
  const [jobSkill, created] = await this.findOrCreate({
    where: { jobId, skill: skill.trim() },
    defaults: { jobId, skill: skill.trim() }
  });
  
  return { jobSkill, created };
};

JobSkill.removeSkillFromJob = async function(jobId, skill) {
  return await this.destroy({
    where: { jobId, skill: skill.trim() }
  });
};

JobSkill.setJobSkills = async function(jobId, skills) {
  // Remove all existing skills for the job
  await this.destroy({
    where: { jobId }
  });
  
  // Add new skills
  if (skills && skills.length > 0) {
    const skillRecords = skills
      .filter(skill => skill && skill.trim()) // Filter out empty skills
      .map(skill => ({
        jobId,
        skill: skill.trim()
      }));
    
    if (skillRecords.length > 0) {
      return await this.bulkCreate(skillRecords, {
        ignoreDuplicates: true
      });
    }
  }
  
  return [];
};

JobSkill.getSkillsArray = async function(jobId) {
  const skills = await this.findByJob(jobId);
  return skills.map(s => s.skill);
};

JobSkill.getPopularSkills = async function(limit = 20) {
  return await this.findAll({
    attributes: [
      'skill',
      [sequelize.fn('COUNT', sequelize.col('skill')), 'count']
    ],
    group: ['skill'],
    order: [[sequelize.fn('COUNT', sequelize.col('skill')), 'DESC']],
    limit: limit
  });
};

module.exports = JobSkill;
