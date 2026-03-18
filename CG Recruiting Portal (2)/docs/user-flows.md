# User Flows - Caregiver Recruiting Platform

## Overview
This document maps out all user flows through the caregiver recruiting platform, organized by user type and module.

---

## 1. CANDIDATE ACQUISITION FLOWS

### 1.1 Automated Job Board Scraping
**Trigger:** Scheduled daily (via external cron service)
**Flow:**
1. External cron service calls `/api/daily-scraping/run-now` with API key
2. System scrapes configured number of candidates from MyCNAJobs Resume Marketplace
3. For each candidate profile:
   - Extract name, location, certifications, skills, experience
   - Check for duplicates by name + location
   - Create candidate record with status "scraped"
   - Trigger "candidate_scraped" webhook to Zapier
4. Record scraping history (candidates found, views used, timestamp)
5. System tracks monthly view limit (350 views/month)

**Exit Points:**
- New candidates added to database
- Zapier receives candidate data for CRM sync
- Admin notified of daily scraping results

### 1.2 Manual Job Board Scraping
**User:** Administrator
**Entry:** Admin Dashboard → Job Board Scraping → MyCNAJobs Scraper
**Flow:**
1. Admin configures scrape parameters (max candidates, starting page)
2. Clicks "Start Scraping"
3. Real-time progress updates show candidates being scraped
4. System processes each candidate (same as automated flow)
5. Results summary displays (candidates found, duplicates skipped, errors)

**Exit Points:**
- Return to scraper page to run again
- View scraped candidates in Candidate Management

---

## 2. CANDIDATE NURTURE FLOWS

### 2.1 Automated Workflow Triggering
**Trigger:** Candidate status change
**Flow:**
1. Candidate status changes (e.g., scraped → CG-candidate)
2. System checks for workflows with matching trigger
3. Creates workflow_execution record with all steps
4. Scheduled worker processes executions every 15 minutes:
   - For each pending step, check if scheduled_for time has passed
   - Execute action (send email, send SMS, change status, wait)
   - Mark step complete and schedule next step
5. Workflow continues until all steps complete

**Example: "CG-Candidate Nurture" Workflow:**
- Day 0: Send welcome email
- Day 3: Send reminder email
- Day 7: Send follow-up email
- Day 10: Send SMS reminder
- Day 14: Change status to "cold_lead" if no response

**Exit Points:**
- Workflow completes successfully
- Candidate responds and moves to different status
- Workflow error logged and admin notified

### 2.2 Manual Email Campaigns
**User:** Administrator
**Entry:** Admin Dashboard → Email Templates → Create/Edit Template
**Flow:**
1. Admin uses drag-and-drop email builder:
   - Add blocks (heading, text, image, button, divider, columns, etc.)
   - Configure block settings (colors, fonts, alignment, links)
   - Preview on desktop/mobile
   - Export HTML for email service
2. Save template with name and description
3. Send test email to admin address
4. Use template in workflow or send manually to candidate segments

**Exit Points:**
- Template saved for future use
- Template assigned to workflow step
- Test email received and reviewed

---

## 3. CANDIDATE PORTAL FLOWS

### 3.1 Portal Access
**User:** Candidate (scraped or applicant)
**Entry:** Email link or direct URL to `/candidate`
**Flow:**
1. Candidate clicks personalized link from nurture email
2. Lands on Candidate Portal home page
3. Sees 8 sections customized to their journey stage:
   - Welcome Dashboard (personalized greeting, next steps)
   - Documents Center (upload required documents)
   - Knowledge Base (FAQs, guides, resources)
   - Support (contact information, help resources)
   - About Us (company information, culture, benefits)
   - Interview Scheduler (book interview time)
   - Training Portal (pre-hire training modules)
   - Communication Hub (message history, updates)

**Exit Points:**
- Navigate to any portal section
- Click "Apply Now" to start formal application
- Log out and return later via email link

### 3.2 Document Upload
**User:** Candidate
**Entry:** Candidate Portal → Documents Center
**Flow:**
1. View required documents list (certifications, background check, etc.)
2. Upload files via drag-and-drop or file picker
3. Files stored in R2 object storage
4. Document record created with metadata (name, type, upload date)
5. Admin notified of new document uploads
6. Status updated when all required documents submitted

