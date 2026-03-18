import { BrowserRouter as Router, Routes, Route } from "react-router";
import { AuthProvider } from "@getmocha/users-service/react";
import AppLayout from "@/react-app/components/AppLayout";
import NavigationHub from "@/react-app/pages/NavigationHub";
import HomePage from "@/react-app/pages/Home";
import TestModeSelector from "@/react-app/pages/TestModeSelector";
import AdminDashboard from "@/react-app/pages/AdminDashboard";
import PDFTemplates from "@/react-app/pages/PDFTemplates";
import CreatePDFTemplate from "@/react-app/pages/CreatePDFTemplate";
import Applications from "@/react-app/pages/Applications";
import ApplicationDetail from "@/react-app/pages/ApplicationDetail";
import Pipeline from "@/react-app/pages/Pipeline";
import Interviews from "@/react-app/pages/Interviews";
import PhoneInterview from "@/react-app/pages/PhoneInterview";
import Analytics from "@/react-app/pages/Analytics";
import KnowledgeBase from "@/react-app/pages/KnowledgeBase";
import SupportTickets from "@/react-app/pages/SupportTickets";
import FormSettings from "@/react-app/pages/FormSettings";
import Webhooks from "@/react-app/pages/Webhooks";
import CaregiverPortal from "@/react-app/pages/CaregiverPortal";
import Clients from "@/react-app/pages/Clients";
import Caregivers from "@/react-app/pages/Caregivers";
import CaregiverList from "@/react-app/pages/CaregiverList";
import CaregiverDetail from "@/react-app/pages/CaregiverDetail";
import ClientList from "@/react-app/pages/ClientList";
import Dashboard from "@/react-app/pages/Dashboard";
import Scheduling from "@/react-app/pages/Scheduling";
import CreateShift from "@/react-app/pages/CreateShift";
import AccountingSettings from "@/react-app/pages/AccountingSettings";
import ShiftDetails from "@/react-app/pages/ShiftDetails";
import BackgroundChecks from "@/react-app/pages/BackgroundChecks";
import BackgroundCheckSettings from "@/react-app/pages/BackgroundCheckSettings";
import Documents from "@/react-app/pages/Documents";
import Onboarding from "@/react-app/pages/Onboarding";
import Training from "@/react-app/pages/Training";
import OfferLetters from "@/react-app/pages/OfferLetters";
import RecruitingOverview from "@/react-app/pages/RecruitingOverview";
import DataInitializer from "@/react-app/pages/DataInitializer";
import LeadManagement from "@/react-app/pages/LeadManagement";
import LeadScraper from "@/react-app/pages/LeadScraper";
import MyCNAJobsScraper from "@/react-app/pages/MyCNAJobsScraper";
import JobsManagement from "@/react-app/pages/JobsManagement";
import JobBoardsManagement from "@/react-app/pages/JobBoardsManagement";
import HiringFunnelPage from "@/react-app/pages/HiringFunnelPage";
import JobPerformanceAnalytics from "@/react-app/pages/JobPerformanceAnalytics";
import SourceQualityDashboard from "@/react-app/pages/SourceQualityDashboard";
import AIJobGenerator from "@/react-app/pages/AIJobGenerator";
import JobFormPage from "@/react-app/pages/JobFormPage";
import EmailCandidateImport from "@/react-app/pages/EmailCandidateImport";
import RecruitingDashboard from "@/react-app/pages/RecruitingDashboard";
import PerformanceDashboard from "@/react-app/pages/PerformanceDashboard";
import ScraperTemplates from "@/react-app/pages/ScraperTemplates";
import DuplicateCandidates from "@/react-app/pages/DuplicateCandidates";
import Communications from "@/react-app/pages/Communications";
import DripCampaigns from "@/react-app/pages/DripCampaigns";
import CandidateDetail from "@/react-app/pages/CandidateDetail";
import AdminSettings from "@/react-app/pages/AdminSettings";
import AdminIntegrationsHub from "@/react-app/pages/AdminIntegrationsHub";
import AdminActivityLog from "@/react-app/pages/AdminActivityLog";
import AdminDataExport from "@/react-app/pages/AdminDataExport";
import AdminAnalyticsHub from "@/react-app/pages/AdminAnalyticsHub";
import RecruiterQuickActions from "@/react-app/pages/RecruiterQuickActions";
import RecruiterPerformanceMetrics from "@/react-app/pages/RecruiterPerformanceMetrics";
import CandidateInterviewScheduler from "@/react-app/pages/CandidateInterviewScheduler";
import CandidateTrainingPortal from "@/react-app/pages/CandidateTrainingPortal";
import CandidateCommunicationHub from "@/react-app/pages/CandidateCommunicationHub";
import VisualWorkflowBuilder from "@/react-app/pages/VisualWorkflowBuilder";
import WorkflowList from "@/react-app/pages/WorkflowList";
import EmailTemplates from "@/react-app/pages/EmailTemplates";
import EmailTemplateEditor from "@/react-app/pages/EmailTemplateEditor";
import VisualWorkflowEditor from "@/react-app/pages/VisualWorkflowEditor";
import CampaignManagement from "@/react-app/pages/CampaignManagement";
import CampaignBuilder from "@/react-app/pages/CampaignBuilder";
import CampaignAnalytics from "@/react-app/pages/CampaignAnalytics";
import AuthCallback from "@/react-app/pages/AuthCallback";
import AdminPortal from "@/react-app/pages/AdminPortal";
import RecruiterPortalFull from "@/react-app/pages/RecruiterPortalFull";
import RecruiterFunnelView from "@/react-app/pages/RecruiterFunnelView";
import RecruiterCommunicationsHub from "@/react-app/pages/RecruiterCommunicationsHub";
import ApplicantSearch from "@/react-app/pages/ApplicantSearch";
import AdvancedSearch from "@/react-app/pages/AdvancedSearch";
import CustomizableDashboard from "@/react-app/pages/CustomizableDashboard";
import CandidatePortalFull from "@/react-app/pages/CandidatePortalFull";
import CandidatePortalNew from "@/react-app/pages/CandidatePortalNew";
import CandidatePortalDemo from "@/react-app/pages/CandidatePortalDemo";
import VideoInterview from "@/react-app/pages/VideoInterview";
import InPersonInterview from "@/react-app/pages/InPersonInterview";
import InterviewAnalytics from "@/react-app/pages/InterviewAnalytics";
import InterviewScoring from "@/react-app/pages/InterviewScoring";
import AutomationScheduler from "@/react-app/pages/AutomationScheduler";
import NotificationCenter from "@/react-app/pages/NotificationCenter";
import HealthMonitorDashboard from "@/react-app/pages/HealthMonitorDashboard";
import StatusManagement from "@/react-app/pages/admin/StatusManagement";
import ScrapingSourcesUnified from "@/react-app/pages/admin/ScrapingSourcesUnified";
import PDFTest from "@/react-app/pages/PDFTest";
import DocumentUpload from "@/react-app/pages/DocumentUpload";
import { ErrorBoundary } from "@/react-app/components/ErrorBoundary";

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <Routes>
          {/* Public routes without layout */}
          <Route path="/" element={<NavigationHub />} />
          <Route path="/apply" element={<HomePage />} />
          <Route path="/test-mode-selector" element={<TestModeSelector />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/upload/:token" element={<DocumentUpload />} />
          
          {/* Admin routes with sidebar layout */}
          <Route path="/admin/*" element={
            <AppLayout>
              <Routes>
                <Route path="/" element={<AdminDashboard />} />
                <Route path="data-initializer" element={<DataInitializer />} />
                <Route path="leads" element={<LeadManagement />} />
                <Route path="leads/scrape" element={<LeadScraper />} />
                <Route path="mycnajobs" element={<MyCNAJobsScraper />} />
                <Route path="scraper-templates" element={<ScraperTemplates />} />
                <Route path="jobs" element={<JobsManagement />} />
                <Route path="jobs/new" element={<JobFormPage />} />
                <Route path="jobs/:id" element={<JobFormPage />} />
                <Route path="job-boards" element={<JobBoardsManagement />} />
                <Route path="applicant-search" element={<ApplicantSearch />} />
                <Route path="candidates/:id" element={<CandidateDetail />} />
                <Route path="candidates/duplicates" element={<DuplicateCandidates />} />
                <Route path="email-import" element={<EmailCandidateImport />} />
                <Route path="recruiting-dashboard" element={<RecruitingDashboard />} />
                <Route path="hiring-funnel" element={<HiringFunnelPage />} />
                <Route path="job-performance" element={<JobPerformanceAnalytics />} />
                <Route path="source-quality" element={<SourceQualityDashboard />} />
                <Route path="ai-job-generator" element={<AIJobGenerator />} />
                <Route path="pdf-templates" element={<PDFTemplates />} />
                <Route path="pdf-templates/create" element={<CreatePDFTemplate />} />
                <Route path="recruiting" element={<RecruitingOverview />} />
                <Route path="applications" element={<Applications />} />
                <Route path="applications/:id" element={<ApplicationDetail />} />
                <Route path="pipeline" element={<Pipeline />} />
                <Route path="interviews" element={<Interviews />} />
                <Route path="interviews/phone/:candidateId/:interviewId" element={<PhoneInterview />} />
                <Route path="interviews/video/:candidateId/:interviewId" element={<VideoInterview />} />
                <Route path="interviews/in-person/:candidateId/:interviewId" element={<InPersonInterview />} />
                <Route path="interviews/analytics" element={<InterviewAnalytics />} />
                <Route path="interviews/scoring" element={<InterviewScoring />} />
                <Route path="communications" element={<Communications />} />
                <Route path="drip-campaigns" element={<DripCampaigns />} />
                <Route path="automation-scheduler" element={<AutomationScheduler />} />
                <Route path="notifications" element={<NotificationCenter />} />
                <Route path="settings" element={<AdminSettings />} />
                <Route path="integrations" element={<AdminIntegrationsHub />} />
                <Route path="activity" element={<AdminActivityLog />} />
                <Route path="data-export" element={<AdminDataExport />} />
                <Route path="analytics-hub" element={<AdminAnalyticsHub />} />
                <Route path="health-monitor" element={<HealthMonitorDashboard />} />
                <Route path="status-management" element={<StatusManagement />} />
                <Route path="scraping-sources" element={<ScrapingSourcesUnified />} />
                <Route path="pdf-test" element={<PDFTest />} />
                <Route path="recruiter-portal-full" element={<RecruiterPortalFull />} />
                <Route path="workflows" element={<WorkflowList />} />
                <Route path="workflows/new" element={<VisualWorkflowEditor />} />
                <Route path="workflows/:id" element={<VisualWorkflowEditor />} />
                <Route path="workflows/visual/new" element={<VisualWorkflowBuilder />} />
                <Route path="workflows/visual/:id" element={<VisualWorkflowBuilder />} />
                <Route path="email-templates" element={<EmailTemplates />} />
                <Route path="email-templates/new" element={<EmailTemplateEditor />} />
                <Route path="email-templates/:id" element={<EmailTemplateEditor />} />
                <Route path="campaigns" element={<CampaignManagement />} />
                <Route path="campaigns/new" element={<CampaignBuilder />} />
                <Route path="campaigns/:id" element={<CampaignBuilder />} />
                <Route path="campaigns/:id/analytics" element={<CampaignAnalytics />} />
                <Route path="background-checks" element={<BackgroundChecks />} />
                <Route path="background-check-settings" element={<BackgroundCheckSettings />} />
                <Route path="documents" element={<Documents />} />
                <Route path="onboarding" element={<Onboarding />} />
                <Route path="training" element={<Training />} />
                <Route path="offer-letters" element={<OfferLetters />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="performance" element={<PerformanceDashboard />} />
                <Route path="knowledge-base" element={<KnowledgeBase />} />
                <Route path="support-tickets" element={<SupportTickets />} />
                <Route path="form-settings" element={<FormSettings />} />
                <Route path="webhooks" element={<Webhooks />} />
                <Route path="clients" element={<Clients />} />
                <Route path="caregivers" element={<Caregivers />} />
                <Route path="scheduling" element={<Scheduling />} />
                <Route path="scheduling/create" element={<CreateShift />} />
                <Route path="accounting" element={<AccountingSettings />} />
                <Route path="shifts/:id" element={<ShiftDetails />} />
              </Routes>
            </AppLayout>
          } />
          
          {/* Candidate Portal routes with layout */}
          <Route path="/candidate/*" element={
            <AppLayout>
              <Routes>
                <Route path="/" element={<CandidatePortalNew />} />
                <Route path="portal" element={<CandidatePortalFull />} />
                <Route path="demo" element={<CandidatePortalDemo />} />
              </Routes>
            </AppLayout>
          } />
          
          {/* Other routes without layout */}
          <Route path="/caregivers" element={<CaregiverList />} />
          <Route path="/caregivers/:id" element={<CaregiverDetail />} />
          <Route path="/clients" element={<ClientList />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/caregiver" element={<CaregiverPortal />} />
          <Route path="/portal/admin" element={<AdminPortal />} />
          <Route path="/portal/recruiter" element={<RecruiterPortalFull />} />
          <Route path="/portal/recruiter/funnel" element={<RecruiterFunnelView />} />
          <Route path="/portal/recruiter/communications" element={<RecruiterCommunicationsHub />} />
          <Route path="/portal/recruiter/quick-actions" element={<RecruiterQuickActions />} />
          <Route path="/portal/recruiter/performance" element={<RecruiterPerformanceMetrics />} />
          <Route path="/portal/candidate/schedule-interview" element={<CandidateInterviewScheduler />} />
          <Route path="/portal/candidate/training" element={<CandidateTrainingPortal />} />
          <Route path="/portal/candidate/communications" element={<CandidateCommunicationHub />} />
          <Route path="/applicant-search" element={<ApplicantSearch />} />
          <Route path="/search" element={<AdvancedSearch />} />
          <Route path="/my-dashboard" element={<CustomizableDashboard />} />
          <Route path="/portal/candidate" element={<CandidatePortalFull />} />
        </Routes>
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}
