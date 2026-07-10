-- ============================================================
-- AutoTrace - Notifications table
-- Execute this script AFTER 006_add_expired_at_to_reservations.sql
-- Supports the Enterprise Notification Center (Phase 4 Task 6)
-- Does not modify existing tables
-- ============================================================

DROP TABLE IF EXISTS notifications;

CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  reservation_id INT DEFAULT NULL,
  employee_id INT NOT NULL,
  department_id INT NOT NULL,
  type VARCHAR(50) NOT NULL,
  category VARCHAR(50) NOT NULL DEFAULT 'general',
  priority VARCHAR(20) NOT NULL DEFAULT 'medium',
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  sender JSON DEFAULT NULL,
  receiver JSON DEFAULT NULL,
  is_read TINYINT(1) DEFAULT 0,
  read_at DATETIME DEFAULT NULL,
  action_url VARCHAR(500) DEFAULT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_notifications_employee (employee_id),
  INDEX idx_notifications_employee_read (employee_id, is_read),
  INDEX idx_notifications_reservation (reservation_id),
  INDEX idx_notifications_category (category),
  FOREIGN KEY (reservation_id) REFERENCES reservations(id) ON DELETE CASCADE,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