**Exit Points:**
- Documents submitted and confirmed
- Return to portal home
- Proceed to next step in journey

### 3.3 Interview Scheduling
**User:** Candidate
**Entry:** Candidate Portal → Interview Scheduler
**Flow:**
1. View available interview time slots
2. Select preferred date and time
3. Provide contact phone number for interview
4. Confirm booking
5. System creates interview record with status "scheduled"
6. Sends confirmation email to candidate
7. Sends notification to admin/interviewer

**Exit Points:**
- Interview scheduled and confirmed
- Candidate receives calendar invite
- Admin sees interview on dashboard

---

## 4. APPLICATION FLOWS

### 4.1 Standard Application Form
**User:** Prospective applicant
**Entry:** Public website → "Apply Now" → Standard Mode
**Flow:**
1. Multi-step form with progress indicator:
   - Step 1: Personal Information (name, contact, SSN, DOB)
   - Step 2: Address (current + previous if < 3 years)
   - Step 3: Emergency Contact
   - Step 4: Certifications (CNA, CPR, First Aid, etc.)
   - Step 5: Skills Assessment (30+ skills across 4 categories)
   - Step 6: Work Preferences (shift, location, specialty)
   - Step 7: Employment History (last 3 jobs)
   - Step 8: Background Questions (criminal, driving record)
2. Form validation on each step
3. Save progress automatically
4. Review and submit
5. System creates applicant record
6. Triggers "application_submitted" webhook to Zapier
7. Sends confirmation email to applicant

**Exit Points:**
- Application submitted successfully
- Confirmation page with next steps
- Email confirmation received

### 4.2 Phone Interview Mode
**User:** Prospective applicant
**Entry:** Public website → "Apply Now" → Phone Interview OR Phone call initiated by admin
**Flow:**
1. **Initiation:**
   - Candidate requests phone interview via web form
   - Admin initiates outbound call from candidate management
   - System uses Twilio to place actual voice call
2. **AI Voice Interview (15-20 minutes):**
   - AI recruiter "Sarah" (Polly.Joanna-Neural voice) conducts interview
   - 22 compound questions covering all 111 application fields:
     - Personal info (name, contact, DOB, referral)
     - Current and previous addresses
     - SC/NY residency verification
     - Emergency contact (name, phone, relationship)
     - Transportation and desired pay
     - Education, years of experience
     - Up to 4 certifications (type, state, active/expired)
     - Special training or workshops
     - 27 caregiving skills rated 0-5 (bathing, feeding, transferring, Hoyer lift, medication reminders, dementia care, etc.)
     - Caregiver category preference (companion, personal, total care)
     - Work restrictions (pets, smoking, conditions)
     - TB test status and ADA accommodations
     - Two previous employers with full details (company, position, dates, pay, supervisor contact)
     - Criminal history and background check consent
     - Work authorization
   - Twilio speech recognition captures responses
   - Questions grouped logically to flow conversationally
3. **Recording & Transcription:**
   - Call recorded in dual-channel format
   - Recording automatically uploaded to Dropbox: `/Shared/Caregivers/{firstname}-{lastname}/Interview1/`
   - Transcription requested from Twilio (60+ seconds processing time)
   - Transcript uploaded to Dropbox when complete
4. **Data Processing:**
   - Immediate parsing of responses using intelligent parsers:
     - Extract names, phone numbers, emails, dates
     - Parse addresses into street/city/state/zip
     - Identify certifications and states
     - Convert skill ratings to 0-5 numeric scale
     - Extract work history details
     - Parse yes/no answers and complex compound responses
   - Creates applicant record with all 111 fields populated
5. **Webhooks (3 separate events):**
   - `phone_interview_completed` - Immediate after call ends with full application data
   - `documents_uploaded` - If/when candidate submits documents later
   - `phone_interview_transcript_ready` - When transcription completes (60+ seconds after call)
6. **Confirmation:**
   - Sarah thanks candidate and explains next steps
   - SMS sent with document upload link
   - Admin notification of new applicant

**Exit Points:**
- Interview completed, application record created
- Recording and transcript stored in Dropbox
- Candidate receives SMS with next steps
- Admin can review full interview and transcript

