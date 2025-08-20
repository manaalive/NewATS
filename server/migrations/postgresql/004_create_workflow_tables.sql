-- PostgreSQL Migration Script: Create Workflow Tables
-- Migration: 004_create_workflow_tables
-- Description: Creates workflow-related tables that may be missing from the initial schema

-- Create workflow_stages table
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

-- Create indexes for workflow_stages
CREATE INDEX IF NOT EXISTS idx_workflow_stages_stage_order ON workflow_stages(stage_order);
CREATE INDEX IF NOT EXISTS idx_workflow_stages_is_active_order ON workflow_stages(is_active, stage_order);
CREATE INDEX IF NOT EXISTS idx_workflow_stages_is_default ON workflow_stages(is_default);

-- Create application_stage_history table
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

-- Create indexes for application_stage_history
CREATE INDEX IF NOT EXISTS idx_application_stage_history_application_id ON application_stage_history(application_id);
CREATE INDEX IF NOT EXISTS idx_application_stage_history_from_stage_id ON application_stage_history(from_stage_id);
CREATE INDEX IF NOT EXISTS idx_application_stage_history_to_stage_id ON application_stage_history(to_stage_id);
CREATE INDEX IF NOT EXISTS idx_application_stage_history_changed_by_id ON application_stage_history(changed_by_id);
CREATE INDEX IF NOT EXISTS idx_application_stage_history_changed_at ON application_stage_history(changed_at);

-- Create workflow_stage_transitions table
CREATE TABLE IF NOT EXISTS workflow_stage_transitions (
    id SERIAL PRIMARY KEY,
    from_stage_id INTEGER NOT NULL,
    to_stage_id INTEGER NOT NULL,
    is_allowed BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add comments
COMMENT ON TABLE workflow_stages IS 'Workflow stages for tracking applicant progress through the hiring process';
COMMENT ON TABLE application_stage_history IS 'History of workflow stage changes for applicant applications';
COMMENT ON TABLE workflow_stage_transitions IS 'Allowed transitions between workflow stages';
