-- ============================================================================
-- SamrajAim 2k27 — Alagappa Institute of Management
-- MySQL 8.0+ Database Schema & Seed Data
-- ============================================================================

CREATE DATABASE IF NOT EXISTS samrajaim2k27
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE samrajaim2k27;

-- ----------------------------------------------------------------------------
-- 1. Events / Bouts Catalog
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS events (
  id VARCHAR(64) PRIMARY KEY,
  bout_number VARCHAR(16) NOT NULL,
  title VARCHAR(120) NOT NULL,
  subtitle VARCHAR(120) NOT NULL,
  category VARCHAR(40) NOT NULL,
  min_team TINYINT UNSIGNED NOT NULL DEFAULT 1,
  max_team TINYINT UNSIGNED NOT NULL DEFAULT 1,
  fee_inr INT UNSIGNED NOT NULL,
  prize_pool VARCHAR(40) NOT NULL,
  venue VARCHAR(120) NOT NULL,
  schedule_time VARCHAR(64) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 2. Registrations (One per Arena Pass)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS registrations (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pass_id VARCHAR(24) NOT NULL UNIQUE,
  lead_name VARCHAR(120) NOT NULL,
  team_name VARCHAR(120) NULL,
  college VARCHAR(180) NOT NULL,
  department VARCHAR(120) NULL,
  study_year VARCHAR(60) NULL,
  email VARCHAR(160) NOT NULL,
  email_normalized VARCHAR(160) NOT NULL,
  phone VARCHAR(24) NOT NULL,
  phone_normalized VARCHAR(15) NOT NULL,
  total_amount_inr INT UNSIGNED NOT NULL,
  status ENUM('PENDING', 'PAID', 'CANCELLED') NOT NULL DEFAULT 'PAID',
  checked_in BOOLEAN NOT NULL DEFAULT FALSE,
  checked_in_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_reg_phone_norm (phone_normalized),
  INDEX idx_reg_email_norm (email_normalized),
  INDEX idx_reg_status (status),
  INDEX idx_reg_created (created_at)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 3. Fighters per Registration (Supports Solo & Multi-Fighter Ring Rounds)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS registration_fighters (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  registration_id BIGINT UNSIGNED NOT NULL,
  fighter_order TINYINT UNSIGNED NOT NULL,
  fighter_name VARCHAR(120) NOT NULL,
  fighter_phone VARCHAR(24) NULL,
  fighter_phone_normalized VARCHAR(15) NULL,
  role_label VARCHAR(40) NOT NULL DEFAULT 'Fighter',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_fighter_reg
    FOREIGN KEY (registration_id) REFERENCES registrations(id)
    ON DELETE CASCADE,
  UNIQUE KEY uq_reg_fighter_order (registration_id, fighter_order),
  INDEX idx_fighter_phone_norm (fighter_phone_normalized)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 4. Selected Bouts per Registration (With DB-level Duplicate Guard)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS registration_events (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  registration_id BIGINT UNSIGNED NOT NULL,
  event_id VARCHAR(64) NOT NULL,
  phone_normalized VARCHAR(15) NOT NULL,
  email_normalized VARCHAR(160) NOT NULL,
  fee_inr INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_re_reg
    FOREIGN KEY (registration_id) REFERENCES registrations(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_re_event
    FOREIGN KEY (event_id) REFERENCES events(id)
    ON DELETE RESTRICT,
  UNIQUE KEY uq_reg_event (registration_id, event_id),
  UNIQUE KEY uq_phone_event (phone_normalized, event_id),
  UNIQUE KEY uq_email_event (email_normalized, event_id)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 5. Payments & Gateway Transactions
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS payments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  registration_id BIGINT UNSIGNED NOT NULL,
  gateway ENUM('razorpay', 'upi', 'card', 'netbanking') NOT NULL,
  gateway_label VARCHAR(60) NOT NULL,
  transaction_id VARCHAR(100) NOT NULL UNIQUE,
  utr_number VARCHAR(100) NULL,
  amount_inr INT UNSIGNED NOT NULL,
  payment_status ENUM('INITIATED', 'SUCCESS', 'FAILED', 'REFUNDED') NOT NULL DEFAULT 'SUCCESS',
  gateway_payload JSON NULL,
  paid_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pay_reg
    FOREIGN KEY (registration_id) REFERENCES registrations(id)
    ON DELETE CASCADE,
  INDEX idx_pay_reg (registration_id)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- Seed the 6 Official Bouts
-- ----------------------------------------------------------------------------
INSERT INTO events (id, bout_number, title, subtitle, category, min_team, max_team, fee_inr, prize_pool, venue, schedule_time)
VALUES
  ('the-last-man-standing', 'BOUT 01', 'THE LAST MAN STANDING', 'Best Manager', 'Heavyweight', 1, 1, 150, '₹35,000', 'Main Boardroom Arena', 'Round 1 • 10:00 AM'),
  ('idiyappam-strategy', 'BOUT 02', 'IDIYAPPAM STRATEGY', 'Business Plan / Case Study', 'Heavyweight', 2, 3, 150, '₹30,000', 'Syndicate Hall A', 'Round 1 • 10:30 AM'),
  ('chinna-vaathiyaar', 'BOUT 03', 'CHINNA VAATHIYAAR', 'HR & People Challenge', 'Middleweight', 2, 2, 150, '₹20,000', 'Seminar Ring 2', 'Round 2 • 11:30 AM'),
  ('koothu-pitch', 'BOUT 04', 'KOOTHU PITCH', 'Marketing & Ad-Zap', 'Middleweight', 2, 4, 150, '₹20,000', 'Open-Air Courtyard', 'Round 3 • 01:30 PM'),
  ('the-brass-ring', 'BOUT 05', 'THE BRASS RING', 'Finance & Stock War', 'Middleweight', 2, 2, 150, '₹22,000', 'Trading Floor Lab B', 'Round 2 • 12:00 PM'),
  ('gilli-quiz', 'BOUT 06', 'GILLI QUIZ', 'Business Quiz', 'Featherweight', 2, 2, 150, '₹15,000', 'Main Auditorium', 'Round 4 • 02:45 PM')
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  subtitle = VALUES(subtitle),
  min_team = VALUES(min_team),
  max_team = VALUES(max_team),
  fee_inr = VALUES(fee_inr),
  prize_pool = VALUES(prize_pool),
  venue = VALUES(venue),
  schedule_time = VALUES(schedule_time);