### 4.3 Interactive Avatar Video Interview Mode
**User:** Prospective applicant
**Entry:** Public website → "Apply Now" → Interactive Video (Avatar)
**Flow:**
1. **Pre-Interview Briefing:**
   - Instructions screen explains voice interaction
   - Web Speech API enabled for voice input
   - Auto-submit after 2 seconds of silence
   - Camera and microphone permissions requested
2. **AI-Powered Video Interview (OpenAI GPT-4o):**
   - HeyGen avatar "Sarah" appears as virtual recruiter
   - Natural, conversational interview (not scripted questions)
   - Candidate speaks responses aloud
   - System captures audio and converts to text via Web Speech API
   - OpenAI processes conversation with context awareness
3. **Intelligent Context Tracking:**
   - **Comprehensive Data Collection:**
     - Years of experience with automatic categorization (entry/intermediate/experienced/veteran)
     - All certifications mentioned (CNA, CPR, BLS, First Aid, Medication Admin, HHA, Hospice)
     - Recently obtained certifications flagged separately
     - Specialty areas with skill levels (dementia/memory care, hospice, stroke recovery, diabetic care, mobility assistance, feeding tubes, catheters, wound care, Parkinson's, mental health, veterans care)
     - Previous employers and career timeline
     - Career advancement indicators (promotions, leadership roles)
     - Specific skills and techniques (Hoyer lifts, transferring, bathing, feeding, medication management, vital signs, toileting, grooming)
     - Work settings experience (nursing homes, assisted living, home care, hospitals, memory care units)
     - Preferences and deal-breakers
     - Challenge examples and problem-solving stories
   - **AI Conversation Enhancements:**
     - Context summary injected before each AI response
     - Avoids re-asking for information already provided
     - Makes intelligent connections between answers
     - References previous responses naturally ("You mentioned earlier...")
     - Asks deeper follow-up questions based on experience level
     - Adapts questioning to candidate's background
     - Higher temperature (0.8) for natural, varied responses
     - Presence penalty to encourage diverse questions
     - Tracks current interview phase (certifications, skills, work history, availability, compensation)
4. **Visual Feedback During Interview:**
   - Animated glow rings when avatar is speaking
   - Pulsing green border when listening to candidate
   - Yellow thinking indicator during AI processing
   - Gradient conversation bubbles with slide-in animations
   - Audio level visualization bars
   - Speaking badge on user video feed
5. **Interview Recording (Optional):**
   - Full video conversation recorded
   - Saved to Dropbox automatically
   - Organized by candidate name
6. **Data Processing:**
   - AI conversation history analyzed
   - Responses mapped to application fields
   - Creates applicant record with extracted data
7. **Post-Interview:**
   - Triggers webhook to Zapier with application data
   - Sends confirmation email/SMS
   - Provides next steps and document upload link

**Exit Points:**
- Video interview completed
- Application data extracted and saved
- Recording stored in Dropbox
- Confirmation received with next steps

---

## 5. ADMIN MANAGEMENT FLOWS

### 5.1 Candidate Management
**User:** Administrator
**Entry:** Admin Dashboard → Candidate Management
**Flow:**
1. View all candidates in table with filters:
   - Filter by status, source, certifications, location
   - Search by name, email, phone
   - Sort by any column
2. Click candidate to view detailed profile:
   - Personal information
   - Skills and certifications
   - Work history and preferences
   - Application timeline
   - Communication history
3. Take actions:
   - Change status (triggers workflows)
   - Add notes
   - Send email or SMS
   - Schedule interview
   - Move to different pipeline stage

**Exit Points:**
- Return to candidate list
- View related documents
- Initiate communication

### 5.2 Applicant Review
**User:** Administrator
**Entry:** Admin Dashboard → Applicant Management
**Flow:**
1. View all applicants (those who completed formal application)
2. Filter by status, application mode, date range
3. Review application details:
   - Complete form responses
   - Skills assessment scores
   - Background check status
   - Document uploads
4. Make hiring decision:
   - Move to "interview_scheduled"
   - Move to "offer_extended"
   - Move to "hired"
   - Move to "rejected"
5. Each status change triggers appropriate workflow

**Exit Points:**
- Applicant status updated
- Workflow emails sent
- Return to applicant list

### 5.3 Interview Management
**User:** Administrator
**Entry:** Admin Dashboard → Interview Management
**Flow:**
1. View all scheduled interviews in calendar view
2. Click interview to see details:
   - Candidate information
   - Scheduled time and location
   - Interview type (phone, in-person, video)
   - Interviewer assigned
3. Take actions:
   - Send reminder email to candidate
   - Reschedule interview
   - Mark as completed
   - Add interview notes
   - Move to next status (offer/reject)

**Exit Points:**
- Interview updated
- Candidate notified
- Return to interview list

### 5.4 Bulk Data Import
**User:** Administrator
**Entry:** Admin Dashboard → Data Import
**Flow:**
1. Download CSV template for desired entity type:
   - Candidates
   - Applicants
   - Employees
   - Caregivers
2. Fill template with data
3. Upload CSV file
4. System validates data:
   - Check required fields
   - Validate data types
   - Check for duplicates
5. Preview import results (success count, error count)
6. Confirm import
7. Records created in database
8. Import history logged

**Exit Points:**
- Data imported successfully
- Error report generated if issues
- Return to import page for another import

### 5.5 Workflow Configuration
**User:** Administrator
**Entry:** Admin Dashboard → Workflow Management
**Flow:**
1. View all active workflows
2. Create new workflow:
   - Choose trigger (status change, date-based, manual)
   - Add steps (email, SMS, status change, wait delay)
   - Configure each step (template, delay, conditions)
   - Set branch conditions (if/then logic)
3. Test workflow with sample data
4. Activate workflow
5. Monitor execution history and success rates

**Exit Points:**
- Workflow saved and activated
- Test results reviewed
- Return to workflow list

### 5.6 Daily Scraping Configuration
**User:** Administrator
**Entry:** Admin Dashboard → Daily Scraping
**Flow:**
1. View current configuration:
   - Enabled/disabled status
   - Daily candidate limit
   - Job board selection
   - Last run timestamp
2. Adjust settings:
   - Change daily limit (max 12 for monthly budget)
   - Enable/disable automation
   - Set scraping schedule preferences
3. View scraping history:
   - Date, candidates found, views used
   - Success/error status
   - Monthly view budget remaining
4. Manually trigger scraping for testing

**Exit Points:**
- Configuration saved
- Scraping activated
- Return to dashboard

---

## 6. JOB POSTING FLOWS

### 6.1 Create Job Posting
**User:** Administrator
**Entry:** Admin Dashboard → Job Management → Create Job
**Flow:**
1. Fill job details:
   - Title, description, requirements
   - Location (city, state, zip)
   - Pay range (min/max hourly rate)
   - Shift type, schedule, benefits
   - Experience level, certifications required
2. Select job boards for posting:
   - MyCNAJobs (requires employer credentials)
   - Indeed
   - LinkedIn
   - CareerBuilder
3. AI optimizes job description for each board
4. Preview optimized versions
5. Publish to selected boards
6. System tracks posting status and expiration (30 days)

**Exit Points:**
- Job posted to multiple boards
- Tracking URLs generated
- Return to job list

### 6.2 Manage Active Postings
**User:** Administrator
**Entry:** Admin Dashboard → Job Management → Active Postings
**Flow:**
1. View all active job postings
2. Filter by board, location, status
3. Track application metrics:
   - Views, clicks, applications
   - Source attribution
   - Conversion rates
4. Edit or renew postings approaching expiration
5. Close postings when position filled

**Exit Points:**
- Postings updated
- Metrics reviewed
- Return to dashboard

---

## 7. COMMUNICATION FLOWS

### 7.1 Email Communication
**User:** Administrator
**Entry:** Candidate profile → Send Email
**Flow:**
1. Select email template or compose custom
2. Personalize with candidate data (name, status, etc.)
3. Preview email
4. Send immediately or schedule
5. Email logged in communication history
6. Candidate receives email
7. System tracks opens and clicks

**Exit Points:**
- Email sent successfully
- Delivery confirmed
- Return to candidate profile

### 7.2 SMS Communication
**User:** Administrator
**Entry:** Candidate profile → Send SMS
**Flow:**
1. Select from 25 pre-built SMS templates:
   - Welcome messages
   - Interview reminders
   - Follow-ups
   - Status updates
2. Personalize message
3. Preview and send
4. SMS logged in communication history
5. Candidate receives text

**Exit Points:**
- SMS delivered
- Return to candidate profile

---

## 8. REPORTING & ANALYTICS FLOWS

### 8.1 Dashboard Overview
**User:** Administrator
**Entry:** Admin Dashboard → Home
**Flow:**
1. View key metrics:
   - Total candidates (by source and status)
   - Active workflows and execution status
   - Recent applications
   - Upcoming interviews
   - Scraping budget and usage
2. Quick action buttons:
   - Scrape new candidates
   - Send bulk email
   - Create job posting
   - Import data

**Exit Points:**
- Click metric to drill down
- Take quick action
- Navigate to specific module

### 8.2 Export Data
**User:** Administrator
**Entry:** Candidate Management → Export
**Flow:**
1. Apply filters to select candidates
2. Choose export format (CSV, JSON)
3. Download file with normalized data:
   - Proper CSV formatting
   - Multi-value fields (semicolon-separated)
   - Boolean flags for certifications
   - Cleaned and validated data
4. Use export for:
   - CRM import
   - Reporting
   - Data analysis
   - Compliance documentation

**Exit Points:**
- File downloaded
- Data ready for external use

---

## 9. SYSTEM HEALTH & MONITORING FLOWS

### 9.1 Health Monitoring Dashboard
**User:** Administrator
**Entry:** Admin Dashboard → System Health
**Flow:**
1. View real-time health status:
   - Database connectivity
   - API integrations (Firecrawl, OpenAI, MyCNAJobs)
   - Email service status
   - Storage availability
2. Review health check history:
   - Timestamp, component, status, latency
   - Error messages and stack traces
3. View active alerts:
   - Failed health checks
   - Performance degradation
   - Service outages
4. Configure email alerts:
   - Set threshold for alerts
   - Add notification recipients
   - Enable/disable alerts

**Exit Points:**
- Health status reviewed
- Alerts configured
- Issues identified for resolution

### 9.2 Webhook Management
**User:** Administrator
**Entry:** Settings → Webhooks
**Flow:**
1. View all webhook configurations
2. Add new webhook:
   - Select event type (application_submitted, candidate_scraped, etc.)
   - Enter Zapier URL
   - Enable/disable
3. Test webhook with sample payload
4. View delivery history and success rates
5. Debug failed deliveries

**Exit Points:**
- Webhook configured
- Test successful
- Integration verified

---

## 10. DATA INTEGRATION FLOWS

### 10.1 Zapier Integration
**Trigger:** System events (application submitted, candidate scraped)
**Flow:**
1. Event occurs in system (application, scraping, etc.)
2. System triggers webhook with complete payload:
   - Event type
   - Timestamp
   - Full entity data (candidate, applicant, etc.)
3. Zapier receives webhook
4. Zapier routes to connected apps:
   - CRM (Salesforce, HubSpot, etc.)
   - Email marketing (Mailchimp, etc.)
   - Spreadsheets (Google Sheets, Airtable)
   - Communication tools (Slack, Teams)
5. Data synced across platforms

**Exit Points:**
- Data available in all connected systems
- Real-time synchronization maintained

---

## CROSS-CUTTING FLOWS

### Tagging System
**Used Throughout:** Candidate and applicant management
**Flow:**
1. Admin creates custom tags (e.g., "Spanish speaker", "Night shift only")
2. Assign tags to candidates/applicants
3. Filter and segment by tags
4. Use tags in workflow conditions
5. Export tagged cohorts

### Status Management
**Used Throughout:** All candidate/applicant workflows
**Flow:**
1. Status changes trigger workflows automatically
2. Status history tracked for compliance
3. Custom statuses configured per organization
4. Status-based permissions and visibility

### Communication History
**Used Throughout:** All candidate touchpoints
**Flow:**
1. Every email, SMS, and note logged automatically
2. View complete timeline on candidate profile
3. Track engagement (opens, clicks, responses)
4. Search communication history
5. Export for compliance documentation
