# Normalized Database Schema Design

## Overview
This document outlines the complete normalized relational database structure for the caregiver management system. The schema follows proper RDBMS design principles with separate tables for logical groupings, linked by caregiver_id as the primary key.

## Core Benefits
- **Efficient Data Storage**: No duplication of data across records
- **Faster Queries**: Smaller tables with proper indexes
- **Scalable Architecture**: Easy to add new features without schema changes
- **Data Integrity**: Relationships maintained through foreign keys
- **Flexible Retrieval**: Pull only the data you need for each module

## Entity Types
1. **Caregivers** - Core caregiver identity and demographics
2. **Clients** - Client information (to be defined)
3. **Office Employees** - Staff members (to be defined)

---

## Caregiver Tables

### 1. caregivers (Core Identity)
Primary table containing basic demographic and identification information.

```sql
CREATE TABLE caregivers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  maiden_name TEXT,
  email TEXT NOT NULL UNIQUE,
  cell_phone TEXT NOT NULL,
  home_phone TEXT,
  birth_date DATE,
  gender TEXT,
  ethnicity TEXT,
  ssn TEXT,
  is_us_citizen BOOLEAN,
  referral_source TEXT,
  status TEXT DEFAULT 'applicant',  -- applicant, hired, active, inactive, terminated
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_caregivers_email ON caregivers(email);
CREATE INDEX idx_caregivers_status ON caregivers(status);
CREATE INDEX idx_caregivers_last_name ON caregivers(last_name);
```

### 2. caregiver_addresses (Current and Previous Addresses)
```sql
CREATE TABLE caregiver_addresses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  address_type TEXT NOT NULL,  -- current, previous
  address_1 TEXT,
  address_2 TEXT,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  is_current BOOLEAN DEFAULT 1,
  lived_here_12_months BOOLEAN,
  lived_in_ny BOOLEAN,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_caregiver_addresses_caregiver_id ON caregiver_addresses(caregiver_id);
CREATE INDEX idx_caregiver_addresses_is_current ON caregiver_addresses(is_current);
```

### 3. caregiver_emergency_contacts
```sql
CREATE TABLE caregiver_emergency_contacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  first_name TEXT,
  last_name TEXT,
  phone TEXT,
  relationship TEXT,
  is_primary BOOLEAN DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_emergency_contacts_caregiver_id ON caregiver_emergency_contacts(caregiver_id);
```

### 4. caregiver_skills (For Easy Matching)
```sql
CREATE TABLE caregiver_skills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  skill_category TEXT NOT NULL,  -- personal_care, medical, mobility, specialized
  skill_name TEXT NOT NULL,      -- ambulation, medication_reminders, etc.
  proficiency_level TEXT,        -- beginner, intermediate, expert
  years_experience INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_skills_caregiver_id ON caregiver_skills(caregiver_id);
CREATE INDEX idx_skills_category ON caregiver_skills(skill_category);
CREATE INDEX idx_skills_name ON caregiver_skills(skill_name);
```

### 5. caregiver_certifications (With Expiration Tracking)
```sql
CREATE TABLE caregiver_certifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  certification_type TEXT NOT NULL,  -- CNA, CPR, First Aid, PCA, etc.
  certification_name TEXT,
  license_number TEXT,
  state TEXT,
  is_active BOOLEAN DEFAULT 1,
  issue_date DATE,
  expiration_date DATE,
  file_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_certifications_caregiver_id ON caregiver_certifications(caregiver_id);
CREATE INDEX idx_certifications_expiration ON caregiver_certifications(expiration_date);
CREATE INDEX idx_certifications_type ON caregiver_certifications(certification_type);
```

### 6. caregiver_requirements (Drug Screens, TB Tests, etc.)
```sql
CREATE TABLE caregiver_requirements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  requirement_type TEXT NOT NULL,  -- drug_screen, tb_test, physical_exam, vaccine
  requirement_name TEXT,
  status TEXT,                     -- pending, completed, failed, expired
  completion_date DATE,
  expiration_date DATE,
  result TEXT,
  file_url TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_requirements_caregiver_id ON caregiver_requirements(caregiver_id);
CREATE INDEX idx_requirements_type ON caregiver_requirements(requirement_type);
CREATE INDEX idx_requirements_expiration ON caregiver_requirements(expiration_date);
```

### 7. caregiver_documents (Dropbox File Links)
```sql
CREATE TABLE caregiver_documents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  document_type TEXT NOT NULL,  -- resume, license, id, social_security, proof_of_residence, etc.
  document_name TEXT,
  file_url TEXT,                -- Dropbox link
  file_storage_type TEXT DEFAULT 'dropbox',
  file_size INTEGER,
  uploaded_by TEXT,
  description TEXT,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_documents_caregiver_id ON caregiver_documents(caregiver_id);
CREATE INDEX idx_documents_type ON caregiver_documents(document_type);
CREATE INDEX idx_documents_uploaded_at ON caregiver_documents(uploaded_at);
```

### 8. caregiver_employment_documents
```sql
CREATE TABLE caregiver_employment_documents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  document_type TEXT NOT NULL,  -- w4, i9, direct_deposit, handbook_acknowledgment, etc.
  document_name TEXT,
  file_url TEXT,
  status TEXT,                  -- pending, completed, signed
  signed_date DATE,
  uploaded_by TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_employment_documents_caregiver_id ON caregiver_employment_documents(caregiver_id);
CREATE INDEX idx_employment_documents_type ON caregiver_employment_documents(document_type);
```

### 9. caregiver_training (Modules and Certificates)
```sql
CREATE TABLE caregiver_training (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  training_module TEXT NOT NULL,  -- ethics, first_aid, medication, alzheimers, etc.
  training_category TEXT,         -- orientation, annual, specialized
  completion_date DATE,
  score REAL,
  certificate_url TEXT,           -- Link to certificate PDF
  expiration_date DATE,
  instructor_name TEXT,
  hours_completed REAL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_training_caregiver_id ON caregiver_training(caregiver_id);
CREATE INDEX idx_training_module ON caregiver_training(training_module);
CREATE INDEX idx_training_expiration ON caregiver_training(expiration_date);
```

### 10. caregiver_background_checks (All Screening Types)
```sql
CREATE TABLE caregiver_background_checks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  check_type TEXT NOT NULL,  -- oig, nurse_registry, cna_registry, public_index, state, county
  check_name TEXT,
  status TEXT,               -- pending, clear, flag, failed
  requested_date DATE,
  completed_date DATE,
  result TEXT,
  file_url TEXT,             -- Dropbox link to results
  expiration_date DATE,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_background_checks_caregiver_id ON caregiver_background_checks(caregiver_id);
CREATE INDEX idx_background_checks_type ON caregiver_background_checks(check_type);
CREATE INDEX idx_background_checks_status ON caregiver_background_checks(status);
```

### 11. caregiver_employment_history (Work History)
```sql
CREATE TABLE caregiver_employment_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  company_name TEXT,
  position_title TEXT,
  start_date DATE,
  end_date DATE,
  starting_pay TEXT,
  ending_pay TEXT,
  supervisor_name TEXT,
  supervisor_phone TEXT,
  supervisor_email TEXT,
  job_duties TEXT,
  reason_for_leaving TEXT,
  may_contact BOOLEAN DEFAULT 1,
  job_order INTEGER,          -- 1 = most recent, 2 = previous, etc.
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_employment_history_caregiver_id ON caregiver_employment_history(caregiver_id);
CREATE INDEX idx_employment_history_start_date ON caregiver_employment_history(start_date);
```

### 12. caregiver_references
```sql
CREATE TABLE caregiver_references (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  reference_type TEXT,        -- professional, personal, character
  first_name TEXT,
  last_name TEXT,
  relationship TEXT,
  company TEXT,
  phone TEXT,
  email TEXT,
  contacted_date DATE,
  contact_status TEXT,        -- pending, completed, unable_to_reach
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_references_caregiver_id ON caregiver_references(caregiver_id);
CREATE INDEX idx_references_contact_status ON caregiver_references(contact_status);
```

### 13. caregiver_employment_status (Current Status and History)
```sql
CREATE TABLE caregiver_employment_status (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  status TEXT NOT NULL,             -- applicant, hired, active, on_leave, terminated
  status_date DATE NOT NULL,
  hire_date DATE,
  termination_date DATE,
  termination_reason TEXT,
  is_rehireable BOOLEAN,
  last_work_date DATE,
  notes TEXT,
  changed_by TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_employment_status_caregiver_id ON caregiver_employment_status(caregiver_id);
CREATE INDEX idx_employment_status_status ON caregiver_employment_status(status);
CREATE INDEX idx_employment_status_date ON caregiver_employment_status(status_date);
```

### 14. caregiver_notes (Timestamped, Categorized Notes)
```sql
CREATE TABLE caregiver_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  note_category TEXT,           -- general, interview, performance, incident, other
  note_text TEXT NOT NULL,
  is_visible_to_caregiver BOOLEAN DEFAULT 0,
  created_by TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notes_caregiver_id ON caregiver_notes(caregiver_id);
CREATE INDEX idx_notes_category ON caregiver_notes(note_category);
CREATE INDEX idx_notes_created_at ON caregiver_notes(created_at);
```

### 15. caregiver_documented_events (Call-outs, Lates, Lost Hours, etc.)
```sql
CREATE TABLE caregiver_documented_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  event_type TEXT NOT NULL,     -- call_out, late, lost_hours, no_show, early_leave, incident
  event_date DATE NOT NULL,
  shift_id INTEGER,
  client_id INTEGER,
  hours_affected REAL,
  description TEXT,
  disciplinary_action TEXT,
  created_by TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_documented_events_caregiver_id ON caregiver_documented_events(caregiver_id);
CREATE INDEX idx_documented_events_type ON caregiver_documented_events(event_type);
CREATE INDEX idx_documented_events_date ON caregiver_documented_events(event_date);
```

