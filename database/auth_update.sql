-- ============================================================
-- AutoTrace - Auth Update
-- Execute this script AFTER autotrace.sql (existing schema)
-- Creates 4 new tables for authentication (does not touch existing tables)
-- ============================================================

-- 1. DEPARTMENTS (department accounts with passwords)
CREATE TABLE IF NOT EXISTS departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('COMMERCIAL','CHEF_COMMERCIAL','LOGISTIQUE','ADMIN') NOT NULL,
  is_active TINYINT(1) DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. EMPLOYEES (employee codes tied to departments)
CREATE TABLE IF NOT EXISTS employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  department_id INT NOT NULL,
  code VARCHAR(10) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  is_active TINYINT(1) DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_dept_code (department_id, code),
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. LOGIN SESSIONS (track every login/logout)
CREATE TABLE IF NOT EXISTS login_sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  department_id INT NOT NULL,
  token VARCHAR(500) NOT NULL,
  ip_address VARCHAR(45) DEFAULT NULL,
  device_info VARCHAR(255) DEFAULT NULL,
  logged_in_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  logged_out_at DATETIME DEFAULT NULL,
  is_active TINYINT(1) DEFAULT 1,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. ACTIVITY LOGS (audit trail for auth actions)
CREATE TABLE IF NOT EXISTS activity_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  department_id INT NOT NULL,
  action VARCHAR(50) NOT NULL,
  details JSON DEFAULT NULL,
  ip_address VARCHAR(45) DEFAULT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- SCHEMA UPDATE: Add display_name column
-- ============================================================

ALTER TABLE departments
  ADD COLUMN display_name VARCHAR(100) DEFAULT NULL AFTER name;

UPDATE departments SET display_name = 'Admin' WHERE role = 'ADMIN';
UPDATE departments SET display_name = 'Logistique' WHERE role = 'LOGISTIQUE';
UPDATE departments SET display_name = 'Chef Commercial' WHERE role = 'CHEF_COMMERCIAL';
UPDATE departments SET display_name = 'Commercial' WHERE role = 'COMMERCIAL';

-- ============================================================
-- SEED DATA (default accounts for development)
-- ============================================================

-- Default department accounts
-- Password for all: admin123 (bcrypt hash generated via bcryptjs)
INSERT INTO departments (name, password_hash, role) VALUES
  ('Administration', '$2b$10$zWkpWYgdqmKytButssE4ruIca0e.0s0SkrWylyE6G7jFdoSqryTAa', 'ADMIN'),
  ('Logistique', '$2b$10$zWkpWYgdqmKytButssE4ruIca0e.0s0SkrWylyE6G7jFdoSqryTAa', 'LOGISTIQUE'),
  ('Chef Commercial', '$2b$10$zWkpWYgdqmKytButssE4ruIca0e.0s0SkrWylyE6G7jFdoSqryTAa', 'CHEF_COMMERCIAL'),
  ('Commercial', '$2b$10$zWkpWYgdqmKytButssE4ruIca0e.0s0SkrWylyE6G7jFdoSqryTAa', 'COMMERCIAL');

-- Default employees for each department
INSERT INTO employees (department_id, code, full_name) VALUES
  -- Admin department (id=1): D001
  (1, 'D001', 'Admin'),
  -- Logistique department (id=2): L001, L002
  (2, 'L001', 'Chef Logistique'),
  (2, 'L002', 'Agent Logistique'),
  -- Chef Commercial department (id=3): CC001
  (3, 'CC001', 'Chef Commercial'),
  -- Commercial department (id=4): C001, C002
  (4, 'C001', 'Commercial 1'),
  (4, 'C002', 'Commercial 2');
