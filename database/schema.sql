CREATE DATABASE IF NOT EXISTS bluehr CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bluehr;

CREATE TABLE users (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 email VARCHAR(190) NOT NULL UNIQUE,
 password_hash VARCHAR(255) NOT NULL,
 role ENUM('admin','hr','manager','employee') NOT NULL DEFAULT 'employee',
 approval_status ENUM('pending','approved','rejected')
   NOT NULL DEFAULT 'approved',
 is_active BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE employees (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NULL UNIQUE,
 employee_code VARCHAR(40) NOT NULL UNIQUE,
 first_name VARCHAR(100) NOT NULL,
 last_name VARCHAR(100) NOT NULL,
 email VARCHAR(190) NOT NULL UNIQUE,
 phone VARCHAR(40), department VARCHAR(100), job_title VARCHAR(120),
 employment_type ENUM('full_time','part_time','contract','intern') DEFAULT 'full_time',
 hire_date DATE, status ENUM('active','on_leave','terminated') DEFAULT 'active',
 salary_currency CHAR(3) DEFAULT 'LKR',
 basic_salary DECIMAL(12,2) NOT NULL DEFAULT 0,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
 INDEX idx_employee_department(department), INDEX idx_employee_status(status)
);


CREATE TABLE sessions (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 user_id BIGINT UNSIGNED NOT NULL,
 token_hash CHAR(64) NOT NULL UNIQUE,
 expires_at DATETIME NOT NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE attendance (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 employee_id BIGINT UNSIGNED NOT NULL,
 event_type ENUM('check_in','check_out') NOT NULL,
 event_time DATETIME NOT NULL,
 source ENUM('web','fingerprint','admin') NOT NULL DEFAULT 'web',
 device_id VARCHAR(120), verification_ref VARCHAR(190),
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
 INDEX idx_attendance_employee_time(employee_id,event_time)
);
CREATE TABLE leave_requests (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 employee_id BIGINT UNSIGNED NOT NULL,
 leave_type VARCHAR(60) NOT NULL,
 start_date DATE NOT NULL, end_date DATE NOT NULL,
 reason TEXT, status ENUM('pending','approved','rejected') DEFAULT 'pending',
 reviewed_by BIGINT UNSIGNED NULL, reviewed_at DATETIME NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
 FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL
);
CREATE TABLE payroll_runs (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 period_month CHAR(7) NOT NULL,
 status ENUM('draft','approved','paid') DEFAULT 'draft',
 created_by BIGINT UNSIGNED NULL,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 UNIQUE KEY uq_payroll_month(period_month),
 FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);
CREATE TABLE payslips (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 payroll_run_id BIGINT UNSIGNED NOT NULL,
 employee_id BIGINT UNSIGNED NOT NULL,
 basic_salary DECIMAL(12,2) NOT NULL,
 allowances DECIMAL(12,2) NOT NULL DEFAULT 0,
 overtime DECIMAL(12,2) NOT NULL DEFAULT 0,
 deductions DECIMAL(12,2) NOT NULL DEFAULT 0,
 net_salary DECIMAL(12,2) NOT NULL,
 paid_at DATETIME NULL,
 UNIQUE KEY uq_run_employee(payroll_run_id,employee_id),
 FOREIGN KEY (payroll_run_id) REFERENCES payroll_runs(id) ON DELETE CASCADE,
 FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);
CREATE TABLE audit_logs (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 actor_user_id BIGINT UNSIGNED NULL,
 action VARCHAR(120) NOT NULL,
 entity_type VARCHAR(80), entity_id VARCHAR(80),
 details JSON, ip_address VARCHAR(64),
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY (actor_user_id) REFERENCES users(id) ON DELETE SET NULL
);
