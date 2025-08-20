-- PostgreSQL Migration Script: Add permissions column to roles table
-- Migration: 002_add_permissions_to_roles
-- Description: Adds permissions column to roles table for role-based access control

-- Add permissions column to roles table
ALTER TABLE roles ADD COLUMN permissions TEXT;

-- Update existing roles with default permissions
UPDATE roles SET permissions = '[]' WHERE permissions IS NULL;
