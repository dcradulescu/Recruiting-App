# System Architecture - Caregiver Recruiting Platform

## Overview
This document details the technical architecture and infrastructure requirements for the caregiver recruiting platform.

---

## 1. HOSTING & RUNTIME ENVIRONMENT

### Platform
**Cloudflare Workers**
- Serverless edge computing platform
- Global CDN with 300+ locations worldwide
- Automatic scaling (0 to millions of requests)
- Sub-50ms cold starts
- Request-based pricing

### Runtime
**JavaScript/TypeScript on V8**
- Modern JavaScript ES2022+ features
- TypeScript for type safety
- No Node.js runtime (Workers API instead)

---

## 2. FRONTEND ARCHITECTURE

### Framework Stack
**React 18 + Vite + React Router**
- Component-based UI architecture
- Single-page application (SPA)
- Client-side routing with React Router v6
- Hot module replacement for development
- Production build optimization

### UI Components
**shadcn/ui + Radix UI + Tailwind CSS**
- Component library: shadcn/ui (customizable, composable)
- Primitives: Radix UI (accessible, unstyled)
- Styling: Tailwind CSS utility classes
- Icons: Lucide React
- Fonts: Inter (pre-loaded), Google Fonts (dynamic)

### State Management
**React Hooks + Context API**
- Local state: useState, useReducer
- Shared state: Context providers
- Side effects: useEffect
- Custom hooks in `src/react-app/hooks/`

### Component Organization
```
src/react-app/
├── components/       # Reusable UI components
│   ├── ui/          # shadcn/ui base components
│   └── *.tsx        # Custom composed components
├── pages/           # Route-level page components
├── hooks/           # Custom React hooks
└── App.tsx          # Root component with routing
```

### Build Process
**Vite**
- Development server on localhost:5173
- Fast HMR (hot module replacement)
- Tree-shaking and code splitting
- CSS processing with PostCSS
- Asset optimization and bundling

---

## 3. BACKEND ARCHITECTURE

### API Framework
**Hono**
- Lightweight web framework for Cloudflare Workers
- Express-like API with better performance
- Type-safe route handlers
- Middleware support (CORS, auth, logging)
- Built-in JSON parsing and validation

### Route Organization
```
src/worker/
├── index.ts         # Main worker entry point
├── routes/          # Route handlers by module
│   ├── admin.ts
│   ├── applications.ts
│   ├── candidates.ts
│   ├── interviews.ts
│   ├── jobs.ts
│   ├── workflows.ts
│   ├── daily-scraping.ts
│   └── ...
├── services/        # Business logic layer
│   ├── workflow-engine.ts
│   ├── daily-scraper.ts
│   ├── email-helper.ts
│   └── ...
└── types.ts         # TypeScript type definitions
```

### Scheduled Jobs
**Cloudflare Cron Triggers + External Cron Services**
- Workflow execution: Every 15 minutes (scheduled worker)
- Health monitoring: Every 5 minutes (scheduled worker)
- Daily scraping: Once per day (external cron → API endpoint)
- Note: Mocha locks wrangler.json, so scheduled workers are defined but cron triggers require external HTTP calls for reliability

---

## 4. DATABASE ARCHITECTURE

### Database
**Cloudflare D1 (SQLite)**
- Serverless SQL database
- Global replication
- Strong consistency within region
- Automatic backups
- SQL-based with SQLite syntax

### Schema Design
**71 Tables Across 9 Functional Areas:**

#### Core Candidate Data
- `candidates` - Scraped and imported candidates
- `applicants` - Formal application submissions
- `employees` - Hired staff
- `caregivers` - Active caregivers

#### Application Processing
- `applications` - Application form submissions (all 111 fields)
- `application_addresses` - Current and previous addresses
- `application_certifications` - Certification details
- `application_emergency_contacts` - Emergency contact info
- `application_employment_history` - Work history
- `application_skills` - Skills assessments
- `phone_interview_requests` - Requested phone interviews
- Phone interview fields in `applications`:
  - `recording_url` - Twilio call recording URL
  - `transcript_url` - Twilio transcription URL
  - `dropbox_recording_url` - Dropbox storage URL for recording
  - `dropbox_transcript_url` - Dropbox storage URL for transcript
  - `call_sid` - Twilio call identifier
  - `call_duration` - Interview duration in seconds
  - `application_mode` - 'standard', 'phone', or 'avatar'

