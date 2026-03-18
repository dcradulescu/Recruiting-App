/**
 * Pre-built SMS templates for various recruitment and communication scenarios
 * SMS messages are kept concise (160 characters recommended for single SMS)
 */

export interface SmsTemplateData {
  name: string;
  templateKey: string;
  description: string;
  category: string;
  messageContent: string;
  variables: string[];
  characterCount: number;
  smsParts: number;
  isActive: boolean;
}

export const prebuiltSmsTemplates: SmsTemplateData[] = [
  // Recruitment & Application (5)
  {
    name: "Application Received",
    templateKey: "sms_application_received",
    description: "Quick confirmation after application submission",
    category: "recruitment",
    messageContent: "Hi {{firstName}}! Thanks for applying to {{companyName}}. We received your application and will review it within 2-3 days. Check your email for updates!",
    variables: ["firstName", "companyName"],
    characterCount: 147,
    smsParts: 1,
    isActive: true
  },
  {
    name: "Interview Invitation",
    templateKey: "sms_interview_invitation",
    description: "Quick interview scheduling notification",
    category: "recruitment",
    messageContent: "Hi {{firstName}}, we'd like to schedule an interview! Check your email for details or call us at {{phone}} to confirm. - {{companyName}}",
    variables: ["firstName", "phone", "companyName"],
    characterCount: 134,
    smsParts: 1,
    isActive: true
  },
  {
    name: "Interview Reminder - 24hr",
    templateKey: "sms_interview_reminder_24hr",
    description: "24-hour reminder before interview",
    category: "recruitment",
    messageContent: "Reminder: Your interview with {{companyName}} is tomorrow at {{time}}. See you then! Questions? Call {{phone}}",
    variables: ["companyName", "time", "phone"],
    characterCount: 112,
    smsParts: 1,
    isActive: true
  },
  {
    name: "Interview Reminder - 2hr",
    templateKey: "sms_interview_reminder_2hr",
    description: "2-hour reminder before interview",
    category: "recruitment",
    messageContent: "Your interview starts in 2 hours! We'll call you at {{phoneNumber}} at {{time}}. Good luck! - {{companyName}}",
    variables: ["phoneNumber", "time", "companyName"],
    characterCount: 107,
    smsParts: 1,
    isActive: true
  },
  {
    name: "Job Offer Notification",
    templateKey: "sms_job_offer",
    description: "Quick notification of job offer",
    category: "recruitment",
    messageContent: "Great news {{firstName}}! We'd like to offer you a position at {{companyName}}. Check your email for the full offer letter. Congrats! 🎉",
    variables: ["firstName", "companyName"],
    characterCount: 140,
    smsParts: 1,
    isActive: true
  },

  // Onboarding & Training (4)
  {
    name: "Welcome New Hire",
    templateKey: "sms_welcome_new_hire",
    description: "Welcome message for new employees",
    category: "onboarding",
    messageContent: "Welcome to {{companyName}}, {{firstName}}! Your first day is {{startDate}}. Check your email for all the details. We're excited to have you! 🎊",
    variables: ["companyName", "firstName", "startDate"],
    characterCount: 145,
    smsParts: 1,
    isActive: true
  },
  {
    name: "Onboarding Document Reminder",
    templateKey: "sms_onboarding_doc_reminder",
    description: "Reminder to complete onboarding documents",
    category: "onboarding",
    messageContent: "Hi {{firstName}}, reminder to complete your onboarding docs before {{deadline}}. Login at {{portalUrl}} - {{companyName}}",
    variables: ["firstName", "deadline", "portalUrl", "companyName"],
    characterCount: 120,
    smsParts: 1,
    isActive: true
  },
  {
    name: "Training Reminder",
    templateKey: "sms_training_reminder",
    description: "Reminder to complete training",
    category: "training",
    messageContent: "Training reminder: {{trainingName}} is due {{dueDate}}. Login to complete it: {{trainingUrl}} - {{companyName}}",
    variables: ["trainingName", "dueDate", "trainingUrl", "companyName"],
    characterCount: 110,
    smsParts: 1,
    isActive: true
  },
  {
    name: "Certification Expiring",
    templateKey: "sms_cert_expiring",
    description: "Alert for expiring certification",
    category: "training",
    messageContent: "URGENT: Your {{certType}} expires on {{expirationDate}}. Please renew ASAP to continue working. Contact HR: {{hrPhone}}",
    variables: ["certType", "expirationDate", "hrPhone"],
    characterCount: 118,
    smsParts: 1,
    isActive: true
  },

  // Scheduling & Shifts (8)
  {
    name: "Shift Assignment",
    templateKey: "sms_shift_assignment",
    description: "New shift assignment notification",
    category: "scheduling",
    messageContent: "New shift assigned! {{date}} at {{time}} with {{clientName}}. Confirm or decline at {{confirmUrl}} - {{companyName}}",
    variables: ["date", "time", "clientName", "confirmUrl", "companyName"],
    characterCount: 115,
    smsParts: 1,
    isActive: true
  },
  {
    name: "Shift Confirmation Request",
    templateKey: "sms_shift_confirm_request",
    description: "Request confirmation for upcoming shift",
    category: "scheduling",
    messageContent: "Please confirm your shift tomorrow {{date}} at {{time}}. Reply YES to confirm or NO to decline. Thanks!",
    variables: ["date", "time"],
    characterCount: 105,
    smsParts: 1,
    isActive: true
  },
  {
    name: "Shift Reminder - 24hr",
    templateKey: "sms_shift_reminder_24hr",
    description: "24-hour shift reminder",
    category: "scheduling",
    messageContent: "Shift reminder: Tomorrow {{date}} at {{time}} - {{clientName}}, {{address}}. See you there!",
    variables: ["date", "time", "clientName", "address"],
    characterCount: 90,
    smsParts: 1,
    isActive: true
  },
  {
    name: "Shift Reminder - 2hr",
    templateKey: "sms_shift_reminder_2hr",
    description: "2-hour shift reminder",
    category: "scheduling",
    messageContent: "Your shift starts in 2 hours at {{time}}. Location: {{address}}. Drive safe!",
    variables: ["time", "address"],
    characterCount: 78,
    smsParts: 1,
    isActive: true
  },
  {
    name: "Shift Cancellation",
    templateKey: "sms_shift_cancelled",
    description: "Notification of cancelled shift",
    category: "scheduling",
    messageContent: "CANCELLED: Your shift on {{date}} at {{time}} has been cancelled. We'll work on finding a replacement. Check email for details.",
    variables: ["date", "time"],
    characterCount: 135,
    smsParts: 1,
    isActive: true
  },
  {
    name: "Shift Change",
    templateKey: "sms_shift_change",
    description: "Notification of shift time/location change",
    category: "scheduling",
    messageContent: "UPDATED: Your shift on {{date}} has changed. New time: {{newTime}}. Check your email for full details.",
    variables: ["date", "newTime"],
    characterCount: 105,
    smsParts: 1,
    isActive: true
  },
  {
    name: "Last Minute Shift Available",
    templateKey: "sms_last_minute_shift",
    description: "Urgent shift coverage needed",
    category: "scheduling",
    messageContent: "URGENT: Shift available TODAY {{time}} - {{duration}}hrs, pays {{rate}}. Text YES to claim it! First come first served.",
    variables: ["time", "duration", "rate"],
    characterCount: 125,
    smsParts: 1,
    isActive: true
  },
  {
    name: "Clock-In Reminder",
    templateKey: "sms_clock_in_reminder",
    description: "Reminder to clock in for shift",
    category: "scheduling",
    messageContent: "Don't forget to clock in! Your shift started at {{time}}. Use the app or call {{phone}} if you need help.",
    variables: ["time", "phone"],
    characterCount: 108,
    smsParts: 1,
    isActive: true
  },

  // Timekeeping & Payroll (3)
  {
    name: "Timesheet Reminder",
    templateKey: "sms_timesheet_reminder",
    description: "Reminder to submit timesheet",
    category: "administrative",
    messageContent: "Timesheet reminder! Submit your hours for pay period ending {{payPeriodEnd}} by {{deadline}}. Login: {{timesheetUrl}}",
    variables: ["payPeriodEnd", "deadline", "timesheetUrl"],
    characterCount: 118,
    smsParts: 1,
    isActive: true
  },
  {
    name: "Timesheet Overdue",
    templateKey: "sms_timesheet_overdue",
    description: "Alert for overdue timesheet",
    category: "administrative",
    messageContent: "OVERDUE: Your timesheet is past due! Submit now to avoid payroll delays: {{timesheetUrl}} Questions? Call {{hrPhone}}",
    variables: ["timesheetUrl", "hrPhone"],
    characterCount: 122,
    smsParts: 1,
    isActive: true
  },
  {
    name: "Payroll Processed",
    templateKey: "sms_payroll_processed",
    description: "Notification when payroll is processed",
    category: "administrative",
    messageContent: "Your paycheck for {{payPeriod}} has been processed! Payment date: {{paymentDate}}. View paystub: {{paystubUrl}}",
    variables: ["payPeriod", "paymentDate", "paystubUrl"],
    characterCount: 115,
    smsParts: 1,
    isActive: true
  },

  // Communication & Engagement (5)
  {
    name: "Birthday Wishes",
    templateKey: "sms_birthday",
    description: "Birthday greeting message",
    category: "communication",
    messageContent: "Happy Birthday {{firstName}}! 🎂 Wishing you a wonderful day! Thanks for being part of the {{companyName}} team!",
    variables: ["firstName", "companyName"],
    characterCount: 111,
    smsParts: 1,
    isActive: true
  },
  {
    name: "Work Anniversary",
    templateKey: "sms_work_anniversary",
    description: "Work anniversary celebration",
    category: "communication",
    messageContent: "Happy {{years}}-year work anniversary, {{firstName}}! 🎊 Thank you for your dedication to {{companyName}}. We appreciate you!",
    variables: ["years", "firstName", "companyName"],
    characterCount: 119,
    smsParts: 1,
    isActive: true
  },
  {
    name: "Survey Request",
    templateKey: "sms_survey_request",
    description: "Quick survey participation request",
    category: "communication",
    messageContent: "Hi {{firstName}}, we'd love your feedback! Please take 2 min to complete our survey: {{surveyUrl}} Thank you!",
    variables: ["firstName", "surveyUrl"],
    characterCount: 107,
    smsParts: 1,
    isActive: true
  },
  {
    name: "Important Announcement",
    templateKey: "sms_announcement",
    description: "Urgent company-wide announcement",
    category: "communication",
    messageContent: "IMPORTANT: {{announcementTitle}}. Check your email for full details or call {{contactPhone}} with questions. - {{companyName}}",
    variables: ["announcementTitle", "contactPhone", "companyName"],
    characterCount: 125,
    smsParts: 1,
    isActive: true
  },
  {
    name: "We Miss You",
    templateKey: "sms_we_miss_you",
    description: "Re-engagement message for inactive employees",
    category: "communication",
    messageContent: "Hi {{firstName}}, we haven't seen you in a while! We have shifts available and would love to have you back. Check {{shiftsUrl}}",
    variables: ["firstName", "shiftsUrl"],
    characterCount: 130,
    smsParts: 1,
    isActive: true
  },

  // Quick Actions & Confirmations (3)
  {
    name: "Verification Code",
    templateKey: "sms_verification_code",
    description: "2FA or login verification code",
    category: "administrative",
    messageContent: "Your {{companyName}} verification code is: {{code}}. This code expires in {{expiryMinutes}} minutes. Do not share this code.",
    variables: ["companyName", "code", "expiryMinutes"],
    characterCount: 120,
    smsParts: 1,
    isActive: true
  },
  {
    name: "Password Reset",
    templateKey: "sms_password_reset",
    description: "Password reset link",
    category: "administrative",
    messageContent: "Reset your {{companyName}} password: {{resetUrl}} This link expires in 1 hour. Didn't request this? Contact {{supportPhone}}",
    variables: ["companyName", "resetUrl", "supportPhone"],
    characterCount: 125,
    smsParts: 1,
    isActive: true
  },
  {
    name: "Document Uploaded",
    templateKey: "sms_document_uploaded",
    description: "Confirmation of document upload",
    category: "administrative",
    messageContent: "Thanks {{firstName}}! We received your {{documentType}}. We'll review it within 24-48 hours. - {{companyName}}",
    variables: ["firstName", "documentType", "companyName"],
    characterCount: 110,
    smsParts: 1,
    isActive: true
  }
];
