// src/worker/index.ts
import { Hono } from "hono";
import scrapeWebsite from "./routes/scrape-website";
import scrapeJotform from "./routes/scrape-jotform";
import submitApplication from "./routes/submit-application";
import applications from "./routes/applications";
import pipeline from "./routes/pipeline";
import interviews from "./routes/interviews";
import analytics from "./routes/analytics";
import knowledgeBase from "./routes/knowledge-base";
import tickets from "./routes/tickets";
import chat from "./routes/chat";
import pdfTemplates from "./routes/pdf-templates";
import generatePdf from "./routes/generate-pdf";
import dropbox from "./routes/dropbox";
import webhooks from "./routes/webhooks";
import caregivers from "./routes/caregivers";
import clients from "./routes/clients";
import employees from "./routes/employees";
import emails from "./routes/emails";
import shifts from "./routes/shifts";
import timeTracking from "./routes/time-tracking";
import caregiverForms from "./routes/caregiver-forms";
import accounting from "./routes/accounting";
import reports from "./routes/reports";
import backgroundChecks from "./routes/background-checks";
import documents from "./routes/documents";
import onboarding from "./routes/onboarding";
import training from "./routes/training";
import offerLetters from "./routes/offer-letters";
import communications from "./routes/communications";
import initializeData from "./routes/initialize-data";
import leads from "./routes/leads";
import scrapeLeads from "./routes/scrape-leads";
import dripCampaign from "./routes/drip-campaign";
import scrapeMyCNAJobs from "./routes/scrape-mycnajobs";
import testMyCNAJobsScraper from "./routes/test-mycnajobs-scraper";
import jobApplications from "./routes/job-applications";
import jobs from "./routes/jobs";
import jobBoards from "./routes/job-boards";
import jobBoardPostings from "./routes/job-board-postings";
import postToJobBoards from "./routes/post-to-job-boards";
import scrapeJobBoard from "./routes/scrape-job-board";
import jobScheduler from "./routes/job-scheduler";
import recruitingAnalytics from "./routes/recruiting-analytics";
import testScraper from "./routes/test-scraper";
import testProfileScraper from "./routes/test-profile-scraper";
import candidates from "./routes/candidates";
import scraperTrigger from "./routes/scraper-trigger";
import jobPerformance from "./routes/job-performance";
import sourceAnalytics from "./routes/source-analytics";
import aiJobGenerator from "./routes/ai-job-generator";
import uploads from "./routes/uploads";
import parseEmailCandidates from "./routes/parse-email-candidates";
import scraperTemplates from "./routes/scraper-templates";
import candidateQuality from "./routes/candidate-quality";
import candidateDeduplication from "./routes/candidate-deduplication";
import autoImport from "./routes/auto-import";
import auth from "./routes/auth";
import interviewQuestions from "./routes/interview-questions";
import interviewResponses from "./routes/interview-responses";
import interviewEvaluations from "./routes/interview-evaluations";
import interviewScoring from "./routes/interview-scoring";
import systemSettings from "./routes/system-settings";
import webhooksManagement from "./routes/webhooks-management";
import automationRules from "./routes/automation-rules";
import interviewQuestionsManagement from "./routes/interview-questions-management";
import workflows from "./routes/workflows";
import emailTemplates from "./routes/email-templates";
import adminSettings from "./routes/admin-settings";
import auditLogs from "./routes/audit-logs";
import recruiterActivity from "./routes/recruiter-activity";
import dataExport from "./routes/data-export";
import healthMonitor from "./routes/health-monitor";
import campaigns from "./routes/campaigns";
import emailPreview from "./routes/email-preview";
import tags from "./routes/tags";
import bulkImport from "./routes/bulk-import";
import candidateStatus from "./routes/candidate-status";
import initializeWorkflows from "./routes/initialize-workflows";
import workflowProcessorCron from "./routes/workflow-processor-cron";
import testWorkflowAutomation from "./routes/test-workflow-automation";
import testWorkflowDev from "./routes/test-workflow-dev";
import dataNormalization from "./routes/data-normalization";
import postMyCNAJobs from "./routes/post-mycnajobs";
import dailyScraping from "./routes/daily-scraping";
import testPdfGenerator from "./routes/test-pdf-generator";
import phoneInterview from "./routes/phone-interview";
import twilioWebhooks from "./routes/twilio-webhooks";
import recordingCallback from "./routes/recording-callback";
import documentUpload from "./routes/document-upload";
import heygenAvatar from "./routes/heygen-avatar";
import aiAvatarConversation from "./routes/ai-avatar-conversation";
import aiAvatarRecording from "./routes/ai-avatar-recording";
import candidatePortal from "./routes/candidate-portal";
import performanceAnalytics from "./routes/performance-analytics";
import scrapedCandidates from "./routes/scraped-candidates";
import pipelineManagement from "./routes/pipeline-management";
import { HealthMonitorService } from "./services/health-monitor";
import { WorkflowProcessor } from "./services/workflow-processor";
import { DailyScraper } from "./services/daily-scraper";
import atsScraping from "./routes/ats-scraping";
import scrapingSources from "./routes/scraping-sources";

const app = new Hono<{ Bindings: Env }>();