#### Workflow Automation
- `workflows` - Workflow templates
- `workflow_steps` - Individual workflow actions
- `workflow_executions` - Active workflow runs
- `workflow_conditions` - Branching logic
- `workflow_branches` - Conditional paths
- `workflow_errors` - Error tracking

#### Communication
- `email_templates` - Email template storage
- `sms_templates` - SMS message templates
- `email_blocks` - Email builder components
- `email_test_sends` - Test email tracking
- `communication_history` - All sent messages

#### Interview Management
- `interviews` - Scheduled interviews
- `interview_feedback` - Post-interview notes
- `interview_types` - Interview formats

#### Job Posting
- `jobs` - Job listings
- `job_boards` - Integrated job boards
- `job_postings` - Multi-board posting tracking

#### Scraping & Import
- `daily_scraping_config` - Daily scraping settings
- `daily_scraping_history` - Scraping run logs
- `bulk_imports` - CSV import tracking

#### System Management
- `health_check_results` - System health monitoring
- `health_alerts` - Alert history
- `health_monitoring_config` - Monitoring settings
- `webhooks` - Webhook configurations
- `candidate_tags` - Custom tags
- `candidate_tag_assignments` - Tag relationships

### Schema Conventions
**Column Standards:**
- `id` - INTEGER PRIMARY KEY AUTOINCREMENT
- `created_at` - TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- `updated_at` - TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- Boolean fields: `is_*` or `has_*` prefix
- Date fields: `*_at` (with time) or `*_date` (date only)

**Migrations:**
- Immutable - once created, cannot be edited
- Must include both `up_sql` and `down_sql`
- No transactions, foreign keys, or check constraints
- Simple column types (TEXT, INTEGER, REAL, BOOLEAN, DATETIME, DATE)

### Data Environments
**Development vs. Production:**
- Separate databases for dev and prod
- Migrations run automatically in both environments
- Data does NOT transfer when publishing
- Use application code (TypeScript data files) for static content
- Use database only for dynamic runtime data

---

## 5. FILE STORAGE

### **CRITICAL PROJECT RULE: ALL FILES TO DROPBOX + ZAPIER**

**Universal File Handling Policy:**
Every file related to an applicant/candidate—whether user-uploaded or system-generated—MUST:
1. ✅ Be uploaded to Dropbox in the candidate's folder
2. ✅ Have the Dropbox URL included in the Zapier webhook payload
3. ✅ Use normalized naming: `{Lastname}-{Firstname}_DocumentType.extension`

**File Types Covered:**
- **User Uploads**: Resumes, Driver's Licenses, SSN Cards, Bank Statements, Rent/Utilities, Pay Stubs
- **Generated PDFs**: Application summaries
- **Audio**: Phone interview recordings (.mp3)
- **Video**: Avatar interview recordings (.webm)
- **Transcripts**: Phone interview transcripts (.txt)
- **JSON**: Complete application data exports (.json)
- **Any future file type** related to candidates

**Folder Structure:**
```
/Shared/Caregivers/{Lastname}-{Firstname}/
├── {Lastname}-{Firstname}_Application.pdf
├── {Lastname}-{Firstname}_Resume.pdf
├── {Lastname}-{Firstname}_DriversLicense.jpg
├── {Lastname}-{Firstname}_SSNCard.jpg
├── {Lastname}-{Firstname}_BankStatements.pdf
├── {Lastname}-{Firstname}_RentUtilities.pdf
├── {Lastname}-{Firstname}_PayStubs.pdf
├── {Lastname}-{Firstname}_PhoneInterview.mp3
├── {Lastname}-{Firstname}_PhoneInterview_Transcript.txt
├── {Lastname}-{Firstname}_AvatarInterview.webm
└── JSON_{Lastname}-{Firstname}_Application.json
```

**Implementation Requirements:**
- All file upload endpoints MUST use `uploadToDropbox()` or `uploadTextToDropbox()`
- All webhook payloads MUST include `dropbox{FileType}Url` fields
- No file should exist in R2 without also being in Dropbox
- Dropbox is the source of truth for all candidate files

### Object Storage
**Cloudflare R2**
- S3-compatible object storage
- No egress fees
- Global distribution
- Accessed via R2_BUCKET binding
- **Note**: R2 used for temporary storage, Dropbox is permanent archive

**Storage Types:**
1. **App Assets** (Mocha-managed)
   - Uploaded via Mocha UI (Settings → Assets)
   - Persists across dev and prod
   - Full URLs provided
   - Used for: logos, hero images, static content

2. **Candidate Files** (Dropbox - PRIMARY)
   - ALL candidate-related files
   - Permanent storage and archival
   - Team-accessible via Dropbox interface
   - Organized by candidate name

3. **Temporary R2 Storage** (Optional/Legacy)
   - May be used for initial uploads
   - Must always sync to Dropbox
   - Dropbox URLs are authoritative

---

## 6. EXTERNAL INTEGRATIONS

### Job Board Scraping
**Firecrawl API**
- Web scraping and crawling service
- Headless browser automation
- JavaScript rendering
- Rate limiting: 350 views/month
- Authentication support for protected sites

**MyCNAJobs Integration:**
- Login automation with credentials
- Resume marketplace scraping
- Profile data extraction
- Pagination handling
- Deduplication by name + location

**Required Secret:**
- `FIRECRAWL_API_KEY`

### AI Services
**OpenAI API**
- Model: GPT-4o for multiple AI-powered features
- Use cases:
  - **Avatar Interview Conversations:** Natural, context-aware dialogue with candidates
  - **Job Posting Optimization:** Optimized descriptions per job board
  - **Content Generation:** Email templates, SMS messages
  - **Data Extraction:** Parsing scraped profiles and interview responses

**Avatar Interview AI Features:**
- Natural conversation flow (not scripted questions)
- Intelligent context tracking across entire conversation
- Experience-level adaptation (entry/intermediate/experienced/veteran)
- Smart follow-up questions based on previous answers
- Specialty area detection and probing
- Career progression analysis
- Skill-level assessment through conversation
- Temperature: 0.8 for varied, natural responses
- Presence penalty: 0.6 to encourage diverse questioning
- Max tokens: 250 for comprehensive responses

**Required Secret:**
- `OPENAI_API_KEY`

### Telephony & Voice Services
**Twilio API**
- Voice calls with AI speech recognition
- Enhanced speech model for phone interviews
- Dual-channel call recording
- Automatic transcription service
- SMS messaging for notifications
- Webhooks for call status and recording callbacks

**Features:**
- Outbound calls initiated by admin
- TwiML flow control for structured interviews
- Speech-to-text with Polly.Joanna-Neural voice
- Recording status callbacks
- Call duration tracking

**Required Secrets:**
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_PHONE_NUMBER`

### Cloud Storage Integration
**Dropbox API**
- Interview recording storage
- Transcript storage
- Organized folder structure: `/Shared/Caregivers/{firstname}-{lastname}/Interview1/`
- Permanent archive of candidate interviews
- Accessible by recruiting team

**Required Secret:**
- `DROPBOX_ACCESS_TOKEN`

### Image Generation
**Gemini Nano Banana**
- AI image generation
- Text-to-image from prompts
- Aspect ratio options (1:1, 16:9, etc.)
- PNG output only
- Integrated via `generate_image` tool

### Voice Interview Processing
**Phone Interview - Intelligent Response Parsing:**
- Compound question parsing for conversational flow
- Multiple specialized parsers:
  - `parseContactInfo` - Extract phone, email, DOB from single response
  - `parseAddress` - Parse street/city/state/zip from natural language
  - `parseResidency` - SC/NY residency yes/no extraction
  - `parseEmergencyContact` - Name, phone, relationship parsing
  - `parseTransportAndPay` - Vehicle ownership and pay rate
  - `parseEducationExperienceCerts` - Education level, years, up to 4 certs with state/status
  - `parseSkillRatings` - Extract 0-5 ratings from grouped responses
  - `parseCaregiverPreferences` - Category, housekeeping, restrictions
  - `parseTBAndAccommodations` - TB test and ADA needs
  - `parseWorkHistory` - Company, position, dates, pay, supervisor
  - `parseCriminalHistory` - Conviction details with context
  - `parseCitizenshipAndConsent` - Work authorization and background check consent

**Phone Interview Structure:**
- 22 compound questions covering 111 application fields
- Questions grouped logically for natural conversation
- 15-20 minute average interview duration
- Covers all fields from standard application form

**Avatar Interview - AI Context Tracking:**
- Real-time conversation analysis and memory
- Comprehensive data extraction patterns:
  - **Experience Tracking:**
    - Years of experience with numeric extraction
    - Automatic categorization (entry < 1yr, intermediate 1-3yr, experienced 3-5yr, veteran 5+yr)
  - **Certification Detection:**
    - Pattern matching for CNA, CPR, BLS, First Aid, Medication Administration, HHA, Hospice
    - Tracks when certifications were recently obtained vs. long-held
  - **Specialty Recognition:**
    - Dementia/Memory Care, Hospice/End-of-Life, Stroke Recovery, Diabetic Care
    - Mobility Assistance, Feeding Tube Care, Catheter Care, Wound Care
    - Parkinson's Care, Mental Health/Behavioral, Veterans Care
    - Each specialty tagged with skill level (high/medium)
  - **Career Progression:**
    - Previous employer extraction from natural language
    - Promotion and advancement detection
    - Leadership role identification
  - **Skills Inventory:**
    - Hoyer Lift Operation, Safe Transferring, Bathing Assistance
    - Feeding/Nutrition, Medication Management, Vital Signs Monitoring
    - Toileting/Incontinence Care, Personal Hygiene
  - **Preferences & Deal-Breakers:**
    - Extract candidate preferences from "prefer," "like to," "enjoy" statements
    - Identify avoidances from "avoid," "don't like," "not comfortable" statements
  - **Work Settings:**
    - Nursing Home, Assisted Living, Home Care, Hospital, Memory Care Unit
  - **Challenge Examples:**
    - Captures difficult situations and problem-solving stories
    - Tracks context for behavioral interview insights
- **Context-Aware Response Generation:**
  - Builds summary of all collected data
  - Injects context into AI system prompts
  - Enables intelligent follow-ups without repetition
  - Natural referencing of previous answers
  - Adaptive questioning based on experience level
  - Current phase tracking (certifications → skills → work history → availability → compensation)
- **Conversation Session Management:**
  - Maintains message history with role tracking (user/assistant/system)
  - Persistent session data across conversation
  - Context summary updated after each exchange
  - Session ID tied to applicant record

### Email Service
**Mocha Email Service**
- Built-in transactional email
- Accessed via `emails-service` binding
- Environment limitation: Dev server can't access binding
- Production-ready when deployed
- Use email-helper.ts for graceful degradation

### Authentication
**Mocha Users Service**
- Built-in user authentication
- OAuth-style integration
- Environment variables:
  - `MOCHA_USERS_SERVICE_API_URL`
  - `MOCHA_USERS_SERVICE_API_KEY`
- See `skill: auth` documentation for implementation

### Webhooks
**Zapier Integration**
- Event-driven data sync
- Supported events:
  - `application_submitted` - New application (standard form)
  - `candidate_scraped` - New candidate from scraping
  - `phone_interview_completed` - Phone interview finished (immediate)
  - `documents_uploaded` - Documents submitted post-interview
  - `phone_interview_transcript_ready` - Transcript available (60+ seconds after call)
- Payload: Complete entity data (JSON)
- Configured via admin UI (Settings → Webhooks)
- Multiple webhooks per event for different workflows

---

## 7. SECRETS MANAGEMENT

### Cloudflare Secrets
**Platform-injected:**
- `MOCHA_USERS_SERVICE_API_URL` - Auth service URL
- `MOCHA_USERS_SERVICE_API_KEY` - Auth API key

**User-configured:**
- `FIRECRAWL_API_KEY` - Job board scraping
- `OPENAI_API_KEY` - AI services
- `MYCNAJOBS_EMAIL` - MyCNAJobs login
- `MYCNAJOBS_PASSWORD` - MyCNAJobs password
- `CRON_API_KEY` - External cron authentication
- `MYCNAJOBS_LOGIN_URL` - Login endpoint
- `MYCNAJOBS_SEARCH_URL` - Search page URL
- `MYCNAJOBS_PROFILE_URL_EXAMPLE` - Profile URL pattern
- `MYCNAJOBS_JOBBOARD_NAME` - Board identifier
- `TWILIO_ACCOUNT_SID` - Twilio account ID
- `TWILIO_AUTH_TOKEN` - Twilio authentication token
- `TWILIO_PHONE_NUMBER` - Twilio phone number for calls/SMS
- `DROPBOX_ACCESS_TOKEN` - Dropbox API access token

**Access Pattern:**
- Backend only (never exposed to frontend)
- Available on `env` object in worker
- TypeScript typed in `env.d.ts`

---

## 8. SECURITY ARCHITECTURE

### Authentication & Authorization
**User Authentication:**
- Mocha Users Service integration
- OAuth-style token flow
- Session management
- Protected routes

**API Security:**
- CRON_API_KEY for scheduled endpoint access
- Webhook signature verification (optional)
- Rate limiting on sensitive endpoints
- Input validation with Zod schemas

### Data Protection
**Sensitive Data:**
- SSN encrypted at rest
- Background check data protected
- Document access controls
- PII handling compliance

**CORS:**
- Configured in Hono middleware
- Restricted origins for admin endpoints
- Permissive for public endpoints

---

## 9. PERFORMANCE OPTIMIZATION

### Edge Computing
**Cloudflare Global Network:**
- 300+ data centers worldwide
- Requests routed to nearest edge
- Database queries cached at edge
- Static assets served from CDN

### Frontend Optimization
**Build Optimizations:**
- Code splitting by route
- Tree shaking unused code
- CSS purging with Tailwind
- Asset compression
- Lazy loading for heavy components

**Runtime Performance:**
- Virtual scrolling for large lists
- Debounced search inputs
- Optimistic UI updates
- Cached API responses

### Database Performance
**Query Optimization:**
- Indexes on frequently queried columns
- Batch operations for bulk actions
- Pagination for large result sets
- Prepared statements for security

**Schema Design:**
- Denormalized data where appropriate
- JSON columns for flexible data
- Efficient join patterns

---

## 10. MONITORING & OBSERVABILITY

### Health Monitoring
**Automated Health Checks:**
- Database connectivity
- External API availability (Firecrawl, OpenAI)
- Email service status
- Storage availability
- Runs every 5 minutes

**Alert System:**
- Email notifications for failures
- Alert thresholds configurable
- Error logging and stack traces
- Admin dashboard for health status

### Error Handling
**Workflow Error Tracking:**
- `workflow_errors` table
- Email alerts to admin
- Retry logic for transient failures
- Error context and debugging info

**Application Errors:**
- Console logging in development
- Structured error responses
- User-friendly error messages
- Stack trace preservation

---

## 11. DEVELOPMENT WORKFLOW

### Local Development
**Mocha Development Environment:**
- Vite dev server on localhost:5173
- Hot module replacement
- Live reload on file changes
- Development database (separate from prod)

**Debugging:**
- Browser DevTools for frontend
- Console logging for backend
- `read_logs` tool for worker logs
- Health monitoring dashboard

### Version Control
**Mocha Versioning:**
- Automatic version history
- Restore previous versions
- Compare versions side-by-side
- No Git required (Mocha manages versions)

### Deployment
**Publishing:**
1. Click "Publish" in Mocha UI
2. Code deployed to Cloudflare Workers
3. Migrations run on production database
4. Assets synced to production
5. Zero-downtime deployment

**Environments:**
- Development: Local Vite server + dev database
- Production: Cloudflare Workers + prod database
- Staging: Not available (dev-to-prod only)

---

## 12. SCALABILITY CONSIDERATIONS

### Current Capacity
**Scraping:**
- 350 MyCNAJobs views per month
- 12 candidates per day (sustainable)
- Configurable daily limits

**Workflows:**
- 15-minute processing interval
- Handles hundreds of concurrent workflows
- Email/SMS rate limits apply

**Database:**
- D1 scales automatically
- 100K reads/day (free tier)
- 1M reads/day (paid tier)

### Growth Path
**Scaling Strategies:**
1. **Horizontal:**
   - Workers scale automatically
   - No infrastructure changes needed

2. **Database:**
   - Upgrade D1 plan for higher limits
   - Add read replicas if needed

3. **External Services:**
   - Increase Firecrawl plan for more views
   - OpenAI usage scales with API calls

4. **Storage:**
   - R2 has no capacity limits
   - Pay for usage only

---

## 13. INFRASTRUCTURE REQUIREMENTS

### Minimum Requirements
**Cloudflare Account:**
- Free tier supports development
- Workers included in free tier
- D1 database (free tier: 100K reads/day)
- R2 storage (10 GB free per month)

**External Services:**
- Firecrawl API account ($0-$99/month based on usage)
- OpenAI API account (pay-per-use)
- MyCNAJobs employer account (varies by plan)
- External cron service (free options available: EasyCron, Cron-job.org)

### Recommended Production Setup
**Cloudflare:**
- Workers Paid plan ($5/month)
- D1 paid tier for higher limits
- R2 storage (pay for usage)

**Monitoring:**
- Email alerts enabled
- Health monitoring active
- Webhook delivery tracking

**Backup:**
- Mocha version history
- D1 automatic backups
- Export critical data to external storage

---

## 14. TECHNICAL STACK SUMMARY

```
Frontend:
├── React 18 (UI framework)
├── TypeScript (type safety)
├── Vite (build tool)
├── React Router v6 (routing)
├── shadcn/ui (component library)
├── Radix UI (primitives)
├── Tailwind CSS (styling)
├── Lucide React (icons)
└── Recharts (data visualization)

Backend:
├── Cloudflare Workers (runtime)
├── Hono (web framework)
├── TypeScript (language)
└── Zod (validation)

Database:
└── Cloudflare D1 (SQLite)

Storage:
├── Cloudflare R2 (object storage)
├── Mocha Assets (static files)
└── Dropbox (interview recordings)

External Services:
├── Firecrawl (web scraping)
├── OpenAI GPT-4o (AI)
├── Gemini Nano Banana (image generation)
├── Mocha Email Service (transactional email)
├── Mocha Users Service (authentication)
├── Twilio (voice calls, SMS, recordings, transcription)
├── Dropbox (file storage and archival)
└── Zapier (data integration)

Infrastructure:
├── Cloudflare Edge Network (CDN)
├── External Cron Service (scheduled tasks)
└── Mocha Platform (hosting and management)
```

---

## 15. DATA FLOW ARCHITECTURE

### Typical Request Flow
```
1. User Request
   ↓
2. Cloudflare Edge (nearest data center)
   ↓
3. Cloudflare Worker (backend processing)
   ├→ D1 Database (data queries)
   ├→ R2 Storage (file operations)
   ├→ External APIs (Firecrawl, OpenAI)
   └→ Email Service (notifications)
   ↓
4. Response to User
```

### Scraping Flow
```
1. External Cron Service
   ↓ (HTTP POST with API key)
2. Daily Scraping Endpoint
   ↓
3. Firecrawl API Request
   ↓ (HTML content)
4. Profile Parsing
   ↓
5. Deduplication Check (D1)
   ↓
6. Candidate Record Creation (D1)
   ↓
7. Webhook Trigger (Zapier)
   ↓
8. Workflow Trigger (if status matches)
```

### Workflow Execution Flow
```
1. Scheduled Worker (every 15 minutes)
   ↓
2. Query Pending Workflow Steps (D1)
   ↓
3. For Each Step:
   ├→ Send Email (Mocha Email Service)
   ├→ Send SMS (external service)
   ├→ Change Status (D1)
   └→ Wait (schedule next step)
   ↓
4. Mark Step Complete (D1)
   ↓
5. Schedule Next Step
```

### Application Submission Flow
```
1. Applicant Chooses Application Mode (Standard, Phone, or Avatar)
   ↓
2. Application Processing:
   
   [Standard Form Path]:
   ├→ Multi-step form completion
   ├→ Form validation (Zod)
   └→ Direct data submission
   
   [Phone Interview Path]:
   ├→ Twilio Places Call
   ├→ AI Conducts 22 Compound Questions
   ├→ Parse Responses (interview-parser.ts)
   ├→ Record Call (Dual-Channel)
   ├→ Upload to Dropbox
   └→ Request Transcription
   
   [Avatar Interview Path]:
   ├→ HeyGen Avatar Launches
   ├→ Web Speech API Captures Voice
   ├→ OpenAI GPT-4o Conducts Natural Conversation
   ├→ Context Tracking Engine Monitors Dialogue
   ├→ Extract Data from Conversation History
   ├→ Optional: Record Video to Dropbox
   └→ Map Responses to Application Fields
   ↓
3. Create Applicant Record (D1)
   ↓
4. Trigger Webhooks (Zapier):
   ├→ application_submitted (standard form - immediate)
   ├→ phone_interview_completed (phone - immediate)
   ├→ avatar_interview_completed (avatar - immediate)
   ├→ documents_uploaded (if applicable)
   └→ phone_interview_transcript_ready (phone only - 60+ sec delay)
   ↓
5. Send Confirmation Email/SMS
   ↓
6. Start Workflow (if configured)
   ↓
7. Admin Notification
```

---

## 16. MIGRATION STRATEGY

### Adding New Features
1. Create database migration (if schema changes needed)
2. Implement backend routes and services
3. Build frontend components
4. Test in development environment
5. Publish to production

### Modifying Existing Features
1. Check if migration needed (schema changes)
2. Update route handlers and services
3. Update frontend components
4. Test thoroughly in dev
5. Publish

### Rolling Back Changes
1. Restore previous version via Mocha UI
2. Database migrations are immutable
3. If migration caused issue, restore entire version

---

## 17. COMPLIANCE & DATA GOVERNANCE

### Data Retention
**Candidate Data:**
- Retained until manually deleted
- Configurable retention policies
- Export capability for compliance

**Communication History:**
- All emails and SMS logged
- Searchable and exportable
- Audit trail for compliance

**Application Data:**
- Background checks handled securely
- SSN encryption at rest
- Document access controls

### Privacy
**GDPR Considerations:**
- Right to access (export functionality)
- Right to deletion (admin UI)
- Data portability (CSV export)
- Consent tracking (application acknowledgments)

**Data Minimization:**
- Collect only necessary fields
- Normalize and clean data
- Remove duplicates
- Secure sensitive fields

---

## 18. CRITICAL FILE STORAGE POLICY

⚠️ **MANDATORY PROJECT RULE** - See `docs/file-storage-policy.md` for complete details.

**Every file related to a candidate/applicant MUST:**
1. Be uploaded to Dropbox with normalized naming: `{Lastname}-{Firstname}_DocumentType.ext`
2. Be stored in folder: `/Shared/Caregivers/{Lastname}-{Firstname}/`
3. Have Dropbox URL included in Zapier webhook payload

**File types covered:**
- User uploads (resume, documents, IDs)
- Generated PDFs (application summaries)
- Audio (phone interviews, recordings)
- Video (avatar interviews)
- JSON (data exports)
- Any future candidate-related files

**Current compliance:** All 4 application/interview endpoints are fully compliant.

**Implementation:** All candidate file endpoints use `uploadToDropbox()` and `uploadTextToDropbox()` from `dropbox-service.ts`.

---

## CONCLUSION

This architecture provides:
- **Scalability** through Cloudflare's edge network
- **Reliability** with automatic failover and backups
- **Performance** via edge computing and CDN
- **Security** through encryption and access controls
- **Flexibility** with modular design and extensibility
- **Cost-efficiency** with serverless, pay-per-use model

The system is production-ready and can scale from startup to enterprise use cases without infrastructure changes.
