-- ============================================================
-- AutoTrace - Add document type and comment to reservation_documents
-- Adds optional fields to support the justificatifs feature
-- ============================================================

ALTER TABLE reservation_documents
  ADD COLUMN document_type VARCHAR(100) DEFAULT NULL AFTER file_size,
  ADD COLUMN commentaire TEXT DEFAULT NULL AFTER document_type;
