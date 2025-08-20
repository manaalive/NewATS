-- Migration: Add parent_client_id column to clients table
-- This allows end clients to be associated with MSP/SI clients

-- Add the parent_client_id column
ALTER TABLE clients 
ADD COLUMN parent_client_id INTEGER;

-- Add foreign key constraint
ALTER TABLE clients 
ADD CONSTRAINT fk_clients_parent_client_id 
FOREIGN KEY (parent_client_id) REFERENCES clients(id) ON DELETE SET NULL;

-- Add index for better query performance
CREATE INDEX idx_clients_parent_client_id ON clients(parent_client_id);

-- Add comment to document the column purpose
COMMENT ON COLUMN clients.parent_client_id IS 'References the parent client (MSP/SI) for end clients';
