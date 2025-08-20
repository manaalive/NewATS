const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const ApplicantSocialMedia = sequelize.define('ApplicantSocialMedia', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  applicantId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'applicant_id',
    references: {
      model: 'applicants',
      key: 'id'
    }
  },
  platform: {
    type: DataTypes.STRING(50),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Platform name is required'
      },
      len: {
        args: [1, 50],
        msg: 'Platform name cannot be more than 50 characters'
      }
    }
  },
  url: {
    type: DataTypes.STRING(500),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'URL is required'
      },
      len: {
        args: [1, 500],
        msg: 'URL cannot be more than 500 characters'
      },
      isUrl: {
        msg: 'Please provide a valid URL'
      }
    }
  }
}, {
  tableName: 'applicant_social_media',
  timestamps: false,
  indexes: [
    {
      fields: ['applicant_id']
    },
    {
      fields: ['platform']
    },
    {
      unique: true,
      fields: ['applicant_id', 'platform']
    }
  ]
});

// Class methods
ApplicantSocialMedia.findByApplicant = async function(applicantId) {
  return await this.findAll({
    where: { applicantId },
    attributes: ['platform', 'url'],
    order: [['platform', 'ASC']]
  });
};

ApplicantSocialMedia.findByPlatform = async function(platform) {
  return await this.findAll({
    where: { platform },
    include: [
      {
        model: sequelize.models.Applicant,
        as: 'applicant',
        attributes: ['id', 'name', 'email']
      }
    ]
  });
};

ApplicantSocialMedia.addSocialMediaToApplicant = async function(applicantId, platform, url) {
  const [socialMedia, created] = await this.findOrCreate({
    where: { applicantId, platform: platform.trim() },
    defaults: { applicantId, platform: platform.trim(), url: url.trim() }
  });
  
  if (!created) {
    // Update existing URL
    await socialMedia.update({ url: url.trim() });
  }
  
  return { socialMedia, created };
};

ApplicantSocialMedia.removeSocialMediaFromApplicant = async function(applicantId, platform) {
  return await this.destroy({
    where: { applicantId, platform: platform.trim() }
  });
};

ApplicantSocialMedia.setApplicantSocialMedia = async function(applicantId, socialMediaLinks) {
  // Remove all existing social media for the applicant
  await this.destroy({
    where: { applicantId }
  });
  
  // Add new social media links
  if (socialMediaLinks && socialMediaLinks.length > 0) {
    const socialMediaRecords = socialMediaLinks
      .filter(link => link && link.platform && link.url) // Filter out invalid links
      .map(link => ({
        applicantId,
        platform: link.platform.trim(),
        url: link.url.trim()
      }));
    
    if (socialMediaRecords.length > 0) {
      return await this.bulkCreate(socialMediaRecords, {
        ignoreDuplicates: true
      });
    }
  }
  
  return [];
};

ApplicantSocialMedia.getSocialMediaArray = async function(applicantId) {
  const socialMedia = await this.findByApplicant(applicantId);
  return socialMedia.map(sm => ({
    platform: sm.platform,
    url: sm.url
  }));
};

ApplicantSocialMedia.getPopularPlatforms = async function(limit = 10) {
  return await this.findAll({
    attributes: [
      'platform',
      [sequelize.fn('COUNT', sequelize.col('platform')), 'count']
    ],
    group: ['platform'],
    order: [[sequelize.fn('COUNT', sequelize.col('platform')), 'DESC']],
    limit: limit
  });
};

module.exports = ApplicantSocialMedia;
