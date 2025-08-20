const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const ApplicantNote = sequelize.define('ApplicantNote', {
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
  text: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Note text is required'
      },
      len: {
        args: [1, 5000],
        msg: 'Note text cannot be more than 5000 characters'
      }
    }
  },
  addedBy: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'added_by',
    references: {
      model: 'users',
      key: 'id'
    }
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'created_at'
  }
}, {
  tableName: 'applicant_notes',
  timestamps: false,
  indexes: [
    {
      fields: ['applicant_id']
    },
    {
      fields: ['added_by']
    },
    {
      fields: ['created_at']
    }
  ]
});

// Class methods
ApplicantNote.findByApplicant = async function(applicantId) {
  return await this.findAll({
    where: { applicantId },
    include: [
      {
        model: sequelize.models.User,
        as: 'addedByUser',
        attributes: ['id', 'name', 'email']
      }
    ],
    order: [['createdAt', 'DESC']]
  });
};

ApplicantNote.findByUser = async function(userId) {
  return await this.findAll({
    where: { addedBy: userId },
    include: [
      {
        model: sequelize.models.Applicant,
        as: 'applicant',
        attributes: ['id', 'name', 'email']
      }
    ],
    order: [['createdAt', 'DESC']]
  });
};

ApplicantNote.addNoteToApplicant = async function(applicantId, text, addedBy) {
  return await this.create({
    applicantId,
    text: text.trim(),
    addedBy
  });
};

ApplicantNote.updateNote = async function(noteId, text, userId) {
  const note = await this.findByPk(noteId);
  
  if (!note) {
    throw new Error('Note not found');
  }
  
  // Only allow the original author to update the note
  if (note.addedBy !== userId) {
    throw new Error('You can only update your own notes');
  }
  
  return await note.update({ text: text.trim() });
};

ApplicantNote.deleteNote = async function(noteId, userId) {
  const note = await this.findByPk(noteId);
  
  if (!note) {
    throw new Error('Note not found');
  }
  
  // Only allow the original author to delete the note
  if (note.addedBy !== userId) {
    throw new Error('You can only delete your own notes');
  }
  
  return await note.destroy();
};

ApplicantNote.getNotesArray = async function(applicantId) {
  const notes = await this.findByApplicant(applicantId);
  return notes.map(note => ({
    text: note.text,
    addedBy: note.addedByUser,
    createdAt: note.createdAt
  }));
};

ApplicantNote.getRecentNotes = async function(limit = 10) {
  return await this.findAll({
    include: [
      {
        model: sequelize.models.Applicant,
        as: 'applicant',
        attributes: ['id', 'name', 'email']
      },
      {
        model: sequelize.models.User,
        as: 'addedByUser',
        attributes: ['id', 'name', 'email']
      }
    ],
    order: [['createdAt', 'DESC']],
    limit: limit
  });
};

ApplicantNote.searchNotes = async function(searchTerm, limit = 50) {
  const { Op } = require('sequelize');
  
  return await this.findAll({
    where: {
      text: {
        [Op.iLike]: `%${searchTerm}%`
      }
    },
    include: [
      {
        model: sequelize.models.Applicant,
        as: 'applicant',
        attributes: ['id', 'name', 'email']
      },
      {
        model: sequelize.models.User,
        as: 'addedByUser',
        attributes: ['id', 'name', 'email']
      }
    ],
    order: [['createdAt', 'DESC']],
    limit: limit
  });
};

module.exports = ApplicantNote;
