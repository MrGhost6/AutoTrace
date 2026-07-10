-- ============================================================
-- AutoTrace - Add motif and desired_delivery_date to reservations
-- Execute this script AFTER 006_add_expired_at_to_reservations.sql
-- Adds columns for reservation creation form (Phase 4 Task 2)
-- Does not modify existing columns
-- ============================================================

ALTER TABLE reservations
  ADD COLUMN motif TEXT NOT NULL AFTER remarks,
  ADD COLUMN desired_delivery_date DATETIME DEFAULT NULL AFTER motif;
