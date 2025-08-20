const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const SequenceCounter = sequelize.define('SequenceCounter', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  entityType: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    field: 'entity_type'
  },
  currentValue: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'current_value'
  },
  prefix: {
    type: DataTypes.STRING(10),
    allowNull: true
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'updated_at'
  }
}, {
  tableName: 'sequence_counters',
  timestamps: false
});

// Class methods
SequenceCounter.getNextSequence = async function(entityType) {
  const transaction = await sequelize.transaction();
  
  try {
    // Find or create the sequence counter
    let [counter, created] = await this.findOrCreate({
      where: { entityType },
      defaults: {
        entityType,
        currentValue: 0,
        prefix: entityType.split('-')[1] || entityType.substring(0, 3).toUpperCase()
      },
      transaction
    });

    // Increment the counter
    counter.currentValue += 1;
    await counter.save({ transaction });

    // Generate the ID
    const paddedNumber = counter.currentValue.toString().padStart(4, '0');
    const generatedId = `${counter.prefix}-${paddedNumber}`;

    await transaction.commit();

    return {
      id: generatedId,
      sequence: counter.currentValue
    };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

SequenceCounter.getCurrentValue = async function(entityType) {
  const counter = await this.findOne({
    where: { entityType }
  });
  
  return counter ? counter.currentValue : 0;
};

SequenceCounter.resetSequence = async function(entityType, value = 0) {
  const [counter] = await this.findOrCreate({
    where: { entityType },
    defaults: {
      entityType,
      currentValue: value,
      prefix: entityType.split('-')[1] || entityType.substring(0, 3).toUpperCase()
    }
  });

  counter.currentValue = value;
  await counter.save();

  return counter;
};

module.exports = SequenceCounter;
