-- Drop table if exists to recreate it properly
DROP TABLE IF EXISTS leads;

-- Create leads table
CREATE TABLE leads (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    "contactPerson" VARCHAR(255),
    address TEXT,
    phone VARCHAR(50),
    website VARCHAR(255),
    "endClient" VARCHAR(255),
    industry VARCHAR(50),
    "clientType" VARCHAR(50),
    "leadStatus" VARCHAR(50) NOT NULL DEFAULT 'New Lead',
    description TEXT,
    "defaultCurrencyId" INTEGER,
    "assignedToId" INTEGER,
    "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_leads_name ON leads(name);
CREATE INDEX idx_leads_email ON leads(email);
CREATE INDEX idx_leads_lead_status ON leads("leadStatus");
CREATE INDEX idx_leads_industry ON leads(industry);
CREATE INDEX idx_leads_assigned_to ON leads("assignedToId");

-- Insert sample data
INSERT INTO leads (name, email, "contactPerson", industry, "clientType", "leadStatus", description) VALUES
('TechCorp Solutions', 'contact@techcorp.com', 'John Smith', 'Technology', 'End Client', 'New Lead', 'Leading technology solutions provider'),
('FinanceFirst Inc', 'info@financefirst.com', 'Sarah Johnson', 'Finance', 'MSP', 'Working', 'Financial services and consulting'),
('HealthCare Partners', 'hello@healthcare.com', 'Dr. Mike Wilson', 'Healthcare', 'SI', 'Negotiating', 'Healthcare technology integration');
