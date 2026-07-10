-- ============================================================
-- AutoTrace - Add expired_at column to reservations
-- Execute this script AFTER 005_add_pdf_fields_to_reservations.sql
-- Adds a column to store when the system auto-expired a reservation
-- Does not modify existing columns
-- ============================================================

ALTER TABLE reservations
  ADD COLUMN expired_at DATETIME DEFAULT NULL AFTER pdf_rejection_reason;
