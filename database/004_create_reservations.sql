-- ============================================================
-- AutoTrace - Reservation Tables
-- Execute this script AFTER auth_update.sql (existing schema)
-- Creates 2 new tables for the reservation module (does not touch existing tables)
-- ============================================================

-- 1. RESERVATIONS (reservation requests made by employees)
CREATE TABLE IF NOT EXISTS reservations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  vehicle_id INT NOT NULL,
  employee_id INT NOT NULL,
  status ENUM('PENDING','APPROVED','REJECTED','EXPIRED','COMPLETED') NOT NULL DEFAULT 'PENDING',
  approved_by INT DEFAULT NULL,
  remarks TEXT DEFAULT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  expires_at DATETIME DEFAULT NULL,
  approved_at DATETIME DEFAULT NULL,
  pdf_file_name VARCHAR(255) DEFAULT NULL,
  pdf_storage_path VARCHAR(500) DEFAULT NULL,
  pdf_uploaded_at DATETIME DEFAULT NULL,
  pdf_uploaded_by INT DEFAULT NULL,
  pdf_validation_status ENUM('NONE','PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'NONE',
  pdf_validated_at DATETIME DEFAULT NULL,
  pdf_validated_by INT DEFAULT NULL,
  pdf_rejection_reason TEXT DEFAULT NULL,
  expired_at DATETIME DEFAULT NULL,
  INDEX idx_reservations_vehicle (vehicle_id),
  INDEX idx_reservations_employee (employee_id),
  INDEX idx_reservations_status (status),
  INDEX idx_reservations_approved_by (approved_by),
  INDEX idx_reservations_pdf_uploaded_by (pdf_uploaded_by),
  INDEX idx_reservations_pdf_validated_by (pdf_validated_by),
  INDEX idx_reservations_pdf_validation_status (pdf_validation_status),
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  FOREIGN KEY (approved_by) REFERENCES employees(id) ON DELETE SET NULL,
  FOREIGN KEY (pdf_uploaded_by) REFERENCES employees(id) ON DELETE SET NULL,
  FOREIGN KEY (pdf_validated_by) REFERENCES employees(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. RESERVATION DOCUMENTS (attachments linked to reservations)
CREATE TABLE IF NOT EXISTS reservation_documents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  reservation_id INT NOT NULL,
  uploaded_by INT NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  stored_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  file_size INT NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_rd_reservation (reservation_id),
  INDEX idx_rd_uploaded_by (uploaded_by),
  FOREIGN KEY (reservation_id) REFERENCES reservations(id) ON DELETE CASCADE,
  FOREIGN KEY (uploaded_by) REFERENCES employees(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