app.route('/api', initializeData);
app.route('/api', leads);
app.route('/api', scrapeLeads);
app.route('/api', dripCampaign);
app.route('/api', scrapeMyCNAJobs);
app.route('/api/test-mycnajobs-scraper', testMyCNAJobsScraper);
app.route('/api/job-applications', jobApplications);
app.route('/api', jobs);
app.route('/api', jobBoards);
app.route('/api', jobBoardPostings);
app.route('/api', postToJobBoards);
app.route('/api', scrapeJobBoard);
app.route('/api', jobScheduler);
app.route('/api', recruitingAnalytics);
app.route('/api', testScraper);
app.route('/api', testProfileScraper);
app.route('/api/candidates', candidates);
app.route('/api', scraperTrigger);
app.route('/api', jobPerformance);
app.route('/api', sourceAnalytics);
app.route('/api', aiJobGenerator);
app.route('/api', uploads);
app.route('/api', parseEmailCandidates);
app.route('/api', scraperTemplates);
app.route('/api', candidateQuality);
app.route('/api', candidateDeduplication);
app.route('/api', autoImport);
app.route('/api', auth);
app.route('/api/interview-questions', interviewQuestions);
app.route('/api/interview-responses', interviewResponses);
app.route('/api/interview-evaluations', interviewEvaluations);
app.route('/api/interview-scoring', interviewScoring);
app.route('/api/system-settings', systemSettings);
app.route('/api/webhooks-management', webhooksManagement);
app.route('/api/automation-rules', automationRules);
app.route('/api/interview-questions-management', interviewQuestionsManagement);
app.route('/api/workflows', workflows);
app.route('/api/email-templates', emailTemplates);
app.route('/api', adminSettings);
app.route('/api/audit-logs', auditLogs);
app.route('/api/recruiter-activity', recruiterActivity);
app.route('/api/data-export', dataExport);
app.route('/api/health-monitor', healthMonitor);
app.route('/api/campaigns', campaigns);
app.route('/api/email-preview', emailPreview);
app.route('/api/tags', tags);
app.route('/api/bulk-import', bulkImport);
app.route('/api/candidate-status', candidateStatus);
app.route('/api', initializeWorkflows);
app.route('/api/workflow-processor', workflowProcessorCron);
app.route('/api/test-workflow-automation', testWorkflowAutomation);
app.route('/api/test-workflow-dev', testWorkflowDev);
app.route('/api/data', dataNormalization);
app.route('/api/mycnajobs', postMyCNAJobs);
app.route('/api/daily-scraping', dailyScraping);
app.route('/api/ats-scraping', atsScraping);
app.route('/api/scraping-sources', scrapingSources);
app.route('/api', testPdfGenerator);
app.route('/api', scrapeWebsite);
app.route('/api', scrapeJotform);
app.route('/api', submitApplication);
app.route('/api', applications);
app.route('/api', pipeline);
app.route('/api', interviews);
app.route('/api', analytics);
app.route('/api', knowledgeBase);
app.route('/api', tickets);
app.route('/api', chat);
app.route('/api', pdfTemplates);
app.route('/api', generatePdf);
app.route('/api', dropbox);
app.route('/api', webhooks);
app.route('/api', caregivers);
app.route('/api', clients);
app.route('/api', employees);
app.route('/api', emails);
app.route('/api', shifts);
app.route('/api', timeTracking);
app.route('/api', caregiverForms);
app.route('/api', accounting);
app.route('/api', reports);
app.route('/api', backgroundChecks);
app.route('/api', documents);
app.route('/api', onboarding);
app.route('/api', training);
app.route('/api', offerLetters);
app.route('/api', communications);
app.route('/api/phone-interview', phoneInterview);
app.route('/api/twilio', twilioWebhooks);
app.route('/api/twilio', recordingCallback);
app.route('/api/document-upload', documentUpload);
app.route('/api/heygen-avatar', heygenAvatar);
app.route('/api/ai-avatar', aiAvatarConversation);
app.route('/api/ai-avatar', aiAvatarRecording);
app.route('/api/candidate-portal', candidatePortal);
app.route('/api/performance-analytics', performanceAnalytics);
app.route('/api/scraped-candidates', scrapedCandidates);
app.route('/api/pipeline', pipelineManagement);

app.get('/api/*', (c) => c.json({ error: 'Not found' }, 404));

export default {
  fetch: app.fetch,
  // Scheduled tasks:
  // - Every 15 minutes: process pending workflow executions and send nurture emails
  // - Every 5 minutes: health monitoring checks
  // - Daily at midnight UTC: automated candidate scraping (12 candidates/day)
  // Cron: "*/5 * * * *" (every 5 minutes)
  async scheduled(_event: ScheduledEvent, env: Env, _ctx: ExecutionContext) {
    const now = new Date();
    
    // Run workflow processor every 15 minutes (at minutes 0, 15, 30, 45)
    if (now.getMinutes() % 15 === 0) {
      try {
        const processor = new WorkflowProcessor(env.DB, env);
        const result = await processor.processPendingWorkflows();
        console.log('Workflow processing complete:', {
          processed: result.processed,
          errors: result.errors,
          timestamp: now.toISOString()
        });
      } catch (error) {
        console.error('Workflow processor failed:', error);
      }
    }
    
    // Run health checks every execution (every 5 minutes)
    try {
      const monitor = new HealthMonitorService(env);
      const config = await monitor.getConfig();
      
      if (config.enabled === 'true') {
        const results = await monitor.runAllChecks();
        await monitor.saveCheckResults(results);
        await monitor.checkForAlerts(results);
        
        // Update last check timestamp
        await monitor.updateConfig('last_check_at', now.toISOString());
      }
    } catch (error) {
      console.error('Health check failed:', error);
    }
    
    // Run daily scraper at midnight UTC (hour 0, minute 0)
    if (now.getUTCHours() === 0 && now.getMinutes() === 0) {
      try {
        const scraper = new DailyScraper(env.DB, env);
        const result = await scraper.runDailyJob();
        console.log('Daily scraping complete:', {
          success: result.success,
          created: result.candidatesCreated,
          views: result.viewsUsed,
          error: result.errorMessage,
          timestamp: now.toISOString()
        });
      } catch (error) {
        console.error('Daily scraper failed:', error);
      }
    }
  }
};
