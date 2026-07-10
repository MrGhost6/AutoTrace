-- ============================================================
-- AutoTrace - Add PDF fields to reservations table
-- Execute this script AFTER 004_create_reservations.sql
-- Adds columns to support the Affectation PDF workflow
-- Does not modify existing columns
-- ============================================================

ALTER TABLE reservations
  ADD COLUMN pdf_file_name VARCHAR(255) DEFAULT NULL AFTER approved_at,
  ADD COLUMN pdf_storage_path VARCHAR(500) DEFAULT NULL AFTER pdf_file_name,
  ADD COLUMN pdf_uploaded_at DATETIME DEFAULT NULL AFTER pdf_storage_path,
  ADD COLUMN pdf_uploaded_by INT DEFAULT NULL AFTER pdf_uploaded_at,
  ADD COLUMN pdf_validation_status ENUM('NONE','PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'NONE' AFTER pdf_uploaded_by,
  ADD COLUMN pdf_validated_at DATETIME DEFAULT NULL AFTER pdf_validation_status,
  ADD COLUMN pdf_validated_by INT DEFAULT NULL AFTER pdf_validated_at,
  ADD COLUMN pdf_rejection_reason TEXT DEFAULT NULL AFTER pdf_validated_by,
  ADD INDEX idx_reservations_pdf_uploaded_by (pdf_uploaded_by),
  ADD INDEX idx_reservations_pdf_validated_by (pdf_validated_by),
  ADD INDEX idx_reservations_pdf_validation_status (pdf_validation_status);

ALTER TABLE reservations
  ADD FOREIGN KEY (pdf_uploaded_by) REFERENCES employees(id) ON DELETE SET NULL,
  ADD FOREIGN KEY (pdf_validated_by) REFERENCES employees(id) ON DELETE SET NULL;
