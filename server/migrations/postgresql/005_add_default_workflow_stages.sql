-- PostgreSQL Migration Script: Add Default Workflow Stages
-- Migration: 005_add_default_workflow_stages
-- Description: Creates default workflow stages for the ATS system

-- Insert default workflow stages
INSERT INTO workflow_stages (name, description, stage_order, is_initial, is_final, color, is_active, created_at, updated_at) VALUES
('Applied', 'Candidate status after being tagged for the application process', 1, true, false, '#2563eb', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Initial Review', 'Preliminary assessment of the application by the recruitment team', 2, false, false, '#f59e0b', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Account Manager Review', 'Evaluation conducted by the account manager responsible for the client or role', 3, false, false, '#8b5cf6', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Submitted to Client', 'Application has been forwarded to the client for consideration', 4, false, false, '#06b6d4', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('First Level Interview (L1)', 'Initial interview stage conducted by the client''s HR', 5, false, false, '#f97316', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('End Client Interview (L2)', 'Second-level interview conducted directly by the client or hiring manager', 6, false, false, '#eab308', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Final Interview (L3)', 'Final interview stage, often involving senior leadership or decision-makers', 7, false, false, '#a855f7', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Hired', 'Candidate has been successfully selected and offered the job', 8, false, true, '#16a34a', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Rejected', 'Candidate has been declined at any stage of the process', 9, false, true, '#dc2626', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('Withdrawn', 'Candidate has voluntarily withdrawn from the application process', 10, false, true, '#6b7280', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Set the first stage as default
UPDATE workflow_stages SET is_default = true WHERE name = 'Applied';

-- Insert migration record
INSERT INTO sequence_counters (entity_type, current_value, prefix) VALUES ('workflow_migration', 5, 'WFM');

-- Add comment
COMMENT ON TABLE workflow_stages IS 'Workflow stages for tracking applicant progress through the hiring process';
