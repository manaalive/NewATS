require('dotenv').config({ path: './server/.env' });

// Simple script to debug applicants database issue
async function debugApplicantsDatabase() {
  console.log('🔍 Starting applicants database debug...');
  
  try {
    // Connect to database directly
    const { Sequelize } = require('sequelize');
    const sequelize = new Sequelize(
      process.env.DB_NAME,
      process.env.DB_USER,
      process.env.DB_PASSWORD,
      {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: 'postgres',
        logging: false // Disable SQL logging for cleaner output
      }
    );

    console.log('📊 Testing database connection...');
    await sequelize.authenticate();
    console.log('✅ Database connection successful');

    // Check how many applicants are in the database
    console.log('📊 Checking applicants count in database...');
    const [results] = await sequelize.query('SELECT COUNT(*) as count FROM "Applicants"');
    console.log(`📊 Total applicants in database: ${results[0].count}`);

    if (results[0].count > 0) {
      // Get all applicant data
      console.log('📊 Getting all applicant data...');
      const [applicants] = await sequelize.query(`
        SELECT id, name, email, phone, status, "appliedById", "createdAt", "updatedAt" 
        FROM "Applicants" 
        ORDER BY "createdAt" DESC
      `);
      console.log('📊 All applicants:');
      applicants.forEach((applicant, index) => {
        console.log(`  ${index + 1}. ${applicant.name} (${applicant.email}) - Status: ${applicant.status} - ID: ${applicant.id}`);
      });

      // Check applications table
      console.log('📊 Checking applicant applications...');
      const [applications] = await sequelize.query('SELECT COUNT(*) as count FROM "ApplicantApplications"');
      console.log(`📊 Total applications in database: ${applications[0].count}`);

      if (applications[0].count > 0) {
        const [appDetails] = await sequelize.query(`
          SELECT aa.id, aa."applicantId", aa."jobId", aa.status, aa."appliedDate",
                 a.name as applicant_name, j.title as job_title
          FROM "ApplicantApplications" aa
          LEFT JOIN "Applicants" a ON aa."applicantId" = a.id
          LEFT JOIN "Jobs" j ON aa."jobId" = j.id
          ORDER BY aa."appliedDate" DESC
          LIMIT 10
        `);
        console.log('📊 Sample applications:');
        appDetails.forEach((app, index) => {
          console.log(`  ${index + 1}. ${app.applicant_name} -> ${app.job_title} (Status: ${app.status})`);
        });
      }

      // Check users and their permissions
      console.log('📊 Checking users and roles...');
      const [users] = await sequelize.query(`
        SELECT u.id, u.name, u.email, u.role, 
               array_agg(DISTINCT p.name) as permissions
        FROM "Users" u
        LEFT JOIN "RolePermissions" rp ON u.role = rp."roleId"
        LEFT JOIN "Permissions" p ON rp."permissionId" = p.id
        GROUP BY u.id, u.name, u.email, u.role
        ORDER BY u."createdAt" DESC
        LIMIT 5
      `);
      console.log('📊 Sample users with permissions:');
      users.forEach((user, index) => {
        console.log(`  ${index + 1}. ${user.name} (${user.email}) - Role: ${user.role}`);
        console.log(`     Permissions: ${user.permissions ? user.permissions.join(', ') : 'None'}`);
      });

      // Test the Sequelize models directly
      console.log('📊 Testing Sequelize models...');
      const models = require('./server/models/sequelize');
      const { Applicant, ApplicantApplication, Job, WorkflowStage } = models;

      console.log('📊 Testing Applicant model...');
      const applicantCount = await Applicant.count();
      console.log(`📊 Applicant model count: ${applicantCount}`);

      if (applicantCount > 0) {
        const sampleApplicants = await Applicant.findAll({
          limit: 3,
          include: [
            {
              model: ApplicantApplication,
              as: 'applications',
              include: [
                {
                  model: Job,
                  as: 'job',
                  attributes: ['id', 'title']
                },
                {
                  model: WorkflowStage,
                  as: 'currentStage',
                  attributes: ['id', 'name', 'color']
                }
              ]
            }
          ]
        });

        console.log('📊 Sample applicants with associations:');
        sampleApplicants.forEach((applicant, index) => {
          const data = applicant.get({ plain: true });
          console.log(`  ${index + 1}. ${data.name} - Applications: ${data.applications ? data.applications.length : 0}`);
          if (data.applications && data.applications.length > 0) {
            data.applications.forEach((app, appIndex) => {
              console.log(`     App ${appIndex + 1}: ${app.job?.title || 'Unknown Job'} - Stage: ${app.currentStage?.name || 'No Stage'}`);
            });
          }
        });
      }
    } else {
      console.log('❌ No applicants found in database!');
      console.log('💡 This could be why only 1 applicant is showing in the UI.');
      
      // Check if there are any tables at all
      console.log('📊 Checking if tables exist...');
      const [tables] = await sequelize.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name LIKE '%pplicant%'
        ORDER BY table_name
      `);
      console.log('📊 Applicant-related tables:', tables.map(t => t.table_name));
    }

    await sequelize.close();
    console.log('✅ Database debug completed');

  } catch (error) {
    console.error('❌ Error during debug:', error.message);
    if (error.sql) {
      console.error('📊 SQL Error:', error.sql);
    }
    console.error('📊 Full error:', error);
  }
}

// Run the debug
debugApplicantsDatabase();
