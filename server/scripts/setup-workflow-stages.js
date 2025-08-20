const { sequelize } = require('../config/database');

async function setupWorkflowStages() {
  try {
    console.log('🔄 Setting up workflow stages...');
    
    // First, create the workflow_stages table if it doesn't exist
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS workflow_stages (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        stage_order INTEGER NOT NULL,
        is_initial BOOLEAN DEFAULT false,
        is_final BOOLEAN DEFAULT false,
        is_default BOOLEAN DEFAULT false,
        color VARCHAR(7) DEFAULT '#007bff',
        icon VARCHAR(30),
        auto_advance_after_days INTEGER,
        is_active BOOLEAN DEFAULT true,
        is_terminal BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    console.log('✅ Workflow stages table created/verified');

    // Create application_stage_history table
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS application_stage_history (
        id SERIAL PRIMARY KEY,
        application_id INTEGER NOT NULL,
        from_stage_id INTEGER,
        to_stage_id INTEGER NOT NULL,
        changed_by_id INTEGER NOT NULL,
        change_reason TEXT,
        notes TEXT,
        changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    console.log('✅ Application stage history table created/verified');

    // Check if workflow stages already exist
    const [existingStages] = await sequelize.query(
      'SELECT COUNT(*) as count FROM workflow_stages WHERE is_active = true'
    );
    
    if (existingStages[0].count > 0) {
      console.log(`⚠️  Found ${existingStages[0].count} existing workflow stages. Skipping insertion.`);
      return;
    }

    // Insert the 10 workflow stages
    const stages = [
      { name: 'Applied', description: 'Candidate status after being tagged for the application process', order: 1, is_initial: true, is_default: true, color: '#2563eb' },
      { name: 'Initial Review', description: 'Preliminary assessment of the application by the recruitment team', order: 2, color: '#f59e0b' },
      { name: 'Account Manager Review', description: 'Evaluation conducted by the account manager responsible for the client or role', order: 3, color: '#8b5cf6' },
      { name: 'Submitted to Client', description: 'Application has been forwarded to the client for consideration', order: 4, color: '#06b6d4' },
      { name: 'First Level Interview (L1)', description: 'Initial interview stage conducted by the client\'s HR', order: 5, color: '#f97316' },
      { name: 'End Client Interview (L2)', description: 'Second-level interview conducted directly by the client or hiring manager', order: 6, color: '#eab308' },
      { name: 'Final Interview (L3)', description: 'Final interview stage, often involving senior leadership or decision-makers', order: 7, color: '#a855f7' },
      { name: 'Hired', description: 'Candidate has been successfully selected and offered the job', order: 8, is_final: true, color: '#16a34a' },
      { name: 'Rejected', description: 'Candidate has been declined at any stage of the process', order: 9, is_final: true, color: '#dc2626' },
      { name: 'Withdrawn', description: 'Candidate has voluntarily withdrawn from the application process', order: 10, is_final: true, color: '#6b7280' }
    ];

    console.log('🔄 Inserting workflow stages...');

    for (const stage of stages) {
      await sequelize.query(`
        INSERT INTO workflow_stages (name, description, stage_order, is_initial, is_final, is_default, color, is_active, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      `, {
        replacements: [
          stage.name,
          stage.description,
          stage.order,
          stage.is_initial || false,
          stage.is_final || false,
          stage.is_default || false,
          stage.color
        ]
      });
      
      console.log(`✅ Inserted: ${stage.name} (Order: ${stage.order})`);
    }

    // Add current_stage_id column to applicant_applications if it doesn't exist
    try {
      await sequelize.query(`
        ALTER TABLE applicant_applications 
        ADD COLUMN IF NOT EXISTS current_stage_id INTEGER;
      `);
      console.log('✅ Added current_stage_id column to applicant_applications');
    } catch (error) {
      console.log('ℹ️  current_stage_id column may already exist');
    }

    // Create indexes
    await sequelize.query(`
      CREATE INDEX IF NOT EXISTS idx_workflow_stages_stage_order ON workflow_stages(stage_order);
    `);
    
    await sequelize.query(`
      CREATE INDEX IF NOT EXISTS idx_workflow_stages_is_default ON workflow_stages(is_default);
    `);

    console.log('✅ Created indexes');

    // Verify the insertion
    const [insertedStages] = await sequelize.query(
      'SELECT id, name, stage_order, is_default FROM workflow_stages ORDER BY stage_order'
    );
    
    console.log('\n🎉 Workflow stages setup completed successfully!');
    console.log('📋 Inserted stages:');
    insertedStages.forEach(stage => {
      console.log(`   ${stage.stage_order}. ${stage.name} ${stage.is_default ? '(DEFAULT)' : ''}`);
    });

    console.log('\n✅ Workflow functionality is now ready!');
    console.log('🔗 You can now use workflow stages in both Applicant and Job Management pages.');

  } catch (error) {
    console.error('❌ Error setting up workflow stages:', error);
    throw error;
  }
}

// Run the setup if this script is executed directly
if (require.main === module) {
  setupWorkflowStages()
    .then(() => {
      console.log('🏁 Setup completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Setup failed:', error);
      process.exit(1);
    });
}

module.exports = { setupWorkflowStages };
