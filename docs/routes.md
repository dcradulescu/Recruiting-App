# Application Routes Directory

This document lists all available routes in the Visiting Angels Greenville ATS application. Routes are organized by category for easy navigation.

**Last Updated:** Auto-generated from App.tsx

---

## Public Routes

| Route | Page Component | Description |
|-------|---------------|-------------|
| `/` | NavigationHub | Testing hub - shows all available modules and pages |
| `/apply` | HomePage | Public job application form with mode selector (standard/phone/avatar) |
| `/test-mode-selector` | TestModeSelector | Application mode selection interface |
| `/upload/:token` | DocumentUpload | Secure document upload page with token authentication |

---

## Admin Dashboard Routes

### Main Dashboard
| Route | Page Component | Description |
|-------|---------------|-------------|
| `/admin` | AdminDashboard | Main administrative dashboard with stats and quick actions |
| `/admin/settings` | AdminSettings | System configuration and settings |
| `/admin/integrations` | AdminIntegrationsHub | Third-party integrations management (Zapier, webhooks, APIs) |
| `/admin/activity` | AdminActivityViewer | System activity logs and user actions |
| `/admin/data-export` | AdminDataExport | Export data to CSV/JSON formats |
| `/admin/analytics-hub` | AdminAnalyticsHub | Centralized analytics dashboard |
| `/admin/data-initializer` | DataInitializer | Database seeding and initialization tools |

### Recruiting & Applications
| Route | Page Component | Description |
|-------|---------------|-------------|
| `/admin/recruiting` | RecruitingOverview | Overview of recruiting operations |
| `/admin/recruiting-dashboard` | RecruitingDashboard | Recruiting metrics and performance dashboard |
| `/admin/applications` | Applications | View and manage all job applications |
| `/admin/applications/:id` | ApplicationDetail | Detailed view of individual application |
| `/admin/pipeline` | Pipeline | Candidate pipeline management (drag-drop stages) |
| `/admin/hiring-funnel` | HiringFunnelPage | Visual hiring funnel analytics |

### Candidates
| Route | Page Component | Description |
|-------|---------------|-------------|
| `/admin/candidates` | CandidatesPage | Candidate database and search |
| `/admin/candidates/:id` | CandidateDetail | Individual candidate profile and history |
| `/admin/candidates/duplicates` | DuplicateCandidates | Detect and merge duplicate candidate records |

### Job Management
| Route | Page Component | Description |
|-------|---------------|-------------|
| `/admin/jobs` | JobsManagement | Active job postings management |
| `/admin/jobs/new` | JobFormPage | Create new job posting |
| `/admin/jobs/:id` | JobFormPage | Edit existing job posting |
| `/admin/ai-job-generator` | AIJobGenerator | AI-powered job description generator |
| `/admin/job-boards` | JobBoardsManagement | External job board integrations |
| `/admin/job-performance` | JobPerformanceAnalytics | Job posting performance metrics |

### Scraping & Lead Generation
| Route | Page Component | Description |
|-------|---------------|-------------|
| `/admin/leads` | LeadManagement | Lead database and management |
| `/admin/leads/scrape` | LeadScraper | Manual web scraping tool |
| `/admin/mycnajobs` | MyCNAJobsScraper | MyCNAJobs resume marketplace scraper |
| `/admin/daily-scraping` | DailyScraping | Automated daily scraping configuration |
| `/admin/scraper-templates` | ScraperTemplates | Web scraping template management |
| `/admin/email-import` | EmailCandidateImport | Import candidates from email lists |
| `/admin/source-quality` | SourceQualityDashboard | Source quality and ROI analytics |

### Interviews
| Route | Page Component | Description |
|-------|---------------|-------------|
| `/admin/interviews` | Interviews | Interview schedule and management |
| `/admin/interviews/phone/:candidateId/:interviewId` | PhoneInterview | Phone interview interface |
| `/admin/interviews/video/:candidateId/:interviewId` | VideoInterview | Video interview interface |
| `/admin/interviews/in-person/:candidateId/:interviewId` | InPersonInterview | In-person interview notes |
| `/admin/interviews/analytics` | InterviewAnalytics | Interview performance analytics |
| `/admin/interviews/scoring` | InterviewScoring | Interview scoring and evaluation |

### Communications & Workflows
| Route | Page Component | Description |
|-------|---------------|-------------|
| `/admin/communications` | Communications | Candidate communication hub |
| `/admin/drip-campaigns` | DripCampaigns | Email drip campaign management |
| `/admin/email-templates` | EmailTemplates | Email template editor |
| `/admin/workflows` | WorkflowList | Automated workflow list |
| `/admin/workflows/new` | WorkflowBuilder | Create new workflow |
| `/admin/workflows/:id` | WorkflowBuilder | Edit existing workflow |
| `/admin/workflows/visual/new` | VisualWorkflowBuilder | Visual workflow builder (new) |
| `/admin/workflows/visual/:id` | VisualWorkflowBuilder | Visual workflow builder (edit) |
| `/admin/campaigns` | CampaignManagement | Marketing campaign management |
| `/admin/campaigns/new` | CampaignBuilder | Create new campaign |
| `/admin/campaigns/:id` | CampaignBuilder | Edit existing campaign |
| `/admin/campaigns/:id/analytics` | CampaignAnalytics | Campaign performance analytics |
| `/admin/automation-scheduler` | AutomationScheduler | Scheduled automation management |
| `/admin/notifications` | NotificationCenter | System notifications and alerts |

