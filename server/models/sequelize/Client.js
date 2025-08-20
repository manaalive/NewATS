const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const Client = sequelize.define('Client', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Please add a client name'
      },
      len: {
        args: [1, 100],
        msg: 'Name cannot be more than 100 characters'
      }
    }
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: true,
    validate: {
      isEmail: {
        msg: 'Please add a valid email'
      }
    }
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: true,
    validate: {
      len: {
        args: [0, 20],
        msg: 'Phone number cannot be longer than 20 characters'
      }
    }
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Please add an address'
      }
    }
  },
  industry: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Please add an industry type'
      }
    }
  },
  contactPerson: {
    type: DataTypes.STRING(100),
    allowNull: true,
    field: 'contact_person'
  },
  website: {
    type: DataTypes.STRING(255),
    allowNull: true,
    validate: {
      isUrl: {
        msg: 'Please enter a valid website URL'
      }
    }
  },
  clientType: {
    type: DataTypes.ENUM('MSP', 'SI', 'End Client'),
    allowNull: false,
    defaultValue: 'MSP',
    field: 'client_type'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  },
  // Analytics fields
  totalJobsPosted: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'total_jobs_posted'
  },
  activeJobsCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'active_jobs_count'
  },
  hiredCandidatesCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'hired_candidates_count'
  },
  avgTimeToHire: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
    field: 'avg_time_to_hire'
  },
  // Foreign keys
  addedBy: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'added_by',
    references: {
      model: 'users',
      key: 'id'
    }
  },
  defaultCurrency: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'default_currency',
    references: {
      model: 'currencies',
      key: 'id'
    }
  },
  parentClientId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'parent_client_id',
    references: {
      model: 'clients',
      key: 'id'
    }
  },
}, {
  tableName: 'clients',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Class methods
Client.findActive = async function() {
  return await this.findAll({
    where: { isActive: true },
    order: [['name', 'ASC']],
    include: [
      {
        model: sequelize.models.User,
        as: 'addedByUser',
        attributes: ['id', 'name', 'email']
      },
      {
        model: sequelize.models.Currency,
        as: 'currency',
        attributes: ['id', 'code', 'name', 'symbol']
      }
    ]
  });
};

Client.findByName = async function(name) {
  return await this.findOne({
    where: { name },
    include: [
      {
        model: sequelize.models.User,
        as: 'addedByUser',
        attributes: ['id', 'name', 'email']
      },
      {
        model: sequelize.models.Currency,
        as: 'currency',
        attributes: ['id', 'code', 'name', 'symbol']
      }
    ]
  });
};

Client.findByUser = async function(userId) {
  return await this.findAll({
    where: { addedBy: userId },
    order: [['name', 'ASC']],
    include: [
      {
        model: sequelize.models.Currency,
        as: 'currency',
        attributes: ['id', 'code', 'name', 'symbol']
      }
    ]
  });
};

Client.findWithAnalytics = async function(clientId) {
  return await this.findByPk(clientId, {
    include: [
      {
        model: sequelize.models.User,
        as: 'addedByUser',
        attributes: ['id', 'name', 'email']
      },
      {
        model: sequelize.models.Currency,
        as: 'currency',
        attributes: ['id', 'code', 'name', 'symbol']
      }
    ]
  });
};

// Instance methods
Client.prototype.updateAnalytics = async function() {
  // This will be implemented when Job model is available
  // For now, just return the current instance
  return this;
};

Client.prototype.toJSON = function() {
  const values = Object.assign({}, this.get());
  
  // Add _id for frontend compatibility
  values._id = values.id;
  
  // Format for compatibility with frontend
  if (values.addedByUser) {
    values.addedBy = values.addedByUser;
    delete values.addedByUser;
  }
  
  if (values.currency) {
    values.defaultCurrency = values.currency;
    delete values.currency;
  }
  
  return values;
};

module.exports = Client;
