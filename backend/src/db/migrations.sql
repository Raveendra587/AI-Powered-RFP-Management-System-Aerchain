CREATE TABLE vendors (
    vendor_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    contact_email VARCHAR(255) UNIQUE NOT NULL,
    contact_name VARCHAR(255)
);

CREATE TYPE rfp_status AS ENUM ('DRAFT', 'SENT', 'CLOSED', 'AWARDED');
CREATE TABLE rfps (
    rfp_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    structured_requirements JSONB NOT NULL,
    budget_total NUMERIC,
    delivery_days INT,
    payment_terms VARCHAR(50),
    warranty_min INT,
    status rfp_status DEFAULT 'DRAFT',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE proposals (
    proposal_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rfp_id UUID REFERENCES rfps(rfp_id) ON DELETE CASCADE,
    vendor_id UUID REFERENCES vendors(vendor_id) ON DELETE RESTRICT,
    received_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    raw_response_text TEXT,
    structured_response JSONB,
    total_price_quote NUMERIC,
    proposed_delivery_days INT,
    compliance_score INT,
    ai_summary TEXT,
    UNIQUE(rfp_id, vendor_id)
);

CREATE TABLE rfp_vendors (
    rfp_id UUID REFERENCES rfps(rfp_id) ON DELETE CASCADE,
    vendor_id UUID REFERENCES vendors(vendor_id) ON DELETE CASCADE,
    PRIMARY KEY (rfp_id, vendor_id)
);