### Documents & PDFs
| Route | Page Component | Description |
|-------|---------------|-------------|
| `/admin/documents` | Documents | Document repository |
| `/admin/pdf-templates` | PDFTemplates | PDF template management |
| `/admin/pdf-templates/create` | CreatePDFTemplate | Create new PDF template |
| `/admin/pdf-test` | PDFTest | PDF generation testing |

### Background Checks & Compliance
| Route | Page Component | Description |
|-------|---------------|-------------|
| `/admin/background-checks` | BackgroundChecks | Background check status and results |
| `/admin/background-check-settings` | BackgroundCheckSettings | Background check provider configuration |

### Onboarding & Training
| Route | Page Component | Description |
|-------|---------------|-------------|
| `/admin/onboarding` | Onboarding | New hire onboarding workflows |
| `/admin/training` | Training | Training program management |
| `/admin/offer-letters` | OfferLetters | Job offer letter generation |

### System & Configuration
| Route | Page Component | Description |
|-------|---------------|-------------|
| `/admin/form-settings` | FormSettings | Application form field configuration |
| `/admin/webhooks` | Webhooks | Webhook configuration (Zapier, Make, etc.) |
| `/admin/analytics` | Analytics | General system analytics |
| `/admin/knowledge-base` | KnowledgeBase | Internal documentation and guides |
| `/admin/support-tickets` | SupportTickets | Support ticket system |
| `/admin/health-monitor` | HealthMonitorDashboard | System health monitoring |
| `/admin/status-management` | StatusManagement | Candidate status configuration |

### Caregivers & Clients (Operations)
| Route | Page Component | Description |
|-------|---------------|-------------|
| `/admin/caregivers` | Caregivers | Caregiver management |
| `/admin/clients` | Clients | Client management |
| `/admin/scheduling` | Scheduling | Shift scheduling |
| `/admin/scheduling/create` | CreateShift | Create new shift |
| `/admin/shifts/:id` | ShiftDetails | Shift details and management |
| `/admin/accounting` | AccountingSettings | Accounting and payroll settings |

---

## Recruiter Portal Routes

| Route | Page Component | Description |
|-------|---------------|-------------|
| `/admin/recruiter-portal` | RecruiterPortal | Main recruiter portal |
| `/portal/recruiter` | RecruiterPortalFull | Full-featured recruiter portal |
| `/portal/recruiter/funnel` | RecruiterFunnelView | Recruiter-specific funnel view |
| `/portal/recruiter/communications` | RecruiterCommunicationsHub | Recruiter communication center |
| `/portal/recruiter/quick-actions` | RecruiterQuickActions | Quick action shortcuts for recruiters |
| `/portal/recruiter/performance` | RecruiterPerformanceMetrics | Recruiter performance metrics |

---

## Candidate Portal Routes

| Route | Page Component | Description |
|-------|---------------|-------------|
| `/candidate` | CandidatePortalNew | Candidate self-service portal (requires auth) |
| `/candidate/portal` | CandidatePortalFull | Full candidate portal with application tracking |
| `/candidate/demo` | CandidatePortalDemo | Demo version of candidate portal (no auth required) |
| `/portal/candidate` | CandidatePortalFull | Alternative candidate portal route |
| `/portal/candidate/schedule-interview` | CandidateInterviewScheduler | Interview scheduling interface |
| `/portal/candidate/training` | CandidateTrainingPortal | Training resources for candidates |
| `/portal/candidate/communications` | CandidateCommunicationHub | Candidate communication hub |

---

## Caregiver Portal Routes

| Route | Page Component | Description |
|-------|---------------|-------------|
| `/caregiver` | CaregiverPortal | Caregiver self-service portal |
| `/caregivers` | CaregiverList | Public caregiver directory |
| `/caregivers/:id` | CaregiverDetail | Individual caregiver profile |

---

## Client Routes

| Route | Page Component | Description |
|-------|---------------|-------------|
| `/clients` | ClientList | Client directory |

---

## General Portal Routes

| Route | Page Component | Description |
|-------|---------------|-------------|
| `/portal/admin` | AdminPortal | Enhanced admin portal |
| `/dashboard` | Dashboard | General operations dashboard |
| `/my-dashboard` | CustomizableDashboard | Personalized dashboard |

---

## Search & Discovery

| Route | Page Component | Description |
|-------|---------------|-------------|
| `/applicant-search` | ApplicantSearch | Quick applicant search |
| `/search` | AdvancedSearch | Advanced search with filters |

---

## Authentication

| Route | Page Component | Description |
|-------|---------------|-------------|
| `/auth/callback` | AuthCallback | OAuth callback handler |

---

## Route Parameters

### Dynamic Routes
- `:id` - Generic ID parameter (job, candidate, application, etc.)
- `:candidateId` - Candidate identifier
- `:interviewId` - Interview identifier
- `:token` - Secure token for document uploads

---

## Notes

- All `/admin/*` routes require administrative authentication
- All `/portal/*` routes require role-based authentication
- Dynamic routes (containing `:parameter`) accept variable values
- The `/candidate/demo` route is publicly accessible for demonstration purposes
- Most authenticated routes will redirect to login if accessed without valid session

---

## Quick Reference by User Role

### For Administrators
Start at: `/admin`

### For Recruiters
Start at: `/portal/recruiter`

### For Candidates
Start at: `/candidate`

### For Caregivers
Start at: `/caregiver`

### For Testing/Development
Start at: `/` (Navigation Hub)