### 16. caregiver_work_offers (Client Matching and Shift Offers)
```sql
CREATE TABLE caregiver_work_offers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  client_id INTEGER,
  shift_id INTEGER,
  offer_date DATETIME NOT NULL,
  offer_status TEXT,            -- pending, accepted, declined, expired
  response_date DATETIME,
  shift_start_datetime DATETIME,
  shift_end_datetime DATETIME,
  pay_rate TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_work_offers_caregiver_id ON caregiver_work_offers(caregiver_id);
CREATE INDEX idx_work_offers_client_id ON caregiver_work_offers(client_id);
CREATE INDEX idx_work_offers_status ON caregiver_work_offers(offer_status);
CREATE INDEX idx_work_offers_offer_date ON caregiver_work_offers(offer_date);
```

### 17. caregiver_preferences (Availability and Job Preferences)
```sql
CREATE TABLE caregiver_preferences (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  caregiver_category TEXT,      -- home_health_aid, companion_care, etc.
  desired_hourly_pay TEXT,
  ideal_hours_per_week INTEGER,
  desired_start_date DATE,
  prefers_days BOOLEAN,
  prefers_nights BOOLEAN,
  available_weekends BOOLEAN,
  full_or_part_time TEXT,
  owns_vehicle BOOLEAN,
  has_drivers_license BOOLEAN,
  light_housekeeping_ok BOOLEAN,
  has_negative_tb_test BOOLEAN,
  accommodation_needed TEXT,
  do_not_work_with TEXT,        -- Client IDs or names
  preferred_zip_codes TEXT,
  max_distance_miles INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_preferences_caregiver_id ON caregiver_preferences(caregiver_id);
```

### 18. caregiver_education
```sql
CREATE TABLE caregiver_education (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  education_level TEXT,         -- high_school, associates, bachelors, etc.
  school_name TEXT,
  graduation_year INTEGER,
  years_experience INTEGER,
  special_training TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_education_caregiver_id ON caregiver_education(caregiver_id);
```

### 19. applications (Application Submissions)
```sql
CREATE TABLE applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  caregiver_id INTEGER NOT NULL,
  application_mode TEXT,        -- interactive, standard, video
  is_submitted BOOLEAN DEFAULT 0,
  submitted_at DATETIME,
  signature_data TEXT,
  application_data TEXT,        -- JSON blob for additional data
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_applications_caregiver_id ON applications(caregiver_id);
CREATE INDEX idx_applications_submitted ON applications(is_submitted);
CREATE INDEX idx_applications_submitted_at ON applications(submitted_at);
```

---

## Usage Examples

### Creating a New Applicant
```typescript
// 1. Insert into caregivers
const caregiver = await db.insert(caregivers).values({
  firstName: 'Jane',
  lastName: 'Doe',
  email: 'jane@example.com',
  cellPhone: '864-555-1234'
});

// 2. Add address
await db.insert(caregiverAddresses).values({
  caregiverId: caregiver.id,
  addressType: 'current',
  address1: '123 Main St',
  city: 'Greenville',
  state: 'SC',
  zipCode: '29601'
});

// 3. Add skills
await db.insert(caregiverSkills).values([
  { caregiverId: caregiver.id, skillCategory: 'personal_care', skillName: 'bathing' },
  { caregiverId: caregiver.id, skillCategory: 'medical', skillName: 'medication_reminders' }
]);
```

### Retrieving Complete Caregiver Profile
```typescript
const profile = await db
  .select()
  .from(caregivers)
  .where(eq(caregivers.id, caregiverId))
  .leftJoin(caregiverAddresses, eq(caregiverAddresses.caregiverId, caregivers.id))
  .leftJoin(caregiverSkills, eq(caregiverSkills.caregiverId, caregivers.id))
  .leftJoin(caregiverCertifications, eq(caregiverCertifications.caregiverId, caregivers.id));
```

### Finding Caregivers by Skill
```typescript
const caregiversWithSkill = await db
  .select()
  .from(caregivers)
  .innerJoin(caregiverSkills, eq(caregiverSkills.caregiverId, caregivers.id))
  .where(eq(caregiverSkills.skillName, 'alzheimers_care'));
```

---

## Migration Notes

**Current Status**: The database has a corrupted table (employment_applications with 107 columns) that prevents migrations from running. 

**Next Steps**:
1. Database needs to be reset by Mocha support
2. All migrations above can be applied
3. Existing data in applications_backup table can be parsed and migrated to new structure
4. Application submission endpoint will be updated to use new schema
