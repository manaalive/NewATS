-- Migration: Create client_end_client_associations table for many-to-many relationships
-- This allows end clients to be associated with multiple MSP/SI clients

-- Create the junction table
CREATE TABLE client_end_client_associations (
    id SERIAL PRIMARY KEY,
    parent_client_id INTEGER NOT NULL,
    end_client_id INTEGER NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_associations_parent_client 
        FOREIGN KEY (parent_client_id) REFERENCES clients(id) ON DELETE CASCADE,
    CONSTRAINT fk_associations_end_client 
        FOREIGN KEY (end_client_id) REFERENCES clients(id) ON DELETE CASCADE,
    
    -- Unique constraint to prevent duplicate associations
    CONSTRAINT uk_parent_end_client UNIQUE (parent_client_id, end_client_id)
);

-- Add indexes for better query performance
CREATE INDEX idx_associations_parent_client_id ON client_end_client_associations(parent_client_id);
CREATE INDEX idx_associations_end_client_id ON client_end_client_associations(end_client_id);
CREATE INDEX idx_associations_active ON client_end_client_associations(is_active);

-- Add comments
COMMENT ON TABLE client_end_client_associations IS 'Junction table for many-to-many relationships between MSP/SI clients and End Clients';
COMMENT ON COLUMN client_end_client_associations.parent_client_id IS 'References the parent client (MSP/SI)';
COMMENT ON COLUMN client_end_client_associations.end_client_id IS 'References the end client';
