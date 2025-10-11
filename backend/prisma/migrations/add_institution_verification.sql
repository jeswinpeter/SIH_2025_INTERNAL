-- Migration to add institution verification documents table

-- Add verification documents table
CREATE TABLE IF NOT EXISTS institution_verification_documents (
  id VARCHAR(36) PRIMARY KEY DEFAULT (uuid()),
  institution_id VARCHAR(36) NOT NULL,
  document_type VARCHAR(50) NOT NULL, -- 'accreditation', 'license', 'registration', 'tax_exempt', 'other'
  document_name VARCHAR(255) NOT NULL,
  document_url VARCHAR(1000) NOT NULL,
  file_size INTEGER,
  mime_type VARCHAR(100),
  verification_status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
  verified_by VARCHAR(36),
  verified_at TIMESTAMP,
  rejection_reason TEXT,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (institution_id) REFERENCES institutions(id) ON DELETE CASCADE,
  FOREIGN KEY (verified_by) REFERENCES users(id)
);

-- Add new fields to institutions table
ALTER TABLE institutions 
ADD COLUMN verification_status VARCHAR(20) DEFAULT 'unverified', -- 'unverified', 'pending', 'documents_submitted', 'under_review', 'approved', 'rejected'
ADD COLUMN verification_level VARCHAR(20) DEFAULT 'basic', -- 'basic', 'enhanced', 'premium'
ADD COLUMN accreditation_body VARCHAR(255),
ADD COLUMN accreditation_number VARCHAR(100),
ADD COLUMN registration_number VARCHAR(100),
ADD COLUMN tax_id VARCHAR(100),
ADD COLUMN verification_notes TEXT,
ADD COLUMN submitted_for_verification_at TIMESTAMP,
ADD COLUMN rejection_count INTEGER DEFAULT 0,
ADD COLUMN last_rejection_at TIMESTAMP,
ADD COLUMN verification_expires_at TIMESTAMP;

-- Create indexes for performance
CREATE INDEX idx_institution_verification_status ON institutions(verification_status);
CREATE INDEX idx_institution_verification_documents_institution_id ON institution_verification_documents(institution_id);
CREATE INDEX idx_institution_verification_documents_status ON institution_verification_documents(verification_status);