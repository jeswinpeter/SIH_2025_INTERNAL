-- SQLite Migration for Institution Verification
-- This file contains the database schema updates for institution verification

-- Note: This is a reference file for the schema changes
-- Prisma manages the actual database migrations automatically

-- Institution verification documents table structure:
-- CREATE TABLE institution_verification_documents (
-- id TEXT PRIMARY KEY,
-- institution_id TEXT NOT NULL,
-- document_type TEXT NOT NULL,
-- document_name TEXT NOT NULL,
-- document_url TEXT NOT NULL,
-- file_size INTEGER,
-- mime_type TEXT,
-- verification_status TEXT DEFAULT 'pending',
-- verified_by TEXT,
-- verified_at TEXT,
-- rejection_reason TEXT,
-- uploaded_at TEXT DEFAULT CURRENT_TIMESTAMP,
-- created_at TEXT DEFAULT CURRENT_TIMESTAMP,
-- updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
-- FOREIGN KEY (institution_id) REFERENCES institutions(id) ON DELETE CASCADE,
-- FOREIGN KEY (verified_by) REFERENCES users(id)
-- );

-- Additional institution fields:
-- ALTER TABLE institutions ADD COLUMN verification_status TEXT DEFAULT 'unverified';
-- ALTER TABLE institutions ADD COLUMN verification_level TEXT DEFAULT 'basic';
-- ALTER TABLE institutions ADD COLUMN accreditation_body TEXT;
-- ALTER TABLE institutions ADD COLUMN accreditation_number TEXT;
-- ALTER TABLE institutions ADD COLUMN registration_number TEXT;
-- ALTER TABLE institutions ADD COLUMN tax_id TEXT;
-- ALTER TABLE institutions ADD COLUMN verification_notes TEXT;
-- ALTER TABLE institutions ADD COLUMN submitted_for_verification_at TEXT;
-- ALTER TABLE institutions ADD COLUMN rejection_count INTEGER DEFAULT 0;
-- ALTER TABLE institutions ADD COLUMN last_rejection_at TEXT;
-- ALTER TABLE institutions ADD COLUMN verification_expires_at TEXT;

-- Performance indexes:
-- CREATE INDEX IF NOT EXISTS idx_institution_verification_status ON institutions(verification_status);
-- CREATE INDEX IF NOT EXISTS idx_institution_verification_documents_institution_id ON institution_verification_documents(institution_id);
-- CREATE INDEX IF NOT EXISTS idx_institution_verification_documents_status ON institution_verification_documents(verification_status);

-- Schema has been successfully applied via Prisma
-- Database is ready for institution verification features
