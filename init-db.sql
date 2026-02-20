-- FHIR Medical Records Database Initialization Script
-- PostgreSQL 12+

-- Create database (if not exists)
-- This should be run manually: CREATE DATABASE fhir_medical_records;

-- ====== PATIENTS TABLE ======
CREATE TABLE IF NOT EXISTS patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_type VARCHAR(50) NOT NULL DEFAULT 'Patient',
  name JSONB NOT NULL,
  gender VARCHAR(20),
  birth_date DATE,
  telecom JSONB,
  address JSONB,
  marital_status VARCHAR(50),
  contact JSONB,
  general_practitioner VARCHAR(100),
  managing_organization UUID,
  meta JSONB,
  etag VARCHAR(64),
  version_id INT DEFAULT 1,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_by UUID,
  updated_by UUID
);

CREATE INDEX idx_patients_gender ON patients(gender);
CREATE INDEX idx_patients_birth_date ON patients(birth_date);
CREATE INDEX idx_patients_active ON patients(active);
CREATE INDEX idx_patients_created_at ON patients(created_at);

-- ====== PRACTITIONERS (DOCTORS) TABLE ======
CREATE TABLE IF NOT EXISTS practitioners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_type VARCHAR(50) NOT NULL DEFAULT 'Practitioner',
  name JSONB NOT NULL,
  gender VARCHAR(20),
  birth_date DATE,
  telecom JSONB,
  address JSONB,
  qualification JSONB,
  specialty JSONB,
  communication_language JSONB,
  meta JSONB,
  etag VARCHAR(64),
  version_id INT DEFAULT 1,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_by UUID,
  updated_by UUID
);

CREATE INDEX idx_practitioners_gender ON practitioners(gender);
CREATE INDEX idx_practitioners_active ON practitioners(active);
CREATE INDEX idx_practitioners_created_at ON practitioners(created_at);

-- ====== APPOINTMENTS TABLE ======
CREATE TABLE IF NOT EXISTS appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_type VARCHAR(50) NOT NULL DEFAULT 'Appointment',
  status VARCHAR(50) NOT NULL,
  service_category VARCHAR(100),
  service_type VARCHAR(100),
  specialty VARCHAR(100),
  appointment_type VARCHAR(100),
  reason_code JSONB,
  reason_reference JSONB,
  priority INT,
  description TEXT,
  start_time TIMESTAMP,
  end_time TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  comment TEXT,
  meta JSONB,
  etag VARCHAR(64),
  version_id INT DEFAULT 1,
  created_by UUID,
  updated_by UUID,
  participant JSONB
);

CREATE INDEX idx_appointments_status ON appointments(status);
CREATE INDEX idx_appointments_start_time ON appointments(start_time);
CREATE INDEX idx_appointments_created_at ON appointments(created_at);

-- ====== OBSERVATIONS TABLE ======
CREATE TABLE IF NOT EXISTS observations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_type VARCHAR(50) NOT NULL DEFAULT 'Observation',
  status VARCHAR(50) NOT NULL,
  category JSONB,
  code JSONB NOT NULL,
  subject_reference UUID,
  subject_type VARCHAR(50),
  effective_date_time TIMESTAMP,
  effective_period_start TIMESTAMP,
  effective_period_end TIMESTAMP,
  issued TIMESTAMP,
  performer JSONB,
  value JSONB,
  value_quantity JSONB,
  value_string TEXT,
  value_boolean BOOLEAN,
  dataabsentReason JSONB,
  interpretation JSONB,
  note JSONB,
  body_site VARCHAR(100),
  method VARCHAR(100),
  specimen VARCHAR(100),
  device VARCHAR(100),
  reference_range JSONB,
  derived_from JSONB,
  meta JSONB,
  etag VARCHAR(64),
  version_id INT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_by UUID,
  updated_by UUID
);

CREATE INDEX idx_observations_status ON observations(status);
CREATE INDEX idx_observations_subject ON observations(subject_reference);
CREATE INDEX idx_observations_date ON observations(effective_date_time);

-- ====== ORGANIZATIONS TABLE ======
CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_type VARCHAR(50) NOT NULL DEFAULT 'Organization',
  identifier JSONB,
  active BOOLEAN DEFAULT true,
  type JSONB,
  name VARCHAR(255) NOT NULL,
  telecom JSONB,
  address JSONB,
  part_of_reference UUID,
  contact JSONB,
  endpoint JSONB,
  meta JSONB,
  etag VARCHAR(64),
  version_id INT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_by UUID,
  updated_by UUID
);

CREATE INDEX idx_organizations_name ON organizations(name);
CREATE INDEX idx_organizations_active ON organizations(active);
CREATE INDEX idx_organizations_part_of ON organizations(part_of_reference);

-- ====== AUDIT LOGS TABLE ======
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  user_id UUID,
  user_email VARCHAR(255),
  user_role VARCHAR(50),
  institution VARCHAR(255),
  action VARCHAR(50),
  resource_type VARCHAR(50),
  resource_id UUID,
  method VARCHAR(10),
  path VARCHAR(255),
  status_code INT,
  ip_address INET,
  user_agent TEXT,
  changes JSONB,
  details TEXT
);

CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);

-- ====== USERS TABLE (for authentication) ======
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL,
  institution VARCHAR(255),
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  phone_number VARCHAR(20),
  active BOOLEAN DEFAULT true,
  last_login TIMESTAMP,
  email_verified BOOLEAN DEFAULT false,
  verified_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_institution ON users(institution);
CREATE INDEX idx_users_active ON users(active);

-- ====== RESOURCE VERSIONS TABLE ======
CREATE TABLE IF NOT EXISTS resource_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_type VARCHAR(50) NOT NULL,
  resource_id UUID NOT NULL,
  version_id INT NOT NULL,
  data JSONB NOT NULL,
  change_summary TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_by UUID,
  UNIQUE(resource_type, resource_id, version_id)
);

CREATE INDEX idx_resource_versions_resource ON resource_versions(resource_type, resource_id);
CREATE INDEX idx_resource_versions_created ON resource_versions(created_at);

-- ====== PERMISSIONS TABLE ======
CREATE TABLE IF NOT EXISTS role_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role VARCHAR(50) NOT NULL,
  resource_type VARCHAR(50) NOT NULL,
  permission VARCHAR(50) NOT NULL,
  scope VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(role, resource_type, permission)
);

-- ====== GRANTS ======
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO postgres;

-- ====== SAMPLE DATA ======
-- Insert default roles and permissions
INSERT INTO role_permissions (role, resource_type, permission, scope) VALUES
('admin', '*', 'read', 'all'),
('admin', '*', 'write', 'all'),
('admin', '*', 'delete', 'all'),
('doctor', 'Patient', 'read', 'all'),
('doctor', 'Patient', 'write', 'all'),
('doctor', 'Observation', 'read', 'all'),
('doctor', 'Observation', 'write', 'all'),
('nurse', 'Patient', 'read', 'all'),
('nurse', 'Patient', 'write', 'assigned'),
('nurse', 'Observation', 'read', 'all'),
('patient', 'Patient', 'read', 'own'),
('patient', 'Observation', 'read', 'own'),
('guest', 'Patient', 'read', 'limited'),
('guest', 'Organization', 'read', 'all')
ON CONFLICT DO NOTHING;
