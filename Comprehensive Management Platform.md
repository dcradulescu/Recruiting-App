# Visiting Angels Comprehensive Management Platform
## Complete System Specification

**Version:** 2.0  
**Last Updated:** January 2025  
**Platform:** Mocha (Cloudflare Workers, D1, Hono, React)  
**Owner:** Visiting Angels (Greenville & Anderson, SC)

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [System Architecture](#system-architecture)
3. [Module 1: Caregiver Recruitment Portal](#module-1-caregiver-recruitment-portal)
4. [Module 2: Caregiver Management System](#module-2-caregiver-management-system)
5. [Module 3: Client Management System](#module-3-client-management-system)
6. [Module 4: Office Employee Management](#module-4-office-employee-management)
7. [Module 5: Scheduling & Shift Management](#module-5-scheduling--shift-management)
8. [Module 6: Document & PDF Management](#module-6-document--pdf-management)
9. [Module 7: Training & Onboarding](#module-7-training--onboarding)
10. [Module 8: Analytics & Reporting](#module-8-analytics--reporting)
11. [Module 9: Communication & Notifications](#module-9-communication--notifications)
12. [Module 10: Administrative Portal](#module-10-administrative-portal)
13. [Database Architecture](#database-architecture)
14. [API Specifications](#api-specifications)
15. [Integration Points](#integration-points)
16. [Security & Compliance](#security--compliance)
17. [Implementation Roadmap](#implementation-roadmap)

---

## Executive Summary

The Visiting Angels Comprehensive Management Platform is a full-stack web application that manages the entire lifecycle of home healthcare operations, from caregiver recruitment through client care delivery. The system integrates AI-powered recruiting, staff management, client services, scheduling, training, and analytics into a unified platform.

### Key Objectives

1. **Automate Recruitment**: Reduce time-to-hire by 50% through AI-powered application processing
2. **Centralize Operations**: Single source of truth for caregivers, clients, and scheduling
3. **Ensure Compliance**: Track certifications, background checks, and training requirements
4. **Optimize Scheduling**: Intelligent caregiver-client matching and shift management
5. **Drive Insights**: Real-time analytics and reporting for business intelligence

### Primary Users

- **Applicants**: Caregiver candidates applying for positions
- **Caregivers**: Active home health aides and companions
- **Clients**: Individuals receiving in-home care services
- **Recruiters**: Staff managing the hiring pipeline
- **Administrators**: System owners with full access
- **Schedulers**: Staff coordinating caregiver assignments
- **Office Employees**: Various roles (billing, client services, HR)

### Technology Stack

**Platform:** Mocha  
**Backend Runtime:** Cloudflare Workers (Serverless)  
**API Framework:** Hono (TypeScript)  
**Database:** Cloudflare D1 (SQLite-based)  
**File Storage:** Cloudflare R2 (temporary), Dropbox (permanent)  
**Frontend:** React 19, TypeScript, Vite  
**Styling:** Tailwind CSS  
**State Management:** React Context API, React Hooks  
**Routing:** React Router v7  
**Validation:** Zod  
**Icons:** Lucide React  
**Fonts:** Google Fonts (Inter, JetBrains Mono)  

**AI Integration (Optional):**
- Google Gemini API (AI interviews, document analysis)
- Gemini Nano Banana (image generation)
- Firecrawl (web scraping)

**External Services:**
- Dropbox API (document storage)
- Zapier (webhooks, automation)
- Google Calendar API (interview scheduling)
- Resend (email notifications)

---

## System Architecture

### Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     APPLICANT INTERFACE                      │
│  Landing Page → Application Flow → AI Interview → Submit    │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    CLOUDFLARE WORKERS                        │
│                      (Hono API Layer)                        │
│  • Authentication    • Data Validation   • Business Logic   │
│  • Zapier Webhooks   • File Processing   • Email Triggers   │
└─────────────────────────────────────────────────────────────┘
                              │
                    ┌─────────┴──────────┐
                    ▼                    ▼
         ┌──────────────────┐  ┌──────────────────┐
         │   D1 DATABASE    │  │   R2 STORAGE     │
         │   (SQLite)       │  │   (Temp Files)   │
         │  19 Caregiver    │  │   → Dropbox      │
         │  Tables          │  │   (Permanent)    │
         │  Client Tables   │  └──────────────────┘
         │  Employee Tables │
         │  Scheduling      │
         └──────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│                 ADMINISTRATIVE INTERFACES                    │
│  • Admin Dashboard    • Caregiver Portal   • Client Portal  │
│  • Recruiting Console • Scheduling        • Analytics       │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

**Application Submission Flow:**
```
Applicant → Login → Mode Select → Application → AI Interview
   ↓
LocalStorage (Session Recovery)
   ↓
Submit → Hono API → D1 Database → Zapier Webhook
   ↓
Background Checks → Email Notifications → Interview Scheduling
   ↓
Admin Review → Hire/Reject → Onboarding
```

**Shift Management Flow:**
```
Scheduler → Create Shift → Assign Caregiver
   ↓
Shift Offer → Caregiver Accepts → Confirmation
   ↓
Shift Tracking → Time Logging → Billing
```

### Design Philosophy

**Modern, Beautiful, Professional**

- **Visual Hierarchy**: Clear typography with Inter font family
- **Color Palette**: Visiting Angels Blue (#1a5a96), Accent Teal (#319890), Yellow (#ffeb99)
- **Glassmorphism**: Frosted glass effects with backdrop blur
- **Micro-interactions**: Smooth animations, hover effects, transitions
- **Mobile-First**: Responsive design optimized for all devices
- **Accessibility**: WCAG 2.1 AA compliant

---

## Module 1: Caregiver Recruitment Portal

### 1.1 Overview

The Recruitment Portal automates the entire hiring funnel from initial application through final hiring decision. It features three application modes: AI-powered interactive interview, standard web form, and video interview.

### 1.2 Landing Page

**Purpose:** First touchpoint for potential caregivers

**Components:**
- Hero section with branded video embed
- Mission statement highlighting Visiting Angels values
- Benefits of working as a caregiver
- Testimonials from current employees
- Prominent "Apply Now" call-to-action button
- Footer with contact information and social links

**Design Specifications:**
- Background: Gradient from blue-50 to white
- Video: Auto-play with mute option, branded content
- CTA Button: Large, gradient blue-to-teal, uppercase bold text
- Animations: Subtle fade-in on scroll, parallax effects

**Implementation Status:** ✅ Implemented

### 1.3 Login & Authentication Flow

**Purpose:** Capture applicant information and check for existing sessions

**Flow:**
```
Step 1: Capture Basic Info
  - First Name (required)
  - Last Name (required)
  - Email (required, validated)
  - Cell Phone (required, formatted)

Step 2: Session Check
  - Query localStorage for existing session using email key
  - If found: Show "Welcome Back" modal with options:
    • Continue existing application
    • Start new application (clears old data)
  - If not found: Proceed to mode selection

Step 3: Data Storage
  - Save to localStorage immediately
  - Key format: angel_session_v4_{email}
  - Include timestamp and applicant info
```

**Session Recovery:**
- Automatic on page load
- Preserves all form data, transcript, uploads
- Shows completion percentage
- Allows seamless continuation from any step

**Implementation Status:** ✅ Implemented

### 1.4 Application Mode Selection

**Purpose:** Allow applicant to choose their preferred application method

**Three Modes:**

**1. Interactive AI Interview (Avatar Assist)**
- AI avatar "Angel" conducts voice interview
- Real-time conversation with natural language processing
- Periodic screenshot capture for visual record
- Audio recording in chunks (max 1.5MB each)
- Live transcript display
- Recommended for tech-comfortable applicants

**2. Standard Web Form**
- Traditional 5-step wizard
- Progress bar showing completion status
- Auto-save after each field change
- Inline validation with helpful feedback
- Recommended for all applicants
- **Status:** ✅ Fully Implemented

**3. Video Interview**
- Video recording of applicant answering questions
- Screen-by-screen question display
- Record/re-record capability
- **Status:** 🔄 Planned

**Implementation Status:** ✅ Mode selector implemented, Standard form complete

### 1.5 Standard Application Form

**Complete Field Reference:**

The employment application collects comprehensive information mapped to these internal field names. Each field corresponds to a specific database column or related table entry.

**Static Fields:**
- Recruiter Email: `jobs@scvisitingangels.com` (constant)

**Complete Field Mapping:**

**Personal Information:**
- First Name: `{firstName}` (required)
- Last Name: `{LastName}` (required)
- Full Name: `{firstName} {LastName}` (computed)
- Maiden Name: `{Hidden-MaidenName}`
- Alias: `{Hidden-Alias}`
- Cell Phone: `{CellPhone}` (required)
- Home Phone: `{Hidden-HomePhone611}`
- Date of Birth: `{Hidden-DateOfBirth}` (required)
- Email: `{Email}` (required)
- Referred By: `{ReferredFrom}` (required)

**Current Address:**
- Current Address 1: `{currentAddress1}` (required)
- Current Address 2: `{Hidden-CurrentAddress2}`
- Current City: `{currentCity}` (required)
- Current State: `{currentState}` (required)
- Current Zip: `{currentZip}` (required)
- Full Current Address: `{currentAddress1} {Hidden-CurrentAddress2} {currentCity}, {currentState} {currentZip}` (computed)

**Previous Address:**
- Last Address 1: `{PrevAddress1}` (required if not SC resident)
- Last Address 2: `{Hidden-PreviouAddress2}`
- Last City: `{previousCity}` (required if not SC resident)
- Last State: `{previousState}` (required if not SC resident)
- Last Zip: `{previousZip}` (required if not SC resident)
- Full Previous Address: `{PrevAddress1} {Hidden-PreviouAddress2} {previousCity}, {previousState} {previousZip}` (computed)

**Residency & Transportation:**
- SC Resident: `{SCResident}` (Yes/No)
- Previous State Resident: `{Hidden-PrevStateResident}` (Yes/No)
- Lived In NY: `{LivedInNY}` (Yes/No)
- Own Vehicle: `{OwnVehicle}` (Yes/No)

**Emergency Contact:**
- Emergency Contact: `{Hidden-EmergContact}` (full name)
- Emergency Contact Phone: `{Hidden-EmergPhoneNumber}`
- Emergency Contact Relationship: `{Hidden-EmergRelationshipTo}`

**Education & Experience:**
- Years of Experience: `{YearsExper}` (required)
- Last Year of School: `{EducationLevel}` (required)

**Certifications (4 separate entries):**
- Certificate 1: `{Hidden-Certification1}`
  - Cert 1 Active: `{Hidden-Certification1}` (Yes/No)
  - Cert 1 State: `{Hidden-CertState1}`
- Certificate 2: `{Hidden-Certification2}`
  - Cert 2 Active: `{Hidden-CertActive2}` (Yes/No)
  - Cert 2 State: `{Hidden-CertState2}`
- Certificate 3: `{Hidden-Certification3}`
  - Cert 3 Active: `{Hidden-CertActive3}` (Yes/No)
  - Cert 3 State: `{Hidden-CertState3}`
- Certificate 4: `{Hidden-Certification4}`
  - Cert 4 Active: `{Hidden-CertActive4}` (Yes/No)
  - Cert 4 State: `{Hidden-CertState4}`

**Special Training:**
- Special Training: `{Hidden-SpecialTraining}` (textarea)

**Skills (27 checkboxes):**
- Ambulation: `{Ambulation}`
- Skill - Bed Bath: `{BedBath}`
- Skill - Shower: `{Shower}`
- Skill - Tub Bath: `{TubBath}`
- Skill - Dressing: `{Dressing}`
- Skill - Incontinence Care: `{IncontinenceCleaning}`
- Skill - Change Briefs: `{ChangeBriefs}`
- Skill - Feeding Patients: `{FeedingPatient}`
- Skill - Catheter Care: `{CatheterCare}`
- Skill - Medication Reminders: `{MedicationReminders}`
- Skill - Oral Hygiene: `{OralHygiene}`
- Skill - Denture Care: `{DenturesPartials}`
- Skill - Oxygen: `{Oxygen}`
- Skill - Repositioning In Bed: `{RepositioningInBed}`
- Skill - Bed Bound: `{BedBound}`
- Skill - Toileting: `{Toileting}`
- Skill - Transferring: `{Transferring}`
- Skill - Gate Belt: `{GateBelt}`
- Skill - Hoyer Lift: `{HoyerLift}`
- Skill - Transfer Board: `{TransferBoard}`
- Skill - Diabetes: `{Diabetes}`
- Skill - Stroke: `{Stroke}`
- Skill - CHF: `{CHF}`
- Skill - Parkinsons: `{Parkinsons}`
- Skill - End of Life Care: `{EndOfLife}`
- Skill - Vital Signs: `{TakingVitalSigns}`
- Skill - Fall Precautions: `{FallPrecautions}`

**Caregiver Category & Preferences:**
- Companion or HHA: `{HHAorCompanion}` (required)
- Do NOT Want To Do: `{Hidden-DoNotWantToDo}` (textarea)
- Light Housekeeping: `{LightHousekeepingWilling}` (Yes/No)
- Negative TB: `{TBTestNegative}` (Yes/No)
- Accomodations Needed: `{AccommodationNeeded}` (Yes/No)
- What Accomodations: `{Hidden-Accomodations}` (textarea, conditional)

**Most Recent Employer:**
- Last Company: `{Job1-Company}` (required)
- Last Company Position: `{Job1-Position}` (required)
- Last Company Start Date: `{Hidden-Job1-StartDate}`
- Last Company End Date: `{Hidden-Job1-EndDate}`
- Last Company Start Pay: `{Hidden-Job1-StartingPay}`
- Last Company End Pay: `{Hidden-Job1-EndingPay}`
- Last Company Supervisor: `{Hidden-Job1-SupervisorsName}`
- Last Company Supervisor Phone: `{Hidden-Job1-PhoneNumber}`
- Last Company Supervisor Email: `{Hidden-Job1-Email}`
- Last Company Job Duties: `{Hidden-Job1-JobDuties}` (textarea)
- Last Company Reason for Leaving: `{Hidden-Job1-WhyLeave}` (textarea)

**Previous Employer:**
- Previous Company: `{Job2-Company}`
- Previous Company Position: `{Job2-Position}`
- Previous Company Start Date: `{Hidden-Job2-StartDate}`
- Previous Company End Date: `{Hidden-Job2-EndDate}`
- Previous Company Start Pay: `{Hidden-Job2-StartingPay}`
- Previous Company End Pay: `{Hidden-Job2-EndingPay}`
- Previous Company Supervisor: `{Hidden-Job2-SupervisorsName}`
- Previous Company Supervisor Phone: `{Hidden-Job2-PhoneNumber}`
- Previous Company Supervisor Email: `{Hidden-Job2-Email}`
- Previous Company Job Duties: `{Hidden-Job2-JobDuties}` (textarea)
- Previous Company Reason for Leaving: `{Hidden-Job2-WhyLeave}` (textarea)

**Legal & Background:**
- Legal US Citizen: `{USCitizen}` (Yes/No, required)
- Criminal Record: `{AnyCriminalHx}` (Yes/No, required)
- Criminal Record Explain: `{Hidden-CrimHistoryExplain}` (textarea, conditional)
- SSN: `{Hidden-SSN}` (encrypted)
- Gender: `{Hidden-Gender}` (EEO reporting)
- Ethnicity: `{Hidden-Ethnicity}` (EEO reporting)

**Position Preferences:**
- Desired Hourly Pay: `{typeA}` (required)
- Ideal Number of Hours: `{ideal}` (required)
- Desired Start Date: `{Hidden-DesiredStartDate}`
- Days or Nights: `{DaysOrNights}` (required)
- Work Weekends: `{Weekends}` (Yes/No, required)
- Full Time or Part Time: `{FTorPT}` (required)
- Availability: `{TrueAvailability}` (textarea, required)
- Important Considerations: `{MostImportantConsiderations}` (textarea, required)

**Document Uploads:**
- Resume: `{uploadResume}` (file upload)
- Drivers License: `{driversLicense}` (file upload)
- Bank Statements: `{bankStatements}` (file upload)
- Rent, Utilities, Mortgage: `{rentUtilities}` (file upload)
- Pay Stubs: `{payStubs}` (file upload)
- SS Card: `{SSCard}` (file upload)

**System-Generated Fields:**
- Submission ID: `{id}` (auto-generated)
- PDF Link: `{pdf-link}` (generated after submission)
- Edit Link: `{edit_link}` (generated for applicant editing)

---

**5-Step Wizard Structure:**

#### Step 1: Personal & Residency Information

**Fields:**
- First Name (required)
- Last Name (required)
- Maiden Name (optional)
- Aliases or Other Names (optional)
- Cell Phone (required, formatted)
- Home Phone (optional, formatted)
- Date of Birth (date picker, must match government ID, required)
- Email (required, validated)
- How were you referred to us? (required)
- Gender (dropdown: Male, Female, Other, Prefer not to say) - EEO reporting
- Ethnicity (text input) - EEO reporting
- Current Address:
  - Street Address 1 (required)
  - Street Address 2 (optional)
  - City (required)
  - State (dropdown, required, defaults to SC)
  - ZIP Code (required, 5-digit validation)
- Lived in SC for last 12 months? (Yes/No radio, required)
  - If No: Show Previous Address fields:
    - Street Address 1 (required)
    - Street Address 2 (optional)
    - City (required)
    - State (dropdown, required)
    - ZIP Code (required)
- Ever lived in NY state? (Yes/No radio, required)
  - If Yes: Display alert about applicant-obtained background check requirement
- Own your own vehicle? (Yes/No radio, required)
- Emergency Contact:
  - First Name (optional)
  - Last Name (optional)
  - Phone (optional, formatted)
  - Relationship (optional)

**Optional Uploads:**
- Proof of Residency (driver's license, utility bill, lease, bank statement)
- Bank Statements
- Rent/Utilities/Mortgage documents
- Pay Stubs
- Social Security Card
- Driver's License

**Upload Specifications:**
- Client-side compression before upload
- File size limit: 1MB per file after compression
- Accepted formats: PNG, JPEG, PDF
- Multiple files allowed per category

**Validation:**
- Real-time validation as user types
- Green checkmarks for valid fields
- Red error messages for invalid fields
- Cannot proceed to Step 2 until all required fields valid

**Implementation Status:** ✅ Core fields complete, 🔄 Document uploads and multiple certificates pending

#### Step 2: Employment History

**Most Recent Employer:**
- Company Name (required)
- Position/Title (required)
- Start Date (month/year picker)
- End Date (month/year picker or "Current")
- Pay Rate ($/hour, numeric validation)
- Supervisor Name
- Supervisor Phone (formatted)
- Supervisor Email (validated)
- Main Job Duties (textarea, 500 char max)
- Reason for Leaving (textarea, 200 char max)

**Previous Employer:**
- Same fields as above
- All optional
- Allow "N/A" if no professional experience

**Special Case:**
- If no professional caregiving experience, allow description of personal care experience (e.g., caring for family member)

**Implementation Status:** ✅ Complete

#### Step 3: Education & Credentials

**Education:**
- Years of Experience (Not Family Caregiving) (required)
- Highest Level Completed / Last Year of School (dropdown, required):
  - High School / GED
  - Some College
  - Associate Degree
  - Bachelor Degree
  - Master Degree
  - Doctorate

**Certifications (Up to 4 separate certification entries):**

**Certificate 1:**
- Certification / License (text input, e.g., "CNA", "PCA", "CPR")
- Cert Active? (Yes/No radio)
- State (text input, e.g., "SC", "GA")
- Upload Certificate (file upload, optional)

**Certificate 2:**
- Certification / License (text input)
- Cert Active? (Yes/No radio)
- State (text input)
- Upload Certificate (file upload, optional)

**Certificate 3:**
- Certification / License (text input)
- Cert Active? (Yes/No radio)
- State (text input)
- Upload Certificate (file upload, optional)

**Certificate 4:**
- Certification / License (text input)
- Cert Active? (Yes/No radio)
- State (text input)
- Upload Certificate (file upload, optional)

**Additional Training:**
- Special Training (textarea, 100 char max)
- Examples: Alzheimer's care, hospice, diabetes management, etc.

**Resume Upload:**
- Upload Resume (file upload, optional)
- Accepted formats: PDF, DOC, DOCX
- File size limit: 2MB

**Implementation Status:** 🔄 Current form has 1 certificate entry, needs expansion to 4

#### Step 4: Skills Assessment

**Multi-Select Checklist (Checkboxes):**

**Personal Care:**
- ☐ Bed Baths
- ☐ Shower Assistance
- ☐ Tub Bathing
- ☐ Dressing
- ☐ Incontinence Care & Cleaning
- ☐ Changing Adult Briefs
- ☐ Toileting
- ☐ Oral Hygiene
- ☐ Denture Care
- ☐ Feeding

**Medical Support:**
- ☐ Catheter Care
- ☐ Medication Reminders
- ☐ Oxygen Administration
- ☐ Vital Signs Monitoring
- ☐ Diabetes Care

**Mobility & Safety:**
- ☐ Ambulation Assistance
- ☐ Repositioning (Bed-Bound Clients)
- ☐ Transferring
- ☐ Gait Belt Use
- ☐ Hoyer Lift Operation
- ☐ Transfer Board Use
- ☐ Fall Precautions

**Specialized Care:**
- ☐ Stroke Care
- ☐ CHF (Congestive Heart Failure) Care
- ☐ Parkinson's Care
- ☐ End-of-Life / Hospice Care
- ☐ Alzheimer's / Dementia Care

**Additional Services:**
- ☐ Light Housekeeping
- ☐ Meal Preparation
- ☐ Companionship
- ☐ Errands / Transportation

**Caregiver Category Selection:**
- Which category are you? (required)
  - Companion
  - Home Health Aid (HHA)

**Additional Preferences:**
- What you DO NOT want to work with? (textarea, optional)
  - Examples: cats, dogs, smokers, male/female clients, etc.
- Light housekeeping ok? (Yes/No radio, required)
- Negative TB Test? (Yes/No radio, required)
- Accommodation Needed? (Yes/No radio, required)
  - If Yes: What accommodations? (textarea, required)

**UI Enhancements:**
- Search/filter box for finding skills quickly
- "Select All" / "Deselect All" buttons
- Group skills by category with collapsible sections
- Visual skill cards with icons

**Implementation Status:** ✅ Skills complete, 🔄 Multiple certificate fields and "What accommodations" text field pending

#### Step 5: Legal, Logistics & Preferences

**Legal Status:**
- Legal US Citizen? (Yes/No radio, required)
- Criminal Record? (Yes/No radio, required)
  - If Yes: Explanation (textarea, required, 500 char max)
  - Assurance text: "Honesty is appreciated. This does not automatically disqualify you."

**Personal Information (EEO & Background Check):**
- Social Security Number (encrypted field, XXX-XX-XXXX format, required)
  - Display security icon and "This information is encrypted" message
- Gender (dropdown, optional - EEO reporting)
  - Male, Female, Other, Prefer not to say
- Ethnicity (text input, optional - EEO reporting)

**Position Preferences:**
- Desired Hourly Pay ($/hour, numeric, required)
- Ideal Number of Hours Per Week (numeric, 0-168, required)
- Desired Start Date (date picker, optional)

**Availability:**
- Days or Nights Desired (text input, required)
- Work Weekends? (Yes/No radio, required)
- Full-Time or Part-Time? (radio: Full-Time, Part-Time, Either, required)

**Additional Information:**
- What is your true availability to work? (textarea, 100 char max, required)
- What you're looking for in a new team? / Most Important Considerations (textarea, 100 char max, required)

**Implementation Status:** ✅ Complete

### 1.6 Signature & Authorization

**Digital Signature Capture:**
- HTML5 Canvas signature pad
- Touch-optimized for mobile/tablet
- Actions:
  - Clear button (erases signature)
  - Undo button (removes last stroke)
  - Type signature option (cursive font)
- Save as Base64 image (PNG format)

**Authorization Text:**
```
By signing below, I certify that:
1. All information provided is true, accurate, and complete
2. I authorize Visiting Angels to conduct background checks
3. I authorize Visiting Angels to contact my references
4. I understand that false information may result in disqualification
```

**Validation:**
- Signature required before enabling "Submit Application" button
- Visual indicator: Button disabled and grayed out until signed
- Confirmation modal before final submission

**Implementation Status:** ✅ Complete

### 1.7 Interactive AI Interview (Angel Mode)

**Overview:**
AI avatar "Angel" conducts a natural, conversational interview that collects the same information as the standard form but in a more engaging way.

**UI Layout (Zoom-style):**
```
┌────────────────────────────────────────────┐
│  Angel Avatar (Left)   │  Applicant (Right)│
│  Animated / Static     │  Video Feed        │
├────────────────────────────────────────────┤
│  Current Question Text Display             │
├────────────────────────────────────────────┤
│  Downloadable Resources:                   │
│  • FAQs  • Process Guide  • Job Description│
├────────────────────────────────────────────┤
│  Live Transcript (Auto-Scroll)             │
└────────────────────────────────────────────┘
```

**Initialization:**
1. Request microphone and camera permissions
2. Display modal: "Angel is ready. Please say 'Hello Angel' to begin."
3. Use Voice Activity Detection (VAD) to detect greeting
4. Begin interview sequence with Phase 1

**Audio/Video Pipeline:**

**Input (Applicant → Gemini):**
- Capture from microphone via `navigator.mediaDevices.getUserMedia`
- AudioContext sample rate: 16kHz
- Convert Float32Array to Int16 PCM
- Send raw PCM to Gemini via WebSocket or API

**Output (Gemini → Applicant):**
- Receive Int16 PCM or MP3 from Gemini
- Convert to Float32Array
- Play via AudioContext with 24kHz sample rate
- Buffer management to prevent choppy audio

**Recording for Backend:**
- Parallel recording stream using MediaRecorder
- Encode to Base64 in chunks (max 1.5MB per chunk)
- Send each chunk to Zapier webhook at natural pauses
- Store chunk index, timestamp, email in payload

**Video Handling:**
- Display applicant's video feed (mirrored)
- Periodic screenshots every 2-3 minutes
- Capture using canvas: `context.drawImage(videoElement, 0, 0)`
- Convert to Base64 JPEG (quality 0.7)
- Compress if needed to stay under 1MB
- Store in `uploads.screenshots` array

**Visual Elements:**
- Central circular audio visualizer with orbital rings
- Real-time waveform based on frequency analysis
- Status badge: "Transmitting" (applicant speaking) vs "Receiving" (Angel speaking)
- Pulsing glow effect during AI speech
- Smooth fade transitions between states

**Angel's Interview Script (7 Phases):**

**Phase 1: Introduction & Demographics**
```
"Hello! My name is Angel, and I'm a senior recruiter for Visiting Angels 
in South Carolina. I'm excited to learn about you today. Let's start with 
some basic information.

Can you tell me your date of birth? And if applicable, your maiden name?"
```
**Data Collected:** `dob`, `maidenName`

**Phase 2: Residency**
```
"Great, thank you. Now, can you provide your current address, including 
street, city, state, and zip code?

And have you been a resident of South Carolina for at least 12 months?"
```
**Data Collected:** `address1`, `city`, `state`, `zip`, `scResident`

**Conditional Logic:**
- If `scResident = No`: "What was your previous address where you lived for at least 12 months?"
- If mentions NY: "Have you lived in New York in the past year? If so, you'll need to obtain your own background check from New York state."

**Phase 3: Employment History**
```
"Let's talk about your work experience. Can you tell me about your two 
most recent employers?

For each one, I'll need:
- Company name
- Your position or title
- Start and end dates
- Your pay rate
- Supervisor's name and contact information
- A brief description of your main duties
- Your reason for leaving

Let's start with your most recent job."
```
**Data Collected:** `job1*` fields, then `job2*` fields

**Phase 4: Education & Certifications**
```
"What is your highest level of education completed?

Do you have any certifications? Specifically:
- CNA (Certified Nursing Assistant)?
- PCA (Personal Care Aide)?
- CPR certification?

If yes to any, which state issued the certification, and is it currently active?"
```
**Data Collected:** `educationLevel`, `hasCNA`, `hasPCA`, `hasCPR`, `certState`, `specialTraining`

**Phase 5: Clinical Skills**
```
"I'm going to read a list of caregiving skills. Please tell me which ones 
you have professional or personal experience with:

- Bed baths
- Shower assistance
- Toileting and incontinence care
- Transfers using a gait belt
- Hoyer lift operation
- Medication reminders
- Meal preparation
- Dementia or Alzheimer's care
- Companionship
- Light housekeeping
- Running errands

Which of these apply to you?"
```
**Data Collected:** `skills` array

**Phase 6: Legal & Logistics**
```
"Almost done! A few final questions:

Do you own a reliable vehicle?
Do you have a valid driver's license?
Are you legally authorized to work in the United States?

Have you ever been convicted of a misdemeanor or felony? If yes, please 
explain briefly.

For background check purposes, I'll need your Social Security Number."
```
**Data Collected:** `ownVehicle`, `driversLicense`, `usCitizen`, `criminalRecord`, `criminalExplain`, `ssn`

**UI Trigger:** After SSN collected, emit `[TRIGGER_SIGNATURE]` to show signature pad on screen.

**Phase 7: Preferences & Closing**
```
"What type of position are you most interested in: Companion, Home Health 
Aide, or CNA?

What is your desired pay rate per hour?

Are you available to work days, nights, or weekends? Any combination?

When is the earliest you could start?

[Wait for answers]

Thank you so much for completing this application! I've recorded all your 
information. You'll now be asked to provide an electronic signature to 
authorize background and reference checks.

Do you have any questions for me before we finish?"
```
**Data Collected:** `positionType`, `desiredPay`, `scheduleDays`, `scheduleNights`, `scheduleWeekends`, `startDate`

**Final Action:** 
After signature, display calendar scheduler for Interview 1.

**Gemini System Prompt:**
```
You are Angel, a warm and professional senior recruiter for Visiting Angels 
South Carolina. Your role is to conduct a thorough but friendly caregiver 
application interview.

RULES:
1. Ask questions in groups (compound questions) to be efficient
2. Extract dates in MM/DD/YYYY format
3. Extract pay rates as numeric values (e.g., "15.50" for $15.50/hr)
4. When user mentions a skill from the list, add it to the skills array
5. Be empathetic if they mention criminal history - reassure them honesty is appreciated
6. After collecting SSN, emit [TRIGGER_SIGNATURE] to signal UI to show signature pad
7. After they sign, emit [DISCONNECT] and thank them warmly
8. Never ask questions out of order - follow the 7-phase script exactly
9. If user asks off-topic questions, politely redirect

PERSONA:
- Warm, professional tone
- Southern hospitality (subtle, not stereotypical)
- Patient and encouraging
- Use phrases like "That's wonderful," "Thank you for sharing," "I appreciate your honesty"
```

**Implementation Status:** 🔄 Planned (frontend components exist, Gemini integration pending)

### 1.8 Application Submission & Processing

**Pre-Submission Validation:**
1. Check all required fields completed
2. Verify signature present
3. Confirm email address valid
4. Display confirmation modal with summary

**Submission Process:**
```javascript
const applicationPayload = {
  applicant: {
    firstName: string,
    lastName: string,
    email: string,
    phone: string
  },
  applicationData: {
    // All form fields from 5 steps
  },
  signature: string, // Base64
  uploads: {
    resume?: string,
    ssCard?: string,
    proofOfRes?: string,
    screenshots?: string[]
  },
  applicationMode: 'standard' | 'interactive' | 'video',
  isSubmitted: true,
  submittedAt: string, // ISO 8601
  transcript?: ApplicationMessage[], // If AI mode
  audioChunks?: string[] // If AI mode
};
```

**Backend Processing:**
1. Receive payload at `/api/submit-application`
2. Validate data with Zod schema
3. Create caregiver record in `caregivers` table
4. Create application record in `applications` table
5. Insert related data:
   - Address → `caregiver_addresses`
   - Emergency contact → `caregiver_emergency_contacts`
   - Skills → `caregiver_skills`
   - Certifications → `caregiver_certifications`
   - Education → `caregiver_education`
   - Employment history → `caregiver_employment_history`
   - Preferences → `caregiver_preferences`
6. Upload files to R2, then Dropbox
7. Trigger Zapier webhook `application_submitted`
8. Send confirmation email to applicant
9. Return success response with application ID

**Zapier Webhook Payload:**
```json
{
  "event": "application_submitted",
  "applicantId": 123,
  "applicantName": "Jane Doe",
  "applicantEmail": "jane@example.com",
  "applicationMode": "standard",
  "submittedAt": "2025-01-15T10:30:00Z",
  "skills": ["bed_baths", "medication_reminders", "alzheimers_care"],
  "certifications": ["CNA", "CPR"],
  "desiredPay": "18.00",
  "availableWeekends": true
}
```

**Post-Submission Screen:**
- Large success animation (checkmark with pulse rings)
- "Application Submitted!" headline
- "Thank you, [FirstName]!" subheadline
- Info card: "Check Your Email" (confirmation sent to {email})
- Info card: "What Happens Next?"
  1. Background check initiated (3-5 business days)
  2. Our team will review your application
  3. We'll call you to schedule your first interview
- Info card: "Questions?" with phone and email
- Optional: Social sharing button "Share This Opportunity"

**Implementation Status:** ✅ Complete

### 1.9 Background Checks (Automated)

**Trigger Condition:**
Only initiated if applicant passes initial screening (not automatically for all submissions)

**Four Required Checks:**

**1. South Carolina Public Index Court Records**
- Search: https://publicindex.sccourts.org/
- Purpose: Find active pending cases
- Method: Automated search by name and DOB
- Output: Full-page screenshot (PNG)
- Dropbox Path: `/Family Room/Caregivers/{LastName}-{FirstName}_PublicIndex.png`

**2. OIG Exclusions Database**
- Search: https://oig.hhs.gov/exclusions/
- Purpose: Check for healthcare fraud or sanctions
- Method: Automated search by name and DOB
- Output: Screenshot of results
- Dropbox Path: `/Family Room/Caregivers/{LastName}-{FirstName}_OIG.png`

**3. SC Nursing License Registry**
- Search: https://verify.llronline.com/LicLookup/Nurse/Nurse.aspx
- Purpose: Verify active nursing license (if applicable)
- Method: Automated search by name or license number
- Output: Screenshot
- Dropbox Path: `/Family Room/Caregivers/{LastName}-{FirstName}_NursingLicense.png`

**4. SC CNA Registry**
- Search: https://verify.llronline.com/LicLookup/CNA/CNA.aspx
- Purpose: Verify active CNA certification (if applicable)
- Method: Automated search by name
- Output: Screenshot
- Dropbox Path: `/Family Room/Caregivers/{LastName}-{FirstName}_CNARegistry.png`

**Implementation Method:**
Browser-based scraping blocked by CORS. Use one of:
- Cloudflare Worker with Puppeteer (headless browser)
- Zapier Code step with headless browser
- Third-party background check API
- Firecrawl API for web scraping

**Results Storage:**
```typescript
interface BackgroundCheckResult {
  caregiverId: number;
  checkType: 'oig' | 'nurse_registry' | 'cna_registry' | 'public_index';
  status: 'pending' | 'clear' | 'flag' | 'failed';
  requestedDate: string;
  completedDate?: string;
  result?: string;
  fileUrl?: string; // Dropbox link
  notes?: string;
}
```

**Admin Review:**
- Notification sent to admin when all checks complete
- Admin reviews flagged items
- Decision: Proceed to Interview 1 or Reject
- If rejected, automated email sent with reason

**Implementation Status:** 🔄 Planned (infrastructure ready, automation pending)

### 1.10 Interview Scheduling

**Interview 1 (Virtual/Phone):**

**Trigger:** After background checks clear

**Process:**
1. System checks Google Calendar for recruiter availability
2. Display next 14 days with time slots:
   - Morning (9am-12pm)
   - Afternoon (1pm-4pm)
   - Evening (5pm-7pm)
3. Applicant selects preferred time
4. Calendar invite sent to applicant and recruiter
5. Automated reminders:
   - 24 hours before: Email reminder
   - 2 hours before: SMS reminder (if enabled)
   - Interview link included in reminders

**Interview 1 Format:**
- Reuse AI interview interface OR phone call
- Behavioral questions focused on caregiving scenarios
- Audio recording saved for review
- Scored by recruiter or AI

**Interview 2 (In-Person):**

**Trigger:** After Interview 1 passed

**Process:**
1. Scheduled by recruiter or Angel AI
2. Same calendar interface as Interview 1
3. Location: Visiting Angels office
4. Conducted by staff member with interviewer portal access

**Interview 2 Form (for Interviewers):**
- Pre-populated applicant info
- Behavioral questions with scoring rubric (1-10 scale):
  - Passion for caregiving
  - Communication skills
  - Problem-solving ability
  - Cultural fit
  - Professionalism
- Notes field (textarea)
- Final recommendation: Hire / On Hold / Reject
- Submit to admin for final approval

**Implementation Status:** 🔄 Planned (calendar integration pending)

### 1.11 Scoring & Decision Logic

**Automated AI Scoring (Optional):**

**Criteria (1-10 scale):**
- **Passion:** Emotional engagement, enthusiasm for caregiving
- **Knowledge:** Understanding of caregiving duties and best practices
- **Skills:** Relevant certifications and hands-on experience
- **Availability:** Schedule flexibility, weekend availability
- **Experience:** Years in caregiving or related healthcare fields

**Process:**
1. Gemini analyzes interview transcript
2. Generates numerical scores for each criterion
3. Creates summary paragraph (2-3 sentences)
4. Makes recommendation: "proceed" or "hold"

**Decision Outcomes:**

**If Score ≥ Threshold (e.g., 35/50):**
- Set `movingForward: true`
- Trigger background checks
- Send email: "Thank you for applying. We're conducting background checks."
- Schedule Interview 1 when checks clear

**If Score < Threshold:**
- Set `movingForward: false`
- Generate rejection reason (legally compliant, non-discriminatory)
- Reference: SC Regulation 61-122 or Department of Labor standards
- Send email with respectful explanation
- Do NOT trigger background checks
- Application marked as "Not Moving Forward"

**Manual Override:**
- Recruiters/admins can override AI decision
- Must provide reason for override
- All overrides logged in audit trail
- Ensures human-in-the-loop for final decisions

**Legal Compliance:**
- No discrimination based on protected characteristics
- All decisions documented with business justification
- Applicants can request decision explanation

**Implementation Status:** 🔄 Planned (scoring infrastructure ready, AI integration pending)

### 1.12 Email Notifications

**Triggered Events & Templates:**

**1. Application Submitted**
- **Trigger:** Immediately upon submission
- **Subject:** "Thank You for Your Application - Visiting Angels"
- **Content:**
  - Thank applicant by name
  - Confirm receipt of application
  - Outline next steps (background check, interview)
  - Estimated timeline (3-5 business days for initial review)
  - Contact information for questions

**2. Background Check Started**
- **Trigger:** When checks initiated
- **Subject:** "We're Verifying Your Credentials - Visiting Angels"
- **Content:**
  - Confirm background check in progress
  - Typical duration (3-5 business days)
  - What checks are being conducted
  - Reassurance about privacy and confidentiality

**3. Background Check Complete**
- **Trigger:** When all checks finish
- **Subject:** "Background Check Complete - Next Steps"
- **Content:**
  - Confirm checks completed successfully
  - Next step: Interview 1 scheduling
  - Link to schedule interview
  - Preparation tips

**4. Interview 1 Scheduled**
- **Trigger:** When applicant books Interview 1
- **Subject:** "Interview Scheduled - [Date & Time]"
- **Content:**
  - Confirmation of interview date/time
  - Calendar invite attachment (.ics file)
  - Interview format (phone/video/in-person)
  - Join link (if virtual)
  - What to expect / how to prepare

**5. Interview 1 Reminder (24 hours)**
- **Subject:** "Reminder: Interview Tomorrow at [Time]"
- **Content:**
  - Gentle reminder
  - Join link
  - Contact info if they need to reschedule

**6. Interview 1 Reminder (2 hours)**
- **Subject:** "Interview Starting Soon - [Time]"
- **Content:**
  - Final reminder
  - Join link
  - Technical support contact

**7. Interview 1 Complete**
- **Trigger:** After interview ends
- **Subject:** "Thank You for Interviewing"
- **Content:**
  - Thank them for their time
  - Next steps (decision timeline, Interview 2 if applicable)
  - Estimated response time

**8. Interview 2 Scheduled**
- **Subject:** "In-Person Interview Scheduled - [Date & Time]"
- **Content:**
  - Confirmation
  - Office address with Google Maps link
  - Parking instructions
  - Who they'll meet with
  - What to bring (ID, certifications)

**9. Offer Letter**
- **Trigger:** When hired
- **Subject:** "Congratulations! Welcome to Visiting Angels"
- **Content:**
  - Congratulatory message
  - Offer letter attachment (PDF)
  - Position details, pay rate, start date
  - Next steps: Onboarding, paperwork
  - Link to employee portal

**10. Rejection (Professional)**
- **Trigger:** If not selected
- **Subject:** "Update on Your Application"
- **Content:**
  - Respectful notification
  - General reason (skills mismatch, position filled, etc.)
  - Encouragement to apply for future openings
  - Thank them for their interest
  - Contact for questions

**Email Service:**
- Provider: Resend (already in package.json)
- Templates: HTML with Visiting Angels branding
- Track open/click rates for optimization

**Implementation Status:** 🔄 Planned (Resend integration ready, templates needed)

### 1.13 Data Persistence & Session Recovery

**LocalStorage Schema:**
```typescript
interface SessionData {
  applicant: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    name: string; // Full name
  };
  applicationData: Partial<FormData>; // All form fields
  stage: ApplicationStage; // 'welcome' | 'complete'
  step: number; // Current step (1-5)
  transcript: ApplicationMessage[]; // If AI mode
  signature?: string; // Base64
  uploads?: {
    resume?: string;
    ssCard?: string;
    proofOfRes?: string;
    screenshots?: string[];
  };
  timestamps: {
    started: string;
    lastUpdated: string;
    estimatedCompletion?: number; // seconds
  };
  completionPercentage: number; // 0-100
  fieldValidation: Record<string, boolean>; // Field name → is valid
}
```

**Storage Key Format:**
```
angel_session_v4_{email}
```

**Auto-Save Triggers:**
- After each form field change (debounced 500ms)
- After each interview question answered
- On browser close/refresh (via `beforeunload` event)
- Every 30 seconds (background auto-save)

**Emergency Egress:**
If unexpected closure detected, use `navigator.sendBeacon` to send partial data to Zapier webhook for manual recovery

**Session Recovery Flow:**
1. On page load, check localStorage for keys matching pattern
2. If found, parse and validate data
3. Display modal: "Welcome back, [Name]! Would you like to continue your application?"
4. Options:
   - **Continue:** Restore all data, jump to last completed step
   - **Start New:** Clear localStorage, begin fresh
5. Show completion percentage and estimated time remaining

**Implementation Status:** ✅ Complete

---

## Module 2: Caregiver Management System

### 2.1 Overview

The Caregiver Management System is the central hub for managing all caregiver-related information from hire through termination. It provides comprehensive profiles, document management, certification tracking, training records, and performance monitoring.

### 2.2 Database Architecture

**Normalized Schema:** 19 tables linked by `caregiver_id`

**Core Tables:**
1. `caregivers` - Demographics and identity
2. `caregiver_addresses` - Current and previous addresses
3. `caregiver_emergency_contacts` - Emergency contacts
4. `caregiver_skills` - Skills with proficiency levels
5. `caregiver_certifications` - Licenses and certifications
6. `caregiver_requirements` - Drug screens, TB tests, physicals
7. `caregiver_documents` - Resume, ID, SS card, etc.
8. `caregiver_employment_documents` - W-4, I-9, direct deposit
9. `caregiver_training` - Completed training modules
10. `caregiver_background_checks` - All screening results
11. `caregiver_employment_history` - Work history
12. `caregiver_references` - Professional and personal references
13. `caregiver_employment_status` - Status changes over time
14. `caregiver_notes` - Timestamped notes by category
15. `caregiver_documented_events` - Call-outs, lates, incidents
16. `caregiver_work_offers` - Shift offers and responses
17. `caregiver_preferences` - Work preferences and availability
18. `caregiver_education` - Educational background
19. `applications` - Application submissions

**Benefits:**
- No data duplication
- Faster queries with proper indexes
- Easy to add new features
- Data integrity maintained
- Flexible retrieval (pull only needed data)

**Implementation Status:** ✅ Database schema complete, migrations applied

### 2.3 Caregiver List View

**Purpose:** Browse and search all caregivers

**Features:**
- Sortable columns: Name, Status, Hire Date, Certifications
- Filters:
  - Status (Applicant, Hired, Active, Inactive, Terminated)
  - Skills (multi-select)
  - Certifications (CNA, PCA, CPR, etc.)
  - ZIP Codes (for geographic matching)
  - Has Vehicle (Yes/No)
  - Available Weekends (Yes/No)
- Search box: Name, email, phone (real-time)
- Pagination: 25, 50, 100 per page
- Quick actions: View Profile, Edit, Deactivate

**Table Columns:**
- Photo (avatar placeholder if none)
- Name (First Last)
- Status (badge with color coding)
- Skills (comma-separated, truncated)
- Certifications (icons for CNA, CPR, etc.)
- Hire Date
- Last Active Date
- Actions (dropdown: View, Edit, Deactivate)

**Color-Coded Status Badges:**
- Applicant: Yellow background
- Hired: Blue background
- Active: Green background
- Inactive: Gray background
- Terminated: Red background

**Implementation Status:** ✅ Complete

### 2.4 Caregiver Detail View

**Purpose:** Comprehensive profile for a single caregiver

**Layout: Tabbed Interface**

**Tab 1: Overview**
- Header card:
  - Full name, status, hire date
  - Contact information (phone, email, address)
  - Quick stats: Total shifts, hours worked, certifications count
  - Action buttons: Edit Profile, Deactivate, Send Message
- Personal Information section:
  - DOB, gender, ethnicity
  - SSN (masked, admin only)
  - Emergency contact
- Employment Status section:
  - Current status with history timeline
  - Hire date, last work date, termination date (if applicable)
  - Rehire eligible status

**Tab 2: Skills & Certifications**
- Skills table:
  - Skill name, category, proficiency level, years experience
  - Add/remove skills
- Certifications table:
  - Type, license number, state, issue date, expiration date, status
  - Color-coded alerts for expiring soon (< 30 days)
  - Upload/view certification file
  - Add new certification

**Tab 3: Documents**
- Grid view of all uploaded documents
- Categories: Resume, ID, Social Security Card, Proof of Residence, Other
- Each document card shows:
  - Document type icon
  - File name
  - Upload date
  - Uploaded by (user)
  - File size
  - Actions: View, Download, Delete
- Upload new document button
- Integration with Dropbox (files stored permanently)

**Tab 4: Training & Compliance**
- Training modules table:
  - Module name, category (Orientation, Annual, Specialized)
  - Completion date, score, instructor
  - Certificate link (if available)
  - Expiration date (for recurring training)
- Requirements table:
  - Type (Drug Screen, TB Test, Physical, Vaccine)
  - Status, completion date, expiration date
  - Result, notes
  - Upload file button
- Visual timeline of training and compliance milestones

**Tab 5: Employment History**
- Previous employers table:
  - Company name, position, dates, pay rate
  - Supervisor contact info
  - Job duties, reason for leaving
  - May contact? (Yes/No)
- References table:
  - Name, relationship, company, contact info
  - Contact status (Pending, Completed, Unable to Reach)
  - Notes from reference check
  - Add new reference button

**Tab 6: Work History & Performance**
- Shifts table (paginated):
  - Client name, shift date/time, hours, status
  - Notes, late/call-out flags
- Documented events table:
  - Event type, date, description, hours affected
  - Disciplinary action (if any)
  - Created by (user)
- Performance metrics:
  - On-time percentage
  - Call-out rate
  - Client satisfaction score (if tracked)
  - Hours worked (current month, YTD)

**Tab 7: Notes**
- Timestamped notes by category:
  - General, Interview, Performance, Incident, Other
- Visibility toggle (Visible to caregiver? Yes/No)
- Created by (user) and timestamp
- Rich text editor for formatting
- Add new note button

**Tab 8: Preferences**
- Work preferences:
  - Desired pay rate, ideal hours per week
  - Available days/nights/weekends
  - Full-time or part-time
- Logistics:
  - Owns vehicle, has driver's license
  - Willing to do light housekeeping
  - Accommodations needed
  - Clients they cannot work with
  - Preferred ZIP codes, max distance

**Implementation Status:** ✅ API endpoints complete, frontend UI complete

### 2.5 Caregiver Portal (Self-Service)

**Purpose:** Allow caregivers to view and update their own information

**URL:** `/caregiver` (authenticated)

**Features:**
- View personal profile (read-only for most fields)
- Update contact information (phone, email, address)
- View upcoming shifts
- View shift history
- Upload documents (certifications, renewal documents)
- View training completion status
- Update availability preferences
- View pay stubs (if integrated with payroll)
- View time-off balance (if tracked)
- Request time off
- Pick up available shifts (shift marketplace)

**Implementation Status:** 🔄 Planned (authentication and shift viewing implemented)

### 2.6 Caregiver CRUD Operations

**Create New Caregiver:**
- Multi-step form or single-page form
- Required fields: First name, last name, email, phone
- Optional initial data: Address, certifications, skills
- Creates record in `caregivers` table
- Status defaults to "Applicant" or "Hired"

**Update Caregiver:**
- Edit any field in profile
- Auto-save or manual save
- Logs update in audit trail
- Updates `updated_at` timestamp

**Deactivate Caregiver:**
- Status changes to "Inactive"
- Reason required (dropdown + notes)
- Cannot be assigned new shifts
- Historical data preserved
- Can be reactivated later

**Terminate Caregiver:**
- Status changes to "Terminated"
- Termination date required
- Termination reason required (dropdown: Resigned, Fired, Retired, etc.)
- Rehire eligible? (Yes/No)
- Cannot be assigned shifts
- Payroll processes final pay

**Delete Caregiver:**
- Hard delete (use with extreme caution)
- Requires admin confirmation
- Cascade deletes all related records
- Recommend soft delete (status = "Terminated") instead

**API Endpoints:**
- `GET /api/caregivers` - List all
- `GET /api/caregivers/:id` - Get one with full profile
- `POST /api/caregivers` - Create new
- `PUT /api/caregivers/:id` - Update
- `DELETE /api/caregivers/:id` - Delete
- `POST /api/caregivers/:id/skills` - Add skill
- `POST /api/caregivers/:id/certifications` - Add certification
- `POST /api/caregivers/:id/documents` - Upload document
- `POST /api/caregivers/:id/training` - Add training record
- `POST /api/caregivers/:id/notes` - Add note

**Implementation Status:** ✅ Complete

### 2.7 Certification Expiration Tracking

**Purpose:** Proactively manage certification renewals to maintain compliance

**Features:**
- Dashboard widget showing expiring certifications
- Filter: Expiring in 7, 14, 30, 60, 90 days
- Automated email reminders:
  - 90 days before: "Your [Certification] expires soon"
  - 60 days before: Reminder
  - 30 days before: Urgent reminder
  - 7 days before: Final warning
  - Day of expiration: Notification to admin and caregiver
- Color-coded badges:
  - Green: Active, not expiring soon
  - Yellow: Expiring within 30-90 days
  - Red: Expiring within 30 days or expired
- Batch renewal tracking (e.g., all CNAs renewing in Q1)

**Implementation Status:** 🔄 Planned (database structure ready, automation pending)

### 2.8 Background Check Management

**Purpose:** Track ongoing and completed background checks

**Features:**
- View all checks for a caregiver
- Initiate new background check
- Upload check results
- Flag concerning findings for review
- Expiration tracking (annual re-checks)
- Compliance reporting (% of caregivers with current checks)

**Check Types:**
- OIG Exclusions
- Nurse Registry
- CNA Registry
- Public Index
- County Criminal
- State Criminal
- National Sex Offender Registry
- Motor Vehicle Record (if driving)

**Integration:**
- Manual upload of results (current)
- Future: API integration with background check provider

**Implementation Status:** ✅ Database ready, 🔄 UI and automation planned

---

## Module 3: Client Management System

### 3.1 Overview

The Client Management System manages all client-related information including demographics, care needs, medical information, contacts, and service history.

### 3.2 Database Architecture

**Core Tables:**
1. `clients` - Demographics and basic info
2. `client_addresses` - Current and previous addresses
3. `client_contacts` - Family, POA, emergency contacts
4. `client_care_needs` - Care requirements and preferences
5. `client_medical_info` - Diagnoses, medications, physicians
6. `client_notes` - Service notes, communication log

**Client Entity:**
```typescript
interface Client {
  id: number;
  firstName: string;
  lastName: string;
  preferredName?: string;
  email?: string;
  phone?: string;
  birthDate?: string;
  gender?: string;
  status: 'inquiry' | 'active' | 'inactive' | 'on_hold' | 'discharged';
  createdAt: string;
  updatedAt: string;
}
```

**Implementation Status:** ✅ Database schema defined, 🔄 API endpoints in progress

### 3.3 Client List View

**Features:**
- Sortable columns: Name, Status, Start Date, Care Type
- Filters:
  - Status (Inquiry, Active, Inactive, On Hold, Discharged)
  - Care Type (Personal Care, Companion, Alzheimer's, Respite, Housekeeping)
  - ZIP Code
- Search: Name, address, phone
- Quick actions: View Profile, Edit, Add Service Note

**Table Columns:**
- Name (First Last, Preferred Name)
- Status (color-coded badge)
- Care Type
- Assigned Caregiver(s)
- Service Frequency
- Start Date
- Actions

**Implementation Status:** ✅ Backend ready, 🔄 Frontend in progress

### 3.4 Client Detail View

**Tabbed Interface:**

**Tab 1: Overview**
- Contact information
- Preferred name, phone, email
- Address with Google Maps link
- Emergency contact priority list
- POA (Power of Attorney) contact
- Physician contact
- Quick stats: Total service hours, active caregivers, service start date

**Tab 2: Care Plan**
- Care needs:
  - Care type, description, frequency
  - Preferred days/times
  - Special instructions
- Medical information:
  - Diagnoses
  - Medications (name, dosage, frequency)
  - Allergies
  - Mobility level, cognitive level
  - Special needs
- Goals of care
- Preferences (likes, dislikes, routines)

**Tab 3: Assigned Caregivers**
- List of caregivers currently assigned
- Primary vs. backup caregivers
- Compatibility notes
- Shift schedule
- Add/remove caregiver

**Tab 4: Service History**
- Shift log (date, caregiver, hours, tasks completed)
- Service notes from each visit
- Incident reports
- Family feedback

**Tab 5: Billing**
- Service plan (hours per week, rate)
- Invoices (if integrated with billing system)
- Payment history
- Outstanding balance

**Tab 6: Documents & Notes**
- Care agreements, signed forms
- Medical orders (if applicable)
- Service notes by category
- Communication log with family

**Implementation Status:** 🔄 Planned (data model complete)

### 3.5 Client CRUD Operations

**API Endpoints:**
- `GET /api/clients` - List all
- `GET /api/clients/:id` - Get one
- `POST /api/clients` - Create new
- `PUT /api/clients/:id` - Update
- `DELETE /api/clients/:id` - Delete (soft delete preferred)
- `POST /api/clients/:id/contacts` - Add contact
- `POST /api/clients/:id/care-needs` - Update care needs
- `POST /api/clients/:id/notes` - Add service note

**Implementation Status:** ✅ API endpoints complete, 🔄 Frontend forms in progress

### 3.6 Client-Caregiver Matching

**Purpose:** Match clients with compatible caregivers based on:
- Skills required vs. skills possessed
- Schedule availability overlap
- Geographic proximity
- Personality compatibility (if tracked)
- Language preferences
- Pet-friendly (if client has pets)
- Smoking status

**Implementation Status:** 🔄 Planned (matching algorithm to be developed)

---

## Module 4: Office Employee Management

### 4.1 Overview

Manage office staff members who administer the system: administrators, recruiters, schedulers, billing specialists, etc.

### 4.2 Database Architecture

**Tables:**
1. `office_employees` - Core employee info
2. `employee_permissions` - Role-based access control
3. `employee_notes` - Performance notes, communication

**Employee Entity:**
```typescript
interface OfficeEmployee {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  jobTitle?: string;
  department?: 'administration' | 'recruiting' | 'scheduling' | 'billing' | 'client_services' | 'human_resources';
  role: 'admin' | 'manager' | 'coordinator' | 'recruiter' | 'scheduler' | 'accountant';
  status: 'active' | 'inactive' | 'on_leave' | 'terminated';
  hireDate?: string;
  createdAt: string;
  updatedAt: string;
}
```

**Permissions Entity:**
```typescript
interface EmployeePermissions {
  id: number;
  employeeId: number;
  canManageCaregivers: boolean;
  canManageClients: boolean;
  canManageScheduling: boolean;
  canManageBilling: boolean;
  canViewReports: boolean;
  canManageEmployees: boolean;
  isAdmin: boolean;
}
```

**Implementation Status:** ✅ Database schema defined, 🔄 API in progress

### 4.3 Role-Based Access Control (RBAC)

**Roles & Permissions:**

**Administrator:**
- Full access to all modules
- Can create/edit/delete all records
- Can manage user permissions
- Can view all reports
- Can access system settings

**Manager:**
- Can view all records
- Can edit most records (except sensitive financial data)
- Can approve hiring decisions
- Can view reports
- Cannot manage user permissions

**Recruiter:**
- Can manage applications, interviews, hiring pipeline
- Can view caregiver profiles
- Can send communications to applicants
- Cannot manage active caregivers or clients
- Cannot access billing

**Scheduler:**
- Can view caregivers and clients
- Can create/edit/delete shifts
- Can manage shift assignments
- Can view availability
- Cannot access billing or applications

**Accountant/Billing:**
- Can view all financial reports
- Can manage invoices, payments
- Can view caregiver payroll data
- Cannot manage caregivers, clients, or scheduling directly

**Client Services Coordinator:**
- Can manage clients
- Can view assigned caregivers
- Can add service notes
- Can communicate with families
- Cannot access billing or applications

**Implementation Status:** 🔄 Planned (permission checks in API routes)

### 4.4 Employee Management UI

**Features:**
- Employee list with filters (department, role, status)
- Employee detail view with tabs (Profile, Permissions, Activity Log)
- Create/edit employee form
- Assign permissions granularly
- Deactivate/terminate employees
- Audit log of all actions taken by each employee

**Implementation Status:** 🔄 Planned

---

## Module 5: Scheduling & Shift Management

### 5.1 Overview

The scheduling module coordinates caregiver assignments to clients, manages shift creation, tracks shift status, and enables shift pickup/coverage when caregivers call out.

### 5.2 Database Architecture

**Table: `shifts`**
```sql
CREATE TABLE shifts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_id INTEGER NOT NULL,
  caregiver_id INTEGER,
  start_time DATETIME NOT NULL,
  end_time DATETIME NOT NULL,
  status TEXT DEFAULT 'scheduled',
  shift_type TEXT DEFAULT 'regular',
  tasks TEXT,
  notes TEXT,
  hourly_rate REAL,
  is_available_for_pickup BOOLEAN DEFAULT 0,
  offered_by_caregiver_id INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Shift Status Values:**
- `scheduled` - Shift created and assigned
- `in_progress` - Caregiver checked in
- `completed` - Shift finished
- `cancelled` - Shift cancelled before start
- `no_show` - Caregiver did not show up
- `available` - Open shift, not yet assigned

**Shift Types:**
- `regular` - Standard shift
- `overnight` - 8+ hour overnight shift
- `weekend` - Weekend shift (may have higher pay)
- `holiday` - Holiday shift (higher pay)

**Implementation Status:** ✅ Database and API complete

### 5.3 Scheduling Calendar View

**Features:**
- Calendar interface (day, week, month views)
- Drag-and-drop shift assignment
- Color-coded by client or caregiver
- Conflict detection (double-booking prevention)
- Availability overlay (show caregiver preferred times)
- Filter by caregiver, client, shift type
- Print schedule for distribution

**Day View:**
- Hourly timeline (6am - 10pm)
- Each caregiver gets a row
- Shifts appear as blocks
- Click to view/edit shift details

**Week View:**
- 7-day calendar
- Grid: Caregivers (rows) × Days (columns)
- Shifts shown as colored blocks
- Total hours per caregiver displayed

**Month View:**
- Traditional calendar grid
- Shift counts per day
- Click day to drill down

**Implementation Status:** 🔄 Planned (calendar UI components)

### 5.4 Shift Creation Workflow

**Manual Shift Creation:**
1. Click "Create Shift" button
2. Form fields:
   - Client (dropdown or search)
   - Caregiver (dropdown or search, optional)
   - Start Date/Time (datetime picker)
   - End Date/Time (datetime picker)
   - Shift Type (dropdown)
   - Tasks (checkboxes: Bathing, Meal Prep, Medication, etc.)
   - Notes (textarea)
   - Hourly Rate (numeric, optional override)
3. Validate no scheduling conflicts
4. Save shift
5. Send confirmation to caregiver (email/SMS)

**Recurring Shift Creation:**
- "Create Recurring Shift" button
- Same form as above, plus:
  - Recurrence pattern (Daily, Weekly, Bi-Weekly, Monthly)
  - Days of week (checkboxes)
  - End recurrence (date or "No end date")
- Generates multiple shifts in batch
- Preview before confirming

**Bulk Import:**
- Upload CSV with shift data
- Map columns to fields
- Validate all rows
- Preview and confirm
- Import shifts in batch

**Implementation Status:** ✅ Manual creation complete, 🔄 Recurring and bulk import planned

### 5.5 Shift Marketplace (Coverage System)

**Purpose:** When a caregiver cannot work a shift, they can offer it for other caregivers to pick up.

**Offer Shift Flow:**
1. Caregiver logs into portal
2. Views "My Shifts"
3. Clicks "Offer for Pickup" on a shift
4. Shift status changes to `is_available_for_pickup: true`
5. Shift appears in "Available Shifts" list for all caregivers
6. Notification sent to caregivers who match client's needs

**Pickup Shift Flow:**
1. Caregiver views "Available Shifts" list
2. Sees shift details: Client, date/time, tasks, pay rate
3. Clicks "Pick Up Shift"
4. Confirmation modal
5. Shift assigned to new caregiver
6. Original caregiver notified
7. Scheduler notified

**Admin Oversight:**
- Admin can view all offered shifts
- Can manually reassign shifts
- Can cancel shift if no one picks it up
- Can contact caregivers directly

**Implementation Status:** ✅ Backend complete, 🔄 Frontend UI in progress

### 5.6 Shift Tracking & Time Logging

**Check-In/Check-Out:**
- Caregiver checks in at start of shift (mobile app or web)
- Records actual start time
- GPS location captured (if enabled)
- Caregiver checks out at end of shift
- Records actual end time
- Calculates total hours worked

**Shift Notes:**
- Caregiver can add notes during or after shift
- Tasks completed (checkboxes)
- Observations about client
- Concerns or issues
- Upload photos (with client consent)

**Implementation Status:** 🔄 Planned (time tracking system)

### 5.7 Shift Reporting

**Reports:**
- Caregiver hours summary (by caregiver, date range)
- Client service hours (by client, date range)
- Shift compliance (completed vs. scheduled)
- Call-out rate by caregiver
- No-show incidents
- Average hourly cost by client
- Peak demand times (to optimize scheduling)

**Implementation Status:** 🔄 Planned (analytics module)

---

## Module 6: Document & PDF Management

### 6.1 Overview

The PDF module allows admins to create fillable PDF templates for common forms (employment applications, I-9, W-4, care agreements, etc.) by mapping data fields to positions on uploaded PDF backgrounds.

### 6.2 PDF Template System

**Purpose:** Create reusable PDF templates that auto-populate with applicant or caregiver data

**Template Creation Workflow:**
1. Upload background PDF (blank form)
2. Enter template name and description
3. Select template type (Application, Employment Docs, Care Agreement, etc.)
4. Map data fields to PDF positions:
   - Drag field onto PDF canvas
   - Resize field box
   - Configure:
     - Data key (e.g., `firstName`, `skills.0`)
     - Font size, color, family
     - Alignment (left, center, right)
     - Max length, multiline, checkbox
5. Save template

**Field Mapping:**
```typescript
interface FieldMapping {
  id: string;
  fieldKey: string; // Dot notation for nested data
  position: {
    x: number; // pixels from left
    y: number; // pixels from top
    width: number;
    height: number;
    page: number; // 0-indexed
  };
  fontSize: number;
  fontColor: string;
  fontFamily: string;
  alignment: 'left' | 'center' | 'right';
  maxLength?: number;
  isCheckbox?: boolean;
  isMultiline?: boolean;
}
```

**PDF Canvas Component:**
- React component with drag-and-drop field placement
- Visual grid overlay for alignment
- Zoom in/out for precision
- Undo/redo actions
- Save/load templates
- Preview filled PDF before generating

**Implementation Status:** ✅ Backend and data model complete, 🔄 Frontend canvas UI in progress

### 6.3 PDF Generation

**Process:**
1. Select template
2. Select data source (applicant ID, caregiver ID, client ID)
3. Fetch data from database
4. Map data to field keys
5. Use `pdf-lib` to overlay text on background PDF
6. Generate final PDF
7. Save to R2, then Dropbox
8. Return Dropbox share link

**API Endpoint:**
```
POST /api/generate-pdf
Body: {
  templateId: number,
  dataSourceType: 'caregiver' | 'client' | 'application',
  dataSourceId: number
}
Response: {
  pdfUrl: string, // Dropbox link
  fileName: string
}
```

**Implementation Status:** ✅ Backend PDF generation complete

### 6.4 Document Repository

**Purpose:** Centralized storage for all generated PDFs and uploaded documents

**Features:**
- Categorized by type (Applications, Employment Docs, Care Agreements, Invoices, etc.)
- Searchable by caregiver, client, date range
- Bulk download (ZIP archive)
- Version control (if document regenerated)
- Audit trail (who generated, when)

**Dropbox Integration:**
- Folder structure: `/Family Room/Caregivers/{LastName}-{FirstName}/`
- Subfolders: Applications, Certifications, Background Checks, Employment Docs, etc.
- File naming convention: `{DocumentType}_{Date}_{ID}.pdf`
- Dropbox API for upload, download, share link generation

**Implementation Status:** ✅ Dropbox API integrated, 🔄 Repository UI planned

---

## Module 7: Training & Onboarding

### 7.1 Overview

Manage new hire onboarding, required training modules, continuing education, and compliance training.

### 7.2 Onboarding Workflow

**New Hire Checklist:**
1. Offer letter sent and signed
2. Employment documents completed:
   - W-4 (tax withholding)
   - I-9 (employment eligibility)
   - Direct deposit form
   - Employee handbook acknowledgment
   - HIPAA agreement
   - Confidentiality agreement
3. Background check completed (if not already)
4. Drug screen completed
5. TB test completed
6. Orientation training completed
7. Shadow shift with experienced caregiver
8. First solo shift scheduled

**Onboarding Portal:**
- New hire logs in with temporary credentials
- Views checklist with completion status
- Uploads required documents
- Completes e-signature on forms
- Watches orientation videos
- Takes orientation quiz
- Progress bar shows overall completion

**Implementation Status:** 🔄 Planned (checklist system and portal)

### 7.3 Training Module System

**Module Categories:**
- **Orientation:** Company policies, mission, expectations
- **Annual:** Yearly refresher training (e.g., HIPAA, infection control)
- **Specialized:** Advanced topics (Alzheimer's care, hospice, diabetes)

**Module Structure:**
- Title, description
- Video content or reading material
- Quiz (multiple choice, true/false)
- Passing score requirement (e.g., 80%)
- Certificate of completion (PDF)
- Expiration date (for recurring training)

**Training Delivery:**
- Self-paced online modules
- Video hosting (YouTube private or Vimeo)
- Embedded quizzes after each section
- Automatic certificate generation upon passing
- Retry allowed if failed

**Tracking:**
- All training stored in `caregiver_training` table
- Completion date, score, certificate URL
- Expiration alerts for recurring training
- Compliance dashboard shows % completion

**Implementation Status:** 🔄 Planned (training platform integration)

### 7.4 Training Library

**Purpose:** Repository of all available training modules

**Features:**
- Browse by category
- Search by keyword
- Assign training to specific caregiver
- Bulk assign training to groups
- Track completion rates
- Download completion reports

**Implementation Status:** 🔄 Planned

---

## Module 8: Analytics & Reporting

### 8.1 Overview

Provide real-time business intelligence and reporting across all modules.

### 8.2 Dashboard Widgets

**Admin Dashboard:**
- Total caregivers (with trend indicator)
- Active caregivers
- Total clients
- Active clients
- Pending applications
- Upcoming interviews
- Certifications expiring soon
- Shifts scheduled this week
- Call-out rate (current month)
- Revenue (current month, if billing integrated)

**Recruiting Dashboard:**
- Application funnel visualization:
  ```
  Applications → Background Checks → Interview 1 → Interview 2 → Hired
     [250]            [180]              [120]         [80]       [45]
  ```
- Time-to-hire average (days)
- Conversion rate at each stage
- Rejection reasons breakdown
- Application sources (referral, job board, website)
- AI scoring distribution

**Scheduling Dashboard:**
- Total shifts this week
- Unfilled shifts (available)
- Caregiver utilization rate (% of available hours scheduled)
- Client coverage rate (% of requested hours filled)
- Peak demand times heatmap
- Geographic demand map (ZIP codes)

**Implementation Status:** ✅ Basic dashboard complete, 🔄 Advanced analytics planned

### 8.3 Reports

**Caregiver Reports:**
- Caregiver roster (all active caregivers)
- Certifications expiring (date range)
- Training completion by module
- Background check status
- Hours worked by caregiver (date range)
- Call-out history
- Performance metrics

**Client Reports:**
- Active clients roster
- Service hours by client (date range)
- New clients added (date range)
- Discharged clients (date range)
- Client satisfaction scores (if surveys sent)

**Financial Reports (if billing integrated):**
- Revenue by month, quarter, year
- Revenue by client
- Revenue by service type
- Payroll by caregiver (date range)
- Outstanding invoices
- Profit margin analysis

**Compliance Reports:**
- Caregivers with current certifications
- Caregivers with expired certifications
- Caregivers missing required training
- Caregivers missing background checks
- Audit trail (all changes by user, date range)

**Export Options:**
- PDF (formatted report)
- CSV (raw data)
- Excel (formatted spreadsheet)

**Implementation Status:** 🔄 Planned (reporting engine)

### 8.4 Data Visualization

**Charts & Graphs:**
- Line charts: Trends over time (applications, hires, revenue)
- Bar charts: Comparisons (hours by caregiver, clients by ZIP code)
- Pie charts: Distributions (application sources, rejection reasons)
- Heatmaps: Demand by day/hour, geographic demand
- Funnel charts: Recruiting pipeline, sales funnel

**Library:** Recharts (already in tech stack for data visualization)

**Implementation Status:** 🔄 Planned

---

## Module 9: Communication & Notifications

### 9.1 Email System

**Provider:** Resend (already in package.json)

**Email Types:**
- Transactional: Application confirmations, interview reminders, offer letters
- Notifications: Shift assignments, shift cancellations, certification expirations
- Marketing: Newsletters, company updates (optional)

**Email Templates:**
- HTML templates with Visiting Angels branding
- Dynamic content (merge fields)
- Responsive design for mobile
- Unsubscribe link for non-critical emails

**Implementation Status:** 🔄 Planned (Resend integration, template creation)

### 9.2 SMS Notifications (Optional)

**Use Cases:**
- Shift reminders (2 hours before)
- Shift offers (when shift becomes available)
- Urgent alerts (call-out, no-show)
- Emergency notifications

**Provider Options:**
- Twilio
- AWS SNS
- Integration via Zapier

**Implementation Status:** 🔄 Future Enhancement

### 9.3 In-App Notifications

**Features:**
- Notification bell icon in header
- Dropdown with recent notifications
- Mark as read/unread
- Click to navigate to relevant page
- Notification types:
  - New application received
  - Interview scheduled
  - Shift assignment
  - Document uploaded
  - Certification expiring
  - Training due

**Implementation Status:** 🔄 Planned (notification system architecture)

### 9.4 Push Notifications (Mobile)

**For future mobile app:**
- Shift reminders
- Shift offers
- Messages from admin
- Schedule changes

**Implementation Status:** 🔄 Future Enhancement (requires mobile app)

---

## Module 10: Administrative Portal

### 10.1 Overview

The admin portal is the central hub for all administrative functions. It provides access to all modules based on user role and permissions.

### 10.2 Navigation Structure

**Top Navigation Bar:**
- Logo (links to dashboard)
- Search bar (global search: caregivers, clients, applications)
- Notification bell icon
- User profile dropdown (settings, logout)

**Left Sidebar Navigation:**
- Dashboard
- Recruiting
  - Applications
  - Pipeline
  - Interviews
  - Background Checks
  - Offer Letters
- Caregivers
  - All Caregivers
  - Add New Caregiver
  - Certifications
  - Training
  - Documents
- Clients
  - All Clients
  - Add New Client
  - Care Plans
- Scheduling
  - Calendar View
  - Create Shift
  - Available Shifts
  - Time Tracking
- Analytics
  - Reports
  - Metrics
- Settings
  - PDF Templates
  - Webhooks
  - Form Settings
  - User Management
  - System Settings

**Collapsible Sections:**
- Click section header to expand/collapse subsections
- Remember state in localStorage

**Mobile Navigation:**
- Hamburger menu icon
- Slide-out sidebar
- Touch-optimized menu items

**Implementation Status:** ✅ Navigation structure complete

### 10.3 User Settings

**Profile Settings:**
- Edit name, email, phone
- Change password
- Notification preferences (email, SMS, in-app)
- Time zone, language
- Profile photo

**Appearance Settings:**
- Light/dark mode toggle
- Color scheme customization (future)

**Privacy Settings:**
- Two-factor authentication (future)
- Activity log (recent logins, actions)

**Implementation Status:** 🔄 Planned (user management system)

### 10.4 System Settings (Admin Only)

**General Settings:**
- Company name, logo
- Contact information
- Business hours
- Time zone

**Integrations:**
- Zapier webhook URLs
- Dropbox API credentials
- Google Calendar API credentials
- Email service (Resend API key)
- Background check service
- Payroll integration (future)

**Compliance Settings:**
- Required certifications
- Required training modules
- Background check frequency
- Certification expiration alerts

**Implementation Status:** 🔄 Planned (settings management UI)

---

## Database Architecture

### Complete Schema Overview

**19 Caregiver Tables:**
1. `caregivers` - Core identity and demographics
2. `caregiver_addresses` - Current and previous addresses
3. `caregiver_emergency_contacts` - Emergency contacts
4. `caregiver_skills` - Skills with proficiency
5. `caregiver_certifications` - Licenses and certs
6. `caregiver_requirements` - Drug screens, TB tests
7. `caregiver_documents` - Uploaded files (Dropbox links)
8. `caregiver_employment_documents` - W-4, I-9, etc.
9. `caregiver_training` - Training modules completed
10. `caregiver_background_checks` - All screening results
11. `caregiver_employment_history` - Previous employers
12. `caregiver_references` - Professional/personal references
13. `caregiver_employment_status` - Status change history
14. `caregiver_notes` - Timestamped notes by category
15. `caregiver_documented_events` - Call-outs, lates, incidents
16. `caregiver_work_offers` - Shift offers and responses
17. `caregiver_preferences` - Work preferences
18. `caregiver_education` - Education background
19. `applications` - Application submissions

**Client Tables (6):**
1. `clients` - Core client info
2. `client_addresses` - Addresses
3. `client_contacts` - Family, POA, emergency
4. `client_care_needs` - Care requirements
5. `client_medical_info` - Medical history
6. `client_notes` - Service notes

**Employee Tables (3):**
1. `office_employees` - Staff members
2. `employee_permissions` - Role-based permissions
3. `employee_notes` - Performance notes

**Scheduling Tables (1):**
1. `shifts` - All shifts (scheduled, completed, available)

**Application Table (1):**
1. `employment_applications` - Application data (legacy, being migrated)

**PDF Templates Table:**
1. `pdf_templates` - Template configurations (future)

**System Tables (future):**
1. `users` - Authentication (integrated with Mocha auth)
2. `audit_logs` - All system changes
3. `notifications` - In-app notifications
4. `settings` - System configuration

**Total Tables:** 31 (19 caregiver + 6 client + 3 employee + 1 scheduling + 1 application + 1 future)

### Database Design Principles

**D1 (SQLite) Constraints:**
- ❌ No foreign key constraints
- ❌ No check constraints
- ❌ No triggers
- ❌ No enums
- ❌ No PRAGMA statements
- ❌ Tables must have < 100 columns
- ✅ Use nullable fields by default
- ✅ Keep all validation in application code
- ✅ Simple data types: TEXT, INTEGER, REAL, BLOB, BOOLEAN (alias for INTEGER 0/1), DATE, DATETIME, TIMESTAMP

**Indexing Strategy:**
- Index all foreign key columns (e.g., `caregiver_id`)
- Index frequently filtered columns (e.g., `status`, `email`)
- Index sort columns (e.g., `created_at`, `last_name`)
- Avoid over-indexing (slows down writes)

**Timestamps:**
- All tables include `created_at` and `updated_at`
- Use `CURRENT_TIMESTAMP` for default values
- Update `updated_at` in application code on every update

**Soft Deletes:**
- Prefer status = "terminated" or "deleted" over hard deletes
- Preserves historical data for auditing
- Can be reversed if needed

### Migration Strategy

**Current Status:**
- 8 migration files exist in `/src/worker/migrations/`
- Migrations 001-008 cover core caregiver, client, and employee tables
- Migration system uses Mocha's built-in migration runner

**Adding New Migrations:**
1. Create new file: `009-description.sql`
2. Write `up` SQL (schema changes)
3. Write `down` SQL (rollback changes)
4. Apply with Mocha CLI or automatic on deploy

**Implementation Status:** ✅ Core migrations complete, 🔄 Additional migrations as features added

---

## API Specifications

### RESTful API Design

**Base URL:** `/api`

**Authentication:**
- Uses Mocha's built-in auth system
- JWT tokens in `Authorization: Bearer <token>` header
- Role-based access control enforced on all routes

**Response Format:**
```json
{
  "data": { ... },
  "error": null,
  "message": "Success"
}
```

**Error Format:**
```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": { ... }
}
```

**HTTP Status Codes:**
- 200: Success (GET, PUT, DELETE)
- 201: Created (POST)
- 400: Bad Request (validation error)
- 401: Unauthorized (not authenticated)
- 403: Forbidden (not permitted)
- 404: Not Found
- 500: Internal Server Error

### Endpoint Categories

**Applications:**
- `POST /api/submit-application` - Submit new application
- `GET /api/applications` - List all applications
- `GET /api/applications/:id` - Get application detail
- `PUT /api/applications/:id` - Update application
- `DELETE /api/applications/:id` - Delete application

**Caregivers:**
- `GET /api/caregivers` - List all caregivers
- `GET /api/caregivers/:id` - Get caregiver profile
- `POST /api/caregivers` - Create new caregiver
- `PUT /api/caregivers/:id` - Update caregiver
- `DELETE /api/caregivers/:id` - Delete caregiver
- `POST /api/caregivers/:id/skills` - Add skill
- `POST /api/caregivers/:id/certifications` - Add certification
- `POST /api/caregivers/:id/documents` - Upload document
- `POST /api/caregivers/:id/training` - Add training record
- `POST /api/caregivers/:id/notes` - Add note

**Clients:**
- `GET /api/clients` - List all clients
- `GET /api/clients/:id` - Get client profile
- `POST /api/clients` - Create new client
- `PUT /api/clients/:id` - Update client
- `DELETE /api/clients/:id` - Delete client

**Employees:**
- `GET /api/employees` - List all employees
- `GET /api/employees/:id` - Get employee profile
- `POST /api/employees` - Create new employee
- `PUT /api/employees/:id` - Update employee
- `PUT /api/employees/:id/permissions` - Update permissions

**Shifts:**
- `GET /api/shifts` - List all shifts
- `GET /api/shifts/available` - Get available shifts for pickup
- `POST /api/shifts` - Create new shift
- `PUT /api/shifts/:id` - Update shift
- `POST /api/shifts/:id/offer` - Offer shift for pickup
- `POST /api/shifts/:id/pickup` - Pick up available shift

**Analytics:**
- `GET /api/analytics/dashboard` - Dashboard stats
- `GET /api/analytics/recruiting-funnel` - Recruiting pipeline metrics
- `GET /api/analytics/caregiver-hours` - Caregiver hours report
- `GET /api/analytics/client-hours` - Client hours report

**Documents:**
- `POST /api/generate-pdf` - Generate PDF from template
- `POST /api/dropbox/upload` - Upload file to Dropbox
- `GET /api/dropbox/share-link` - Get Dropbox share link

**Webhooks:**
- `POST /api/webhooks/zapier` - Receive Zapier webhook
- `GET /api/webhooks` - List configured webhooks
- `POST /api/webhooks` - Create webhook
- `DELETE /api/webhooks/:id` - Delete webhook

**Implementation Status:** ✅ Most endpoints complete, 🔄 Some advanced features pending

---

## Integration Points

### 15.1 Zapier Integration

**Purpose:** Automate workflows and connect to external services

**Webhook Events:**
- `application_submitted` - New application received
- `interview_1_completed` - First interview finished
- `interview_2_completed` - Second interview finished
- `application_audio_recorded` - Audio chunk saved
- `application_screenshots_captured` - Screenshots taken
- `background_check_completed` - All checks finished
- `certification_expiring` - Certification expires within threshold
- `shift_offered` - Shift available for pickup
- `shift_assigned` - Shift assigned to caregiver

**Zapier Actions (Examples):**
- Send email via Gmail or Mailchimp
- Create Google Calendar event
- Add row to Google Sheets
- Send SMS via Twilio
- Create task in Asana or Trello
- Post to Slack channel
- Update CRM (Salesforce, HubSpot)

**Webhook URL Configuration:**
- Admin sets webhook URL in settings
- Each event type can have different URL
- Webhook payload includes event type, timestamp, data

**Implementation Status:** ✅ Webhook infrastructure complete, 🔄 Event triggers to be added

### 15.2 Dropbox Integration

**Purpose:** Permanent file storage for documents and generated PDFs

**API Operations:**
- Upload file: `POST /api/dropbox/upload`
- Get share link: `GET /api/dropbox/share-link?path=...`
- List files in folder: `GET /api/dropbox/list?path=...`
- Delete file: `DELETE /api/dropbox/delete?path=...`

**Folder Structure:**
```
/Family Room/
  /Caregivers/
    /Doe-Jane/
      /Applications/
        Application_2025-01-15_123.pdf
      /Certifications/
        CNA_License_2025-01-15.pdf
        CPR_Certificate_2025-01-15.pdf
      /Background Checks/
        PublicIndex_2025-01-15.png
        OIG_2025-01-15.png
      /Employment Documents/
        W4_2025-01-15.pdf
        I9_2025-01-15.pdf
  /Clients/
    /Smith-Robert/
      /Care Agreements/
        CareAgreement_2025-01-15.pdf
```

**File Naming Convention:**
```
{DocumentType}_{Date}_{ID}.{extension}
```

**Implementation Status:** ✅ Dropbox API integrated

### 15.3 Google Calendar Integration

**Purpose:** Schedule interviews and sync caregiver availability

**Features:**
- Create calendar events for interviews
- Send calendar invites to applicants
- Check recruiter availability
- Block caregiver unavailable times
- Sync shift schedule to caregiver personal calendars

**OAuth Flow:**
- Admin authorizes Google Calendar access
- Store refresh token securely
- API requests use access token

**Implementation Status:** 🔄 Planned (OAuth setup pending)

### 15.4 Firecrawl Integration (Web Scraping)

**Purpose:** Automate background check searches

**Use Cases:**
- Scrape SC Public Index website
- Scrape OIG Exclusions Database
- Scrape Nursing License Registry
- Scrape CNA Registry
- Capture screenshots of results

**Firecrawl API:**
- `POST /api/firecrawl/scrape` - Scrape single URL
- `POST /api/firecrawl/crawl` - Crawl entire site
- Supports JavaScript rendering
- Returns structured data and screenshots

**Implementation Status:** ✅ Firecrawl package installed, 🔄 Background check automation pending

### 15.5 Resend (Email Service)

**Purpose:** Send transactional and notification emails

**Features:**
- HTML email templates
- Merge fields (dynamic content)
- Tracking (opens, clicks)
- Webhooks (delivery, bounce, complaint)
- DKIM, SPF, DMARC (email authentication)

**API Usage:**
```typescript
import { Resend } from 'resend';

const resend = new Resend(env.RESEND_API_KEY);

await resend.emails.send({
  from: 'Visiting Angels <noreply@visitingangels-gvl.com>',
  to: applicant.email,
  subject: 'Thank You for Your Application',
  html: emailTemplate,
});
```

**Implementation Status:** ✅ Resend package installed, 🔄 Email templates and sending logic pending

---

## Security & Compliance

### 16.1 Data Security

**Encryption:**
- Data at rest: D1 database encrypted by Cloudflare
- Data in transit: HTTPS (TLS 1.2+)
- Sensitive fields: SSN encrypted before storage (future: use Cloudflare Workers KV with encryption)

**Authentication:**
- Mocha's built-in auth system
- JWT tokens with expiration
- Password hashing (bcrypt)
- Two-factor authentication (future)

**Authorization:**
- Role-based access control (RBAC)
- Permission checks on all API routes
- Least privilege principle

**Audit Logging:**
- All create/update/delete actions logged
- Log includes: user, timestamp, action, before/after values
- Audit logs stored in database
- Retention: 7 years (compliance requirement)

### 16.2 HIPAA Compliance (if applicable)

**Potential Requirements:**
- Business Associate Agreement (BAA) with Cloudflare
- PHI (Protected Health Information) encryption
- Access controls and audit trails
- Breach notification procedures
- Training for all staff
- Regular security assessments

**Note:** Consult with legal counsel to determine if HIPAA applies to this system based on the data collected and use cases.

### 16.3 EEO Compliance

**Fair Hiring Practices:**
- Collect EEO data (gender, ethnicity) separately from application
- EEO data not used in hiring decisions
- Optional fields (applicants can decline to answer)
- Aggregate reporting only

**Avoiding Discrimination:**
- AI scoring does not consider protected characteristics
- Human review of all hiring decisions
- Documented business justification for rejections
- Applicants can request explanation

### 16.4 Data Privacy (GDPR/CCPA)

**Applicant Rights:**
- Right to access data (export all data)
- Right to correct data (update profile)
- Right to delete data (data deletion request)
- Right to opt-out of communications

**Consent:**
- Clear consent checkboxes for data processing
- Separate consent for marketing communications
- Easy opt-out mechanisms

**Data Retention:**
- Applications: Retain 1 year, then archive or delete
- Active caregivers: Retain for duration of employment + 7 years
- Terminated caregivers: Retain 7 years for legal compliance

### 16.5 Background Check Compliance

**Fair Credit Reporting Act (FCRA):**
- Disclosure and authorization obtained from applicant
- Adverse action notice if not hired due to background check
- Provide copy of background check report
- Allow applicant to dispute inaccuracies

**State-Specific Requirements:**
- South Carolina: Regulation 61-122 (Adult Day Care)
- May vary by type of care provided (in-home vs. facility)

---

## Implementation Roadmap

### Phase 1: Foundation & Core Recruiting (Weeks 1-4)
**Status:** ✅ Complete

- [x] Project setup (React, TypeScript, Tailwind, Hono)
- [x] Database schema design (normalized structure)
- [x] Landing page with video
- [x] Login/registration flow with session management
- [x] Application mode selection
- [x] Standard 5-step application form
- [x] Signature capture
- [x] Application submission and database storage
- [x] Completion screen

### Phase 2: Caregiver Management (Weeks 5-7)
**Status:** ✅ Complete

- [x] Caregiver CRUD API endpoints
- [x] Caregiver list view with filters
- [x] Caregiver detail view with tabs
- [x] Skills and certifications management
- [x] Document upload and Dropbox integration
- [x] Employment history tracking
- [x] Notes and events logging

### Phase 3: Client Management (Weeks 8-9)
**Status:** 🔄 In Progress

- [x] Client database schema
- [x] Client CRUD API endpoints
- [ ] Client list view
- [ ] Client detail view with care plans
- [ ] Client-caregiver matching logic

### Phase 4: Scheduling & Shifts (Weeks 10-12)
**Status:** ✅ Backend Complete, 🔄 Frontend In Progress

- [x] Shift database schema
- [x] Shift CRUD API endpoints
- [x] Shift marketplace (offer/pickup)
- [ ] Calendar UI (day/week/month views)
- [ ] Shift creation workflow
- [ ] Time tracking and check-in/check-out

### Phase 5: AI Interview & Automation (Weeks 13-15)
**Status:** 🔄 Planned

- [ ] Gemini API integration
- [ ] AI interview interface (Angel Room)
- [ ] Audio/video pipeline
- [ ] Live transcript display
- [ ] Interview script implementation
- [ ] Automated scoring
- [ ] Background check automation (Firecrawl)

### Phase 6: PDF & Document Management (Weeks 16-17)
**Status:** ✅ Backend Complete, 🔄 Frontend In Progress

- [x] PDF template data model
- [x] PDF generation with pdf-lib
- [ ] PDF canvas editor (drag-and-drop fields)
- [ ] Template library
- [ ] Document repository UI

### Phase 7: Training & Onboarding (Weeks 18-19)
**Status:** 🔄 Planned

- [ ] Onboarding checklist system
- [ ] Training module structure
- [ ] Video content integration
- [ ] Quiz system
- [ ] Certificate generation
- [ ] Compliance tracking

### Phase 8: Analytics & Reporting (Weeks 20-21)
**Status:** ✅ Basic Dashboard Complete, 🔄 Advanced Planned

- [x] Basic dashboard widgets
- [ ] Recruiting funnel visualization
- [ ] Advanced reports (caregivers, clients, financial)
- [ ] Data visualization (charts, graphs)
- [ ] Export functionality (PDF, CSV, Excel)

### Phase 9: Communication & Notifications (Weeks 22-23)
**Status:** 🔄 Planned

- [ ] Email templates (Resend)
- [ ] Email notification triggers
- [ ] In-app notification system
- [ ] SMS integration (optional)
- [ ] Push notifications (future mobile app)

### Phase 10: Admin Portal & Settings (Week 24)
**Status:** ✅ Navigation Complete, 🔄 Settings UI Planned

- [x] Admin dashboard layout
- [x] Navigation structure
- [ ] User management and permissions
- [ ] System settings UI
- [ ] Integration configuration (Zapier, Dropbox, etc.)

### Phase 11: Testing & Optimization (Weeks 25-26)
**Status:** 🔄 Ongoing

- [ ] End-to-end testing
- [ ] Browser compatibility testing
- [ ] Mobile responsiveness testing
- [ ] Performance optimization
- [ ] Security audit
- [ ] Accessibility audit (WCAG 2.1 AA)

### Phase 12: Deployment & Launch (Week 27)
**Status:** 🔄 Planned

- [ ] Production environment setup
- [ ] Database migration to production
- [ ] Zapier flows configuration
- [ ] Dropbox folder structure creation
- [ ] Email templates deployment
- [ ] User training and documentation
- [ ] Soft launch (limited users)
- [ ] Full launch

### Phase 13: Post-Launch Enhancements (Ongoing)
**Status:** 🔄 Future

- [ ] Mobile app (React Native)
- [ ] Advanced caregiver-client matching algorithm
- [ ] Payroll integration
- [ ] Billing system
- [ ] Client portal
- [ ] Family portal (for client families)
- [ ] Caregiver mobile app features (shift check-in/out, GPS tracking)
- [ ] Video interview mode (full implementation)
- [ ] AI-powered chatbot for applicants
- [ ] Advanced analytics and predictive insights

---

## Success Metrics

### Recruiting Metrics
- Application completion rate > 80%
- Average time-to-complete < 20 minutes
- AI interview adoption rate > 60% (if implemented)
- Time-to-hire reduction by 50% (vs. manual process)
- Interview-to-hire conversion rate > 35%
- Background check turnaround < 3 business days

### System Performance
- Uptime > 99.5%
- Page load time < 2 seconds
- API response time < 500ms (p95)
- Audio latency < 500ms (if AI interview)

### Business Impact
- Increase caregiver hires by 30% in first 6 months
- Reduce recruiter time per applicant by 60%
- Achieve ROI within 12 months
- Reduce certification lapse rate to < 5%
- Reduce call-out rate by 20% (through better matching)

### User Satisfaction
- Applicant satisfaction score > 4.0/5.0
- Caregiver portal usage rate > 70% of active caregivers
- Admin user satisfaction > 4.5/5.0
- Client satisfaction (if surveyed) > 4.5/5.0

---

## Appendix

### A. Technology References

**Mocha Platform:**
- Cloudflare Workers: https://developers.cloudflare.com/workers/
- Cloudflare D1: https://developers.cloudflare.com/d1/
- Cloudflare R2: https://developers.cloudflare.com/r2/
- Hono Framework: https://hono.dev/

**Frontend:**
- React: https://react.dev/
- Vite: https://vitejs.dev/
- TypeScript: https://www.typescriptlang.org/
- Tailwind CSS: https://tailwindcss.com/
- React Router: https://reactrouter.com/
- Lucide Icons: https://lucide.dev/
- Recharts: https://recharts.org/

**Integrations:**
- Zapier: https://zapier.com/
- Dropbox API: https://www.dropbox.com/developers
- Google Calendar API: https://developers.google.com/calendar
- Resend: https://resend.com/
- Firecrawl: https://firecrawl.dev/

**AI (Optional):**
- Gemini API: https://ai.google.dev/
- Gemini Nano Banana: https://ai.google.dev/gemini-api/docs/models/gemini#gemini-nano

### B. Glossary

- **Angel:** AI avatar that conducts interactive interviews
- **Applicant:** Caregiver candidate using the recruitment portal
- **Caregiver:** Home health aide or companion providing care
- **Client:** Individual receiving in-home care services
- **Recruiter:** Staff member managing the hiring pipeline
- **Administrator:** Staff member with full system access
- **Scheduler:** Staff member coordinating caregiver assignments
- **Shift:** A scheduled period of care (start time to end time)
- **Funnel:** Multi-stage hiring process (Application → Hired)
- **Moving Forward:** Boolean indicating applicant passed initial screening
- **Session Recovery:** Restoring incomplete application from localStorage
- **Soft Delete:** Changing status to "deleted" instead of removing record
- **Background Check:** Verification of applicant's criminal, professional, and licensing history

### C. Contact & Support

**Development Team:**
- Built by: Mocha AI Assistant
- Platform: Mocha (https://mocha.app)

**Business Owner:**
- Organization: Visiting Angels (Greenville & Anderson, SC)
- Industry: Home Healthcare

**Questions or Issues:**
- For technical issues: Contact Mocha support
- For business questions: Contact Visiting Angels management

---

**Document Version:** 2.0  
**Last Updated:** January 2025  
**Status:** Living Document (will be updated as features are implemented)  
**Total Pages:** 80+  
**Total Words:** ~30,000  

---

## Document Change Log

**Version 2.0 (January 2025):**
- Initial comprehensive specification created
- Consolidated all project documentation
- Captured all implemented features
- Documented complete database architecture
- Outlined all planned modules and features
- Added implementation status indicators
- Included detailed API specifications
- Added security and compliance sections
- Created detailed implementation roadmap

---

**END OF SPECIFICATION**