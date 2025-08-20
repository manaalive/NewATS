-- PostgreSQL Migration Script: Initial Schema Creation
-- Migration: 001_create_initial_schema
-- Description: Creates all tables for the ATS system PostgreSQL migration

-- Enable UUID extension for future use (PostgreSQL specific)
-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- CORE TABLES
-- =============================================

-- 1. Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'hr',
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP,
    login_attempts INTEGER DEFAULT 0,
    lock_until TIMESTAMP,
    supervisor_id INTEGER,
    reset_password_token VARCHAR(255),
    reset_password_expire TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Roles table
CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. User permissions table
CREATE TABLE user_permissions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    permission VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Clients table
CREATE TABLE clients (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(20),
    address TEXT,
    contact_person VARCHAR(255),
    industry VARCHAR(100),
    company_size VARCHAR(50),
    website VARCHAR(255),
    notes TEXT,
    is_end_client BOOLEAN DEFAULT false,
    parent_client_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. User-clients junction table
CREATE TABLE user_clients (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    client_id INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, client_id)
);

-- =============================================
-- LOOKUP TABLES
-- =============================================

-- 6. Job statuses
CREATE TABLE job_statuses (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    color VARCHAR(7),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. Job types
CREATE TABLE job_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. Job locations
CREATE TABLE job_locations (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(100),
    is_remote BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 9. Currencies
CREATE TABLE currencies (
    id SERIAL PRIMARY KEY,
    code VARCHAR(3) UNIQUE NOT NULL,
    name VARCHAR(50) NOT NULL,
    symbol VARCHAR(5),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 10. Pay rate types
CREATE TABLE pay_rate_types (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 11. Priorities
CREATE TABLE priorities (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    level INTEGER NOT NULL,
    color VARCHAR(7),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 12. Work statuses
CREATE TABLE work_statuses (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- CORE BUSINESS TABLES
-- =============================================

-- 13. Jobs table
CREATE TABLE jobs (
    id SERIAL PRIMARY KEY,
    job_id VARCHAR(20) UNIQUE,
    title VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    type_of_employment VARCHAR(50),
    experience_level VARCHAR(50),
    visibility VARCHAR(10) DEFAULT 'Public' CHECK (visibility IN ('Public', 'Private')),
    job_type_id INTEGER NOT NULL,
    status_id INTEGER NOT NULL,
    deadline DATE NOT NULL,
    salary_min DECIMAL(12,2),
    salary_max DECIMAL(12,2),
    currency_id INTEGER NOT NULL,
    pay_rate_type_id INTEGER NOT NULL,
    hourly_rate DECIMAL(10,2),
    location_id INTEGER NOT NULL,
    hiring_manager_id INTEGER NOT NULL,
    client_id INTEGER NOT NULL,
    end_client_id INTEGER,
    priority_id INTEGER,
    work_status_id INTEGER,
    category VARCHAR(20) CHECK (category IN ('IT', 'Health Care', 'Miscellaneous')),
    remote_work BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 14. Job skills junction table
CREATE TABLE job_skills (
    id SERIAL PRIMARY KEY,
    job_id INTEGER NOT NULL,
    skill VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 15. Applicants table
CREATE TABLE applicants (
    id SERIAL PRIMARY KEY,
    unique_id VARCHAR(20) UNIQUE,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    resume VARCHAR(500),
    status VARCHAR(20) DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'interview', 'hired', 'rejected')),
    date_of_birth DATE,
    ssn VARCHAR(20),
    drivers_license VARCHAR(50),
    location_id INTEGER,
    work_authorization_status VARCHAR(30) CHECK (work_authorization_status IN ('authorized', 'visa_required', 'citizen', 'permanent_resident')),
    candidate_employer_details TEXT,
    notes_comments TEXT,
    country VARCHAR(100),
    state VARCHAR(100),
    zip_code VARCHAR(20),
    source VARCHAR(100),
    experience_in_years INTEGER CHECK (experience_in_years >= 1 AND experience_in_years <= 50),
    ownership_id INTEGER,
    job_title VARCHAR(200),
    currency_id INTEGER,
    pay_rate_type_id INTEGER,
    expected_pay DECIMAL(12,2) CHECK (expected_pay >= 0),
    applied_by_id INTEGER,
    salary_expectation_amount DECIMAL(12,2),
    salary_expectation_currency_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 16. Applicant social media
CREATE TABLE applicant_social_media (
    id SERIAL PRIMARY KEY,
    applicant_id INTEGER NOT NULL,
    platform VARCHAR(50) NOT NULL,
    url VARCHAR(500) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 17. Applicant notes
CREATE TABLE applicant_notes (
    id SERIAL PRIMARY KEY,
    applicant_id INTEGER NOT NULL,
    text TEXT NOT NULL,
    added_by_id INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 18. Applicant-jobs junction table
CREATE TABLE applicant_jobs (
    id SERIAL PRIMARY KEY,
    applicant_id INTEGER NOT NULL,
    job_id INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(applicant_id, job_id)
);

-- =============================================
-- WORKFLOW SYSTEM
-- =============================================

-- 19. Workflow stages
CREATE TABLE workflow_stages (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    stage_order INTEGER NOT NULL,
    is_initial BOOLEAN DEFAULT false,
    is_final BOOLEAN DEFAULT false,
    color VARCHAR(7),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 20. Applicant applications
CREATE TABLE applicant_applications (
    id SERIAL PRIMARY KEY,
    applicant_id INTEGER NOT NULL,
    job_id INTEGER NOT NULL,
    current_stage_id INTEGER NOT NULL,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'withdrawn', 'rejected', 'hired')),
    applied_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_stage_change TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(applicant_id, job_id)
);

-- 21. Application stage history
CREATE TABLE application_stage_history (
    id SERIAL PRIMARY KEY,
    application_id INTEGER NOT NULL,
    from_stage_id INTEGER,
    to_stage_id INTEGER NOT NULL,
    changed_by_id INTEGER NOT NULL,
    change_reason TEXT,
    notes TEXT,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- SUPPORTING TABLES
-- =============================================

-- 22. Leads
CREATE TABLE leads (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(20),
    company VARCHAR(255),
    position VARCHAR(255),
    source VARCHAR(100),
    status VARCHAR(50) DEFAULT 'new',
    notes TEXT,
    assigned_to_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 23. Sequence counters
CREATE TABLE sequence_counters (
    id SERIAL PRIMARY KEY,
    entity_type VARCHAR(50) UNIQUE NOT NULL,
    current_value INTEGER DEFAULT 0,
    prefix VARCHAR(10),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 24. Assessments
CREATE TABLE assessments (
    id SERIAL PRIMARY KEY,
    applicant_id INTEGER NOT NULL,
    job_id INTEGER NOT NULL,
    assessment_type VARCHAR(50) NOT NULL,
    score DECIMAL(5,2),
    max_score DECIMAL(5,2),
    notes TEXT,
    conducted_by_id INTEGER,
    conducted_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 25. Interviews
CREATE TABLE interviews (
    id SERIAL PRIMARY KEY,
    applicant_id INTEGER NOT NULL,
    job_id INTEGER NOT NULL,
    interview_type VARCHAR(50) NOT NULL,
    scheduled_at TIMESTAMP NOT NULL,
    duration_minutes INTEGER,
    interviewer_id INTEGER,
    status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled', 'rescheduled')),
    feedback TEXT,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- ADD FOREIGN KEY CONSTRAINTS
-- =============================================

-- Users table constraints (self-referencing)
ALTER TABLE users ADD CONSTRAINT fk_users_supervisor FOREIGN KEY (supervisor_id) REFERENCES users(id);

-- Clients constraints (self-referencing)
ALTER TABLE clients ADD CONSTRAINT fk_clients_parent FOREIGN KEY (parent_client_id) REFERENCES clients(id);

-- User permissions constraints
ALTER TABLE user_permissions ADD CONSTRAINT fk_user_permissions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- User-clients constraints
ALTER TABLE user_clients ADD CONSTRAINT fk_user_clients_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE user_clients ADD CONSTRAINT fk_user_clients_client FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE;

-- Jobs constraints
ALTER TABLE jobs ADD CONSTRAINT fk_jobs_job_type FOREIGN KEY (job_type_id) REFERENCES job_types(id);
ALTER TABLE jobs ADD CONSTRAINT fk_jobs_status FOREIGN KEY (status_id) REFERENCES job_statuses(id);
ALTER TABLE jobs ADD CONSTRAINT fk_jobs_currency FOREIGN KEY (currency_id) REFERENCES currencies(id);
ALTER TABLE jobs ADD CONSTRAINT fk_jobs_pay_rate_type FOREIGN KEY (pay_rate_type_id) REFERENCES pay_rate_types(id);
ALTER TABLE jobs ADD CONSTRAINT fk_jobs_location FOREIGN KEY (location_id) REFERENCES job_locations(id);
ALTER TABLE jobs ADD CONSTRAINT fk_jobs_hiring_manager FOREIGN KEY (hiring_manager_id) REFERENCES users(id);
ALTER TABLE jobs ADD CONSTRAINT fk_jobs_client FOREIGN KEY (client_id) REFERENCES clients(id);
ALTER TABLE jobs ADD CONSTRAINT fk_jobs_end_client FOREIGN KEY (end_client_id) REFERENCES clients(id);
ALTER TABLE jobs ADD CONSTRAINT fk_jobs_priority FOREIGN KEY (priority_id) REFERENCES priorities(id);
ALTER TABLE jobs ADD CONSTRAINT fk_jobs_work_status FOREIGN KEY (work_status_id) REFERENCES work_statuses(id);

-- Job skills constraints
ALTER TABLE job_skills ADD CONSTRAINT fk_job_skills_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE;

-- Applicants constraints
ALTER TABLE applicants ADD CONSTRAINT fk_applicants_location FOREIGN KEY (location_id) REFERENCES job_locations(id);
ALTER TABLE applicants ADD CONSTRAINT fk_applicants_ownership FOREIGN KEY (ownership_id) REFERENCES users(id);
ALTER TABLE applicants ADD CONSTRAINT fk_applicants_currency FOREIGN KEY (currency_id) REFERENCES currencies(id);
ALTER TABLE applicants ADD CONSTRAINT fk_applicants_pay_rate_type FOREIGN KEY (pay_rate_type_id) REFERENCES pay_rate_types(id);
ALTER TABLE applicants ADD CONSTRAINT fk_applicants_applied_by FOREIGN KEY (applied_by_id) REFERENCES users(id);
ALTER TABLE applicants ADD CONSTRAINT fk_applicants_salary_currency FOREIGN KEY (salary_expectation_currency_id) REFERENCES currencies(id);

-- Applicant social media constraints
ALTER TABLE applicant_social_media ADD CONSTRAINT fk_applicant_social_media_applicant FOREIGN KEY (applicant_id) REFERENCES applicants(id) ON DELETE CASCADE;

-- Applicant notes constraints
ALTER TABLE applicant_notes ADD CONSTRAINT fk_applicant_notes_applicant FOREIGN KEY (applicant_id) REFERENCES applicants(id) ON DELETE CASCADE;
ALTER TABLE applicant_notes ADD CONSTRAINT fk_applicant_notes_added_by FOREIGN KEY (added_by_id) REFERENCES users(id);

-- Applicant-jobs constraints
ALTER TABLE applicant_jobs ADD CONSTRAINT fk_applicant_jobs_applicant FOREIGN KEY (applicant_id) REFERENCES applicants(id) ON DELETE CASCADE;
ALTER TABLE applicant_jobs ADD CONSTRAINT fk_applicant_jobs_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE;

-- Applicant applications constraints
ALTER TABLE applicant_applications ADD CONSTRAINT fk_applicant_applications_applicant FOREIGN KEY (applicant_id) REFERENCES applicants(id) ON DELETE CASCADE;
ALTER TABLE applicant_applications ADD CONSTRAINT fk_applicant_applications_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE;
ALTER TABLE applicant_applications ADD CONSTRAINT fk_applicant_applications_stage FOREIGN KEY (current_stage_id) REFERENCES workflow_stages(id);

-- Application stage history constraints
ALTER TABLE application_stage_history ADD CONSTRAINT fk_application_stage_history_application FOREIGN KEY (application_id) REFERENCES applicant_applications(id) ON DELETE CASCADE;
ALTER TABLE application_stage_history ADD CONSTRAINT fk_application_stage_history_from_stage FOREIGN KEY (from_stage_id) REFERENCES workflow_stages(id);
ALTER TABLE application_stage_history ADD CONSTRAINT fk_application_stage_history_to_stage FOREIGN KEY (to_stage_id) REFERENCES workflow_stages(id);
ALTER TABLE application_stage_history ADD CONSTRAINT fk_application_stage_history_changed_by FOREIGN KEY (changed_by_id) REFERENCES users(id);

-- Leads constraints
ALTER TABLE leads ADD CONSTRAINT fk_leads_assigned_to FOREIGN KEY (assigned_to_id) REFERENCES users(id);

-- Assessments constraints
ALTER TABLE assessments ADD CONSTRAINT fk_assessments_applicant FOREIGN KEY (applicant_id) REFERENCES applicants(id) ON DELETE CASCADE;
ALTER TABLE assessments ADD CONSTRAINT fk_assessments_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE;
ALTER TABLE assessments ADD CONSTRAINT fk_assessments_conducted_by FOREIGN KEY (conducted_by_id) REFERENCES users(id);

-- Interviews constraints
ALTER TABLE interviews ADD CONSTRAINT fk_interviews_applicant FOREIGN KEY (applicant_id) REFERENCES applicants(id) ON DELETE CASCADE;
ALTER TABLE interviews ADD CONSTRAINT fk_interviews_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE;
ALTER TABLE interviews ADD CONSTRAINT fk_interviews_interviewer FOREIGN KEY (interviewer_id) REFERENCES users(id);

-- =============================================
-- CREATE INDEXES
-- =============================================

-- Users indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_created_at ON users(created_at);

-- User permissions indexes
CREATE INDEX idx_user_permissions_user_id ON user_permissions(user_id);

-- Clients indexes
CREATE INDEX idx_clients_name ON clients(name);
CREATE INDEX idx_clients_is_end_client ON clients(is_end_client);

-- Jobs indexes
CREATE INDEX idx_jobs_job_id ON jobs(job_id);
CREATE INDEX idx_jobs_title ON jobs(title);
CREATE INDEX idx_jobs_status_id ON jobs(status_id);
CREATE INDEX idx_jobs_client_id ON jobs(client_id);
CREATE INDEX idx_jobs_hiring_manager_id ON jobs(hiring_manager_id);

-- Job skills indexes
CREATE INDEX idx_job_skills_job_id ON job_skills(job_id);
CREATE INDEX idx_job_skills_skill ON job_skills(skill);

-- Applicants indexes
CREATE INDEX idx_applicants_unique_id ON applicants(unique_id);
CREATE INDEX idx_applicants_email ON applicants(email);
CREATE INDEX idx_applicants_status ON applicants(status);
CREATE INDEX idx_applicants_name ON applicants(name);

-- Applicant social media indexes
CREATE INDEX idx_applicant_social_media_applicant_id ON applicant_social_media(applicant_id);

-- Applicant notes indexes
CREATE INDEX idx_applicant_notes_applicant_id ON applicant_notes(applicant_id);

-- Workflow stages indexes
CREATE INDEX idx_workflow_stages_stage_order ON workflow_stages(stage_order);

-- Applicant applications indexes
CREATE INDEX idx_applicant_applications_applicant_id ON applicant_applications(applicant_id);
CREATE INDEX idx_applicant_applications_job_id ON applicant_applications(job_id);
CREATE INDEX idx_applicant_applications_current_stage_id ON applicant_applications(current_stage_id);

-- Application stage history indexes
CREATE INDEX idx_application_stage_history_application_id ON application_stage_history(application_id);

-- Leads indexes
CREATE INDEX idx_leads_email ON leads(email);
CREATE INDEX idx_leads_status ON leads(status);

-- =============================================
-- MIGRATION COMPLETE
-- =============================================

-- Insert migration record
INSERT INTO sequence_counters (entity_type, current_value, prefix) VALUES 
('migration', 1, 'MIG');

COMMENT ON TABLE users IS 'User accounts and authentication';
COMMENT ON TABLE roles IS 'User roles and permissions';
COMMENT ON TABLE jobs IS 'Job postings and requirements';
COMMENT ON TABLE applicants IS 'Job applicants and candidates';
COMMENT ON TABLE applicant_applications IS 'Applications linking applicants to jobs with workflow stages';
