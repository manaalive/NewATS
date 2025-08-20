-- PostgreSQL Rollback Script: Initial Schema Rollback
-- Migration: 001_rollback_initial_schema
-- Description: Drops all tables created in the initial migration

-- =============================================
-- DROP TABLES IN REVERSE ORDER (to handle foreign keys)
-- =============================================

-- Drop supporting tables first
DROP TABLE IF EXISTS interviews CASCADE;
DROP TABLE IF EXISTS assessments CASCADE;
DROP TABLE IF EXISTS leads CASCADE;

-- Drop workflow system tables
DROP TABLE IF EXISTS application_stage_history CASCADE;
DROP TABLE IF EXISTS applicant_applications CASCADE;
DROP TABLE IF EXISTS workflow_stages CASCADE;

-- Drop applicant related tables
DROP TABLE IF EXISTS applicant_jobs CASCADE;
DROP TABLE IF EXISTS applicant_notes CASCADE;
DROP TABLE IF EXISTS applicant_social_media CASCADE;
DROP TABLE IF EXISTS applicants CASCADE;

-- Drop job related tables
DROP TABLE IF EXISTS job_skills CASCADE;
DROP TABLE IF EXISTS jobs CASCADE;

-- Drop lookup tables
DROP TABLE IF EXISTS work_statuses CASCADE;
DROP TABLE IF EXISTS priorities CASCADE;
DROP TABLE IF EXISTS pay_rate_types CASCADE;
DROP TABLE IF EXISTS currencies CASCADE;
DROP TABLE IF EXISTS job_locations CASCADE;
DROP TABLE IF EXISTS job_types CASCADE;
DROP TABLE IF EXISTS job_statuses CASCADE;

-- Drop user and client related tables
DROP TABLE IF EXISTS user_clients CASCADE;
DROP TABLE IF EXISTS user_permissions CASCADE;
DROP TABLE IF EXISTS clients CASCADE;
DROP TABLE IF EXISTS roles CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Drop sequence counters last
DROP TABLE IF EXISTS sequence_counters CASCADE;

-- =============================================
-- ROLLBACK COMPLETE
-- =============================================

-- Note: This script will completely remove all PostgreSQL tables
-- Make sure to backup data before running this rollback
