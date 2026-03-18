# Todo

## Unified Navigation System (Customer Request - CURRENT PRIORITY)
- #100: Build cohesive SaaS-style sidebar navigation system ✓ COMPLETE
  - ✓ Created AppLayout.tsx with professional black sidebar
  - ✓ Color-coded menu sections with icons (Admin Portal = indigo/blue/cyan/etc, Candidate Portal = sky/cyan)
  - ✓ Collapsible menu items with dropdown support
  - ✓ Applied very light gray background (#F9FAFB) to all content pages for card contrast
  - ✓ Integrated sidebar into /admin/* and /candidate/* routes
  - ✓ Organized all admin functions into logical groups: Recruiting, Job Management, Scraping & Leads, Caregivers, Clients, Operations, Communications, Documents & Training, Settings, Support
  - ✓ Toggle sidebar open/close functionality
  
- #101: Apply AppLayout to remaining pages (IN PROGRESS)
  - TODO: Update remaining standalone pages to use AppLayout wrapper
  - TODO: Ensure consistent light gray background across all pages
  - TODO: Remove duplicate navigation elements from individual pages

## Admin Dashboard Improvements (Customer Request - Priority)
- #96: Create API Configuration Management in AdminSettings ✓ COMPLETE
  
- #97: Build Performance Dashboard with Intake Funnel ✓ COMPLETE
  - ✓ Created database schema with pipeline tracking (pipeline_stage, timestamps for each stage)
  - ✓ Built comprehensive funnel metrics service (performance-analytics.ts)
  - ✓ Implemented all 6 stages: Contact → Application → Interview 1 → Background Check → Interview 2 → Hired
  - ✓ Date range selector and quick filters (7/30/90 days)
  - ✓ Conversion rate calculations between stages
  - ✓ Expandable stage views with detailed candidate lists
  - ✓ CSV export per stage
  - ✓ Key metrics dashboard (total contacts, hires, conversion rate, avg time to hire)
  - ✓ Applied pastel design system
  - ✓ Route: /admin/performance
  
- #98: Update Caregivers page with date range filtering ✓ COMPLETE
  
- #99: Build Candidate Rejection Module (IN PROGRESS)
  - ✓ Created rejection_reasons table with 9 compliant rejection templates
  - ✓ Created pipeline_stage_history tracking table
  - ✓ Built API endpoints for rejecting candidates
  - TODO: Build rejection workflow UI in admin dashboard
  - TODO: Integrate email sending with rejection templates
  - TODO: Add rejection history view to candidate profiles
  - TODO: Build rejection analytics/reporting

## Design System Implementation - Vibrant Pastel UI (Customer Approved!)
- #88: Apply vibrant multi-color pastel theme to ALL pages ✓ IN PROGRESS
  - ✓ CandidatePortalDemo.tsx
  - ✓ Home.tsx
  - ✓ AdminDashboard.tsx
  - ✓ Applications.tsx
  - ✓ Caregivers.tsx
  - ✓ Pipeline.tsx
  - ✓ Analytics.tsx
  - ✓ Interviews.tsx
  - ✓ Documents.tsx
  - ✓ AdminSettings.tsx
  - ✓ RecruitingOverview.tsx
  - ✓ KnowledgeBase.tsx
  - ✓ SupportTickets.tsx
  - ✓ BackgroundChecks.tsx
  - ✓ OfferLetters.tsx
  - ✓ Onboarding.tsx
  - ✓ Training.tsx
  - ✓ Communications.tsx
  - ✓ LeadManagement.tsx
  - ✓ EmailTemplates.tsx
  - ✓ MyCNAJobsScraper.tsx
  - ✓ PerformanceDashboard.tsx
  - ✓ CampaignBuilder.tsx
  - ✓ InterviewScoring.tsx
  - ✓ WorkflowBuilder.tsx
  - ✓ DailyScraping.tsx
  - ✓ CampaignManagement.tsx
  - ✓ CandidateDetail.tsx
  - ✓ CaregiverDetail.tsx
  - ✓ LandingPage, ApplicationModeSelector (already vibrant)
  - REMAINING (~45 pages): RecruiterPortal, WorkflowList, Webhooks, admin sub-pages, edit forms
  
- #89: Update Application Flow Pages (HIGH PRIORITY - user-facing)
  - TraditionalEmploymentForm.tsx
  - PhoneInterviewForm.tsx  
  - HeyGenAvatarInterview.tsx
  - ApplicationModeSelector.tsx
  - DocumentUpload.tsx
  
- #90: Update Admin Portal Pages (15 pages)
  - Applications.tsx
  - CandidatesPage.tsx
  - Analytics.tsx
  - RecruitingOverview.tsx
  - Pipeline.tsx
  - Interviews.tsx
  - JobsManagement.tsx
  - EmailTemplates.tsx
  - Webhooks.tsx
  - AdminSettings.tsx
  - DailyScraping.tsx
  - StatusManagement.tsx
  - AdminDataExport.tsx
  - AdminIntegrationsHub.tsx
  - HealthMonitorDashboard.tsx
  
- #91: Update Candidate Portal Pages (5 pages)
  - CandidatePortalFull.tsx
  - CandidatePortal.tsx
  - CandidateDetail.tsx
  - CandidateTrainingPortal.tsx
  - CandidateInterviewScheduler.tsx
  
- #92: Update Recruiter Portal Pages (8 pages)
  - RecruiterPortalFull.tsx
  - RecruiterPortal.tsx
  - RecruiterCommunicationsHub.tsx
  - RecruiterFunnelView.tsx
  - RecruiterPerformanceMetrics.tsx
  - RecruiterQuickActions.tsx
  - HiringFunnelPage.tsx
  - InPersonInterview.tsx
  
- #93: Update Settings & Configuration Pages (12 pages)
  - FormSettings.tsx
  - AdminSettings.tsx
  - BackgroundCheckSettings.tsx
  - AccountingSettings.tsx
  - SystemSettings.tsx (via admin-settings.ts)
  - JobBoardsManagement.tsx
  - ScraperTemplates.tsx
  - PDFTemplates.tsx
  - CreatePDFTemplate.tsx
  - AutomationScheduler.tsx
  - NotificationCenter.tsx
  - KnowledgeBase.tsx
  
- #94: Update Workflow & Campaign Pages (10 pages)
  - WorkflowBuilder.tsx
  - WorkflowList.tsx
  - VisualWorkflowBuilder.tsx
  - CampaignBuilder.tsx
  - CampaignManagement.tsx
  - CampaignAnalytics.tsx
  - DripCampaigns.tsx
  - EmailCandidateImport.tsx
  - BulkImport.tsx (via bulk-import.ts)
  - CandidateCommunicationHub.tsx
  
- #95: Update Specialized Tools Pages (remaining ~40 pages)
  - All interview pages (InterviewScoring, InterviewAnalytics, VideoInterview, PhoneInterview)
  - Job board pages (AIJobGenerator, JobFormPage, JobPerformanceAnalytics, MyCNAJobsScraper, LeadScraper)
  - Caregiver/Client pages (Caregivers, CaregiverList, CaregiverDetail, CaregiverPortal, Clients, ClientList)
  - Scheduling pages (Scheduling, CreateShift, ShiftDetails)
  - Communication pages (Communications, SupportTickets)
  - Other specialized tools

## PDF Generation & Dropbox Integration
- #72: Install pdf-lib and create PDF generation service ✓ COMPLETE
- #73: Build application PDF template with field mapping ✓ COMPLETE
- #74: Add Dropbox API integration and folder creation
- #75: Auto-sync PDFs and files to Dropbox folders
- #76: Add PDF viewing in candidate portal
- #77: Build visual PDF template builder with drag-drop fields
- #78: Multi-template support system
- #79: Integrate full-page background images into PDF generator

## PDF Full-Page Background Integration (#79)

**Overview:**
Implement full-page background image system where customer provides pre-designed background images (612px x 792px - standard 8.5" x 11" at 72 DPI) that include headers, footers, and decorative elements. All applicant data fields are positioned on top of these backgrounds.

**Approach:**
- Customer uploads background images via Settings → Assets
- Background can be different for each page or same across all pages
- Customer can also provide section header images to layer on top of backgrounds
- All form fields positioned to avoid overlapping with header/footer areas in background
- Empty fields remain visible with labels (e.g., "Middle Name: _______")

**Current PDF Structure (9 sections):**
1. Personal Information (name, DOB, phone, email, addresses)
2. Address History (current/previous addresses, SC residency questions)
3. Emergency Contact (name, phone, relationship)
4. Education & Certifications (education level, 4 certification blocks with type/state/active)
5. Skills Assessment (27 caregiver skills with experience levels)
6. Employment History (2 previous jobs with details)
7. Background Check Info (criminal history, citizenship, accommodations)
8. Work Preferences (shift availability, pay expectations, vehicle ownership)
9. Uploaded Documents (6 file upload fields with R2 URLs)

**Customer Workflow:**
1. Customer designs background images in design tool (Canva, Photoshop, etc.)
2. Customer uploads backgrounds to Settings → Assets (filename: pdf-background-page1.png, etc.)
3. Customer provides list: which sections go on which background page
4. I integrate backgrounds into pdf-generator.ts and position all data fields appropriately
5. When content changes, customer uploads new backgrounds or section headers and I reposition fields

**Technical Implementation:**
- Use pdf-lib's `page.drawImage()` to place background before drawing text
- Calculate field positions to start below header area and stop above footer area
- Support multiple background images for different pages/sections
- Maintain all existing field data and empty field visibility

**Image Requirements:**
- Full-page background: 612px wide x 792px tall (PNG or JPEG)
- Section headers: 612px wide x variable height (PNG or JPEG)
- All images uploaded via Settings → Assets before integration

**What I Need from Customer:**
- Background image file(s) uploaded to Settings → Assets
- Confirmation if same background for all pages or different per section
- Any section header images to overlay
- Positioning preferences (where data fields should start/end on page)

## Completed
- #80: Phone interview form with AI-guided data collection ✓ COMPLETE
- #81: Post-interview document upload system with SMS link delivery ✓ COMPLETE
- #82: Immediate Zapier webhook after phone interview + compound questions ✓ COMPLETE
- #83: Dropbox URLs included in all phone interview webhooks ✓ COMPLETE
- #84: Intelligent parsing of compound interview responses ✓ COMPLETE
- #85: Updated skills assessment to 0-5 numeric scale across all forms ✓ COMPLETE
- #86: HeyGen avatar video interview with realistic AI recruiter ✓ COMPLETE
- #87: Created docs/routes.md with comprehensive route directory ✓ COMPLETE

## Optional Features
- #60: Lead Scoring System
