/**
 * Pre-built email templates for various recruitment and communication scenarios
 * These templates use the drag-and-drop email builder format
 */

export interface EmailTemplateData {
  name: string;
  templateKey: string;
  description: string;
  category: string;
  subjectLine: string;
  htmlContent: string;
  plainTextContent: string;
  variables: string[];
  isActive: boolean;
}

export const prebuiltEmailTemplates: EmailTemplateData[] = [
  // Welcome & Onboarding Templates (5)
  {
    name: "Welcome New Candidate",
    templateKey: "welcome_new_candidate",
    description: "Welcome email sent to new candidates who join the platform",
    category: "recruitment",
    subjectLine: "Welcome to {{companyName}} - Let's Get Started!",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
        <tr><td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 32px; font-weight: bold;">Welcome, {{firstName}}! 👋</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 20px;">We're thrilled to have you join our team! Your journey to making a meaningful difference in people's lives starts here.</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 30px;">Here's what happens next:</p>
          <div style="background-color: #f8f9fa; border-left: 4px solid #667eea; padding: 20px; margin-bottom: 30px;">
            <p style="margin: 0 0 10px; font-weight: bold; color: #667eea;">✓ Review Your Application</p>
            <p style="margin: 0 0 20px; color: #666666; font-size: 14px;">Our team will review your profile within 24-48 hours</p>
            <p style="margin: 0 0 10px; font-weight: bold; color: #667eea;">✓ Schedule Your Interview</p>
            <p style="margin: 0 0 20px; color: #666666; font-size: 14px;">We'll reach out to arrange a conversation</p>
            <p style="margin: 0 0 10px; font-weight: bold; color: #667eea;">✓ Begin Onboarding</p>
            <p style="margin: 0; color: #666666; font-size: 14px;">Complete background checks and training</p>
          </div>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{portalUrl}}" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px;">Access Your Portal</a>
          </div>
          <p style="font-size: 14px; color: #666666; margin: 30px 0 0; padding-top: 20px; border-top: 1px solid #e0e0e0;">Questions? Reply to this email or call us at {{supportPhone}}</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Welcome to {{companyName}}, {{firstName}}!\n\nWe're thrilled to have you join our team! Your journey to making a meaningful difference in people's lives starts here.\n\nHere's what happens next:\n✓ Review Your Application - Our team will review your profile within 24-48 hours\n✓ Schedule Your Interview - We'll reach out to arrange a conversation\n✓ Begin Onboarding - Complete background checks and training\n\nAccess your portal: {{portalUrl}}\n\nQuestions? Reply to this email or call us at {{supportPhone}}",
    variables: ["firstName", "companyName", "portalUrl", "supportPhone"],
    isActive: true
  },
  {
    name: "Application Received",
    templateKey: "application_received_pro",
    description: "Confirmation email after candidate submits application",
    category: "recruitment",
    subjectLine: "Application Received - {{firstName}}, We're Reviewing Your Profile",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background-color: #10b981; padding: 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 10px;">✓</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 28px;">Application Received!</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 20px;">Thank you for applying for the <strong>{{positionTitle}}</strong> position. We've received your application and our recruiting team is reviewing it now.</p>
          <div style="background-color: #f0fdf4; border: 1px solid #10b981; border-radius: 6px; padding: 20px; margin: 30px 0;">
            <p style="margin: 0; color: #065f46; font-weight: bold;">📋 Application Reference: #{{applicationId}}</p>
          </div>
          <h3 style="color: #333333; margin: 30px 0 15px;">What Happens Next?</h3>
          <p style="font-size: 14px; line-height: 22px; color: #666666; margin: 0 0 15px;">Our team typically reviews applications within <strong>2-3 business days</strong>. If your qualifications match what we're looking for, we'll reach out to schedule an interview.</p>
          <p style="font-size: 14px; line-height: 22px; color: #666666; margin: 0 0 30px;">In the meantime, feel free to check your candidate portal for updates.</p>
          <div style="text-align: center;">
            <a href="{{statusUrl}}" style="display: inline-block; background-color: #10b981; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 6px; font-weight: bold;">Check Application Status</a>
          </div>
        </td></tr>
        <tr><td style="background-color: #f8f9fa; padding: 20px; text-align: center; border-top: 1px solid #e0e0e0;">
          <p style="margin: 0; font-size: 14px; color: #666666;">{{companyName}} | {{companyAddress}}</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Application Received!\n\nHi {{firstName}},\n\nThank you for applying for the {{positionTitle}} position. We've received your application and our recruiting team is reviewing it now.\n\nApplication Reference: #{{applicationId}}\n\nWhat Happens Next?\nOur team typically reviews applications within 2-3 business days. If your qualifications match what we're looking for, we'll reach out to schedule an interview.\n\nCheck your status: {{statusUrl}}\n\n{{companyName}} | {{companyAddress}}",
    variables: ["firstName", "positionTitle", "applicationId", "statusUrl", "companyName", "companyAddress"],
    isActive: true
  },
  {
    name: "Interview Scheduled - Phone",
    templateKey: "interview_scheduled_phone",
    description: "Phone interview confirmation with details and preparation tips",
    category: "recruitment",
    subjectLine: "Your Phone Interview is Scheduled - {{interviewDate}}",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); padding: 35px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 15px;">📞</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 28px;">Interview Scheduled!</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 25px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 30px;">Great news! We'd like to move forward with a phone interview. Here are the details:</p>
          <table width="100%" cellpadding="15" style="background-color: #eff6ff; border-radius: 8px; margin-bottom: 30px;">
            <tr><td style="border-bottom: 1px solid #dbeafe; padding: 15px;"><strong style="color: #1e40af;">📅 Date:</strong><br><span style="color: #333333; font-size: 18px;">{{interviewDate}}</span></td></tr>
            <tr><td style="border-bottom: 1px solid #dbeafe; padding: 15px;"><strong style="color: #1e40af;">🕐 Time:</strong><br><span style="color: #333333; font-size: 18px;">{{interviewTime}}</span></td></tr>
            <tr><td style="border-bottom: 1px solid #dbeafe; padding: 15px;"><strong style="color: #1e40af;">⏱️ Duration:</strong><br><span style="color: #333333;">Approximately 30 minutes</span></td></tr>
            <tr><td style="padding: 15px;"><strong style="color: #1e40af;">👤 Interviewer:</strong><br><span style="color: #333333;">{{interviewerName}}, {{interviewerTitle}}</span></td></tr>
          </table>
          <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; margin-bottom: 30px;">
            <p style="margin: 0 0 10px; font-weight: bold; color: #92400e;">📝 Interview Preparation Tips:</p>
            <ul style="margin: 10px 0; padding-left: 20px; color: #78350f;">
              <li style="margin-bottom: 8px;">Find a quiet location with good phone reception</li>
              <li style="margin-bottom: 8px;">Have your resume and any notes handy</li>
              <li style="margin-bottom: 8px;">Be ready to discuss your caregiving experience</li>
              <li>Prepare questions about the role and our organization</li>
            </ul>
          </div>
          <p style="font-size: 14px; color: #666666; margin: 0 0 20px;">We'll call you at <strong>{{phoneNumber}}</strong>. If you need to reach us before then, call {{contactPhone}}.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{calendarLink}}" style="display: inline-block; background-color: #3b82f6; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 6px; font-weight: bold; margin-right: 10px;">Add to Calendar</a>
            <a href="{{rescheduleLink}}" style="display: inline-block; background-color: #ffffff; color: #3b82f6; text-decoration: none; padding: 12px 28px; border-radius: 6px; font-weight: bold; border: 2px solid #3b82f6;">Reschedule</a>
          </div>
          <p style="font-size: 14px; color: #666666; margin: 30px 0 0; text-align: center;">Looking forward to speaking with you!</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Interview Scheduled!\n\nHi {{firstName}},\n\nGreat news! We'd like to move forward with a phone interview.\n\nInterview Details:\n📅 Date: {{interviewDate}}\n🕐 Time: {{interviewTime}}\n⏱️ Duration: Approximately 30 minutes\n👤 Interviewer: {{interviewerName}}, {{interviewerTitle}}\n\nPreparation Tips:\n• Find a quiet location with good phone reception\n• Have your resume and any notes handy\n• Be ready to discuss your caregiving experience\n• Prepare questions about the role\n\nWe'll call you at {{phoneNumber}}. Need to reschedule? Visit: {{rescheduleLink}}\n\nLooking forward to speaking with you!",
    variables: ["firstName", "interviewDate", "interviewTime", "interviewerName", "interviewerTitle", "phoneNumber", "contactPhone", "calendarLink", "rescheduleLink"],
    isActive: true
  },
  {
    name: "Job Offer Extended",
    templateKey: "job_offer_extended",
    description: "Formal job offer letter with position details",
    category: "recruitment",
    subjectLine: "Job Offer - {{positionTitle}} at {{companyName}}",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
        <tr><td style="background: linear-gradient(135deg, #059669 0%, #047857 100%); padding: 40px; text-align: center;">
          <div style="font-size: 60px; margin-bottom: 15px;">🎉</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 32px; font-weight: bold;">Congratulations!</h1>
          <p style="color: #d1fae5; margin: 10px 0 0; font-size: 18px;">You've Been Offered the Position</p>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Dear {{firstName}} {{lastName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">We are delighted to offer you the position of <strong>{{positionTitle}}</strong> at {{companyName}}. After careful consideration, we believe you will be an excellent addition to our team.</p>
          <h3 style="color: #059669; margin: 30px 0 15px; font-size: 20px;">Position Details</h3>
          <table width="100%" cellpadding="12" style="border: 1px solid #d1fae5; border-radius: 6px; margin-bottom: 25px;">
            <tr style="background-color: #f0fdf4;"><td style="padding: 12px; border-bottom: 1px solid #d1fae5;"><strong>Position:</strong></td><td style="padding: 12px; border-bottom: 1px solid #d1fae5;">{{positionTitle}}</td></tr>
            <tr><td style="padding: 12px; border-bottom: 1px solid #d1fae5;"><strong>Employment Type:</strong></td><td style="padding: 12px; border-bottom: 1px solid #d1fae5;">{{employmentType}}</td></tr>
            <tr style="background-color: #f0fdf4;"><td style="padding: 12px; border-bottom: 1px solid #d1fae5;"><strong>Hourly Rate:</strong></td><td style="padding: 12px; border-bottom: 1px solid #d1fae5;">{{hourlyRate}}</td></tr>
            <tr><td style="padding: 12px; border-bottom: 1px solid #d1fae5;"><strong>Expected Hours:</strong></td><td style="padding: 12px; border-bottom: 1px solid #d1fae5;">{{expectedHours}} per week</td></tr>
            <tr style="background-color: #f0fdf4;"><td style="padding: 12px;"><strong>Start Date:</strong></td><td style="padding: 12px;">{{startDate}}</td></tr>
          </table>
          <h3 style="color: #059669; margin: 30px 0 15px; font-size: 20px;">Benefits & Perks</h3>
          <ul style="color: #333333; line-height: 24px; margin: 0 0 25px; padding-left: 20px;">
            <li>Flexible scheduling options</li>
            <li>Paid training and continuing education</li>
            <li>Health insurance options (for full-time)</li>
            <li>401(k) retirement plan</li>
            <li>Mileage reimbursement</li>
          </ul>
          <div style="background-color: #fef3c7; border-radius: 6px; padding: 20px; margin: 30px 0;">
            <p style="margin: 0 0 10px; font-weight: bold; color: #92400e;">⏰ Next Steps:</p>
            <p style="margin: 0 0 10px; color: #78350f; font-size: 14px;">1. Review the attached offer letter carefully</p>
            <p style="margin: 0 0 10px; color: #78350f; font-size: 14px;">2. Accept or decline within 3 business days</p>
            <p style="margin: 0; color: #78350f; font-size: 14px;">3. Complete onboarding documents in your portal</p>
          </div>
          <div style="text-align: center; margin: 35px 0;">
            <a href="{{acceptOfferUrl}}" style="display: inline-block; background-color: #059669; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px; margin-right: 10px;">Accept Offer</a>
            <a href="{{viewOfferUrl}}" style="display: inline-block; background-color: #ffffff; color: #059669; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px; border: 2px solid #059669;">View Full Offer</a>
          </div>
          <p style="font-size: 14px; color: #666666; margin: 30px 0 0; padding-top: 20px; border-top: 1px solid #e0e0e0;">Questions? Contact {{hrContactName}} at {{hrContactEmail}} or {{hrContactPhone}}</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Congratulations! You've Been Offered the Position\n\nDear {{firstName}} {{lastName}},\n\nWe are delighted to offer you the position of {{positionTitle}} at {{companyName}}. After careful consideration, we believe you will be an excellent addition to our team.\n\nPosition Details:\n• Position: {{positionTitle}}\n• Employment Type: {{employmentType}}\n• Hourly Rate: {{hourlyRate}}\n• Expected Hours: {{expectedHours}} per week\n• Start Date: {{startDate}}\n\nBenefits & Perks:\n• Flexible scheduling options\n• Paid training and continuing education\n• Health insurance options (for full-time)\n• 401(k) retirement plan\n• Mileage reimbursement\n\nNext Steps:\n1. Review the attached offer letter carefully\n2. Accept or decline within 3 business days\n3. Complete onboarding documents in your portal\n\nAccept offer: {{acceptOfferUrl}}\nView full offer: {{viewOfferUrl}}\n\nQuestions? Contact {{hrContactName}} at {{hrContactEmail}} or {{hrContactPhone}}",
    variables: ["firstName", "lastName", "positionTitle", "companyName", "employmentType", "hourlyRate", "expectedHours", "startDate", "acceptOfferUrl", "viewOfferUrl", "hrContactName", "hrContactEmail", "hrContactPhone"],
    isActive: true
  },
  {
    name: "Onboarding Checklist",
    templateKey: "onboarding_checklist",
    description: "First day preparation and onboarding tasks",
    category: "onboarding",
    subjectLine: "Welcome Aboard! Your First Day Checklist - {{startDate}}",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background: linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%); padding: 35px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 28px;">Welcome to the Team! 🎊</h1>
          <p style="color: #ede9fe; margin: 10px 0 0;">Your first day is {{startDate}}</p>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">We're excited to have you join us! To ensure your first day goes smoothly, please complete the following tasks before {{startDate}}:</p>
          <h3 style="color: #8b5cf6; margin: 25px 0 15px;">📋 Pre-First Day Checklist</h3>
          <div style="border-left: 4px solid #8b5cf6; padding-left: 20px; margin-bottom: 25px;">
            <div style="margin-bottom: 15px; padding: 12px; background-color: #faf5ff; border-radius: 6px;">
              <p style="margin: 0; color: #6d28d9; font-weight: bold;">☐ Complete I-9 Documentation</p>
              <p style="margin: 5px 0 0; font-size: 14px; color: #666666;">Upload required identification documents</p>
            </div>
            <div style="margin-bottom: 15px; padding: 12px; background-color: #faf5ff; border-radius: 6px;">
              <p style="margin: 0; color: #6d28d9; font-weight: bold;">☐ Sign Employee Handbook</p>
              <p style="margin: 5px 0 0; font-size: 14px; color: #666666;">Review and acknowledge policies</p>
            </div>
            <div style="margin-bottom: 15px; padding: 12px; background-color: #faf5ff; border-radius: 6px;">
              <p style="margin: 0; color: #6d28d9; font-weight: bold;">☐ Set Up Direct Deposit</p>
              <p style="margin: 5px 0 0; font-size: 14px; color: #666666;">Provide banking information for payroll</p>
            </div>
            <div style="margin-bottom: 15px; padding: 12px; background-color: #faf5ff; border-radius: 6px;">
              <p style="margin: 0; color: #6d28d9; font-weight: bold;">☐ Complete Benefits Enrollment</p>
              <p style="margin: 5px 0 0; font-size: 14px; color: #666666;">Select your health insurance options</p>
            </div>
            <div style="padding: 12px; background-color: #faf5ff; border-radius: 6px;">
              <p style="margin: 0; color: #6d28d9; font-weight: bold;">☐ Submit Background Check Authorization</p>
              <p style="margin: 5px 0 0; font-size: 14px; color: #666666;">If not already completed</p>
            </div>
          </div>
          <h3 style="color: #8b5cf6; margin: 30px 0 15px;">📍 First Day Details</h3>
          <table width="100%" cellpadding="12" style="background-color: #f9fafb; border-radius: 6px; margin-bottom: 25px;">
            <tr><td><strong>📅 Date:</strong></td><td>{{startDate}}</td></tr>
            <tr><td><strong>🕐 Arrival Time:</strong></td><td>{{arrivalTime}}</td></tr>
            <tr><td><strong>📍 Location:</strong></td><td>{{officeAddress}}</td></tr>
            <tr><td><strong>👤 Meet With:</strong></td><td>{{onboardingContactName}}</td></tr>
            <tr><td><strong>🚗 Parking:</strong></td><td>{{parkingInstructions}}</td></tr>
          </table>
          <div style="background-color: #dbeafe; border-radius: 6px; padding: 20px; margin: 25px 0;">
            <p style="margin: 0 0 10px; font-weight: bold; color: #1e40af;">💼 What to Bring:</p>
            <ul style="margin: 10px 0 0; padding-left: 20px; color: #1e3a8a;">
              <li>Government-issued photo ID</li>
              <li>Social Security card or birth certificate</li>
              <li>Proof of work authorization (if applicable)</li>
              <li>Any certifications (CNA, CPR, etc.)</li>
              <li>Comfortable, professional attire</li>
            </ul>
          </div>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{onboardingPortalUrl}}" style="display: inline-block; background-color: #8b5cf6; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px;">Complete Onboarding Tasks</a>
          </div>
          <p style="font-size: 14px; color: #666666; margin: 30px 0 0; padding-top: 20px; border-top: 1px solid #e0e0e0; text-align: center;">Questions? Contact {{onboardingContactName}} at {{onboardingContactEmail}}</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Welcome to the Team!\n\nHi {{firstName}},\n\nYour first day is {{startDate}}. We're excited to have you join us!\n\nPre-First Day Checklist:\n☐ Complete I-9 Documentation\n☐ Sign Employee Handbook\n☐ Set Up Direct Deposit\n☐ Complete Benefits Enrollment\n☐ Submit Background Check Authorization\n\nFirst Day Details:\n📅 Date: {{startDate}}\n🕐 Arrival Time: {{arrivalTime}}\n📍 Location: {{officeAddress}}\n👤 Meet With: {{onboardingContactName}}\n🚗 Parking: {{parkingInstructions}}\n\nWhat to Bring:\n• Government-issued photo ID\n• Social Security card or birth certificate\n• Proof of work authorization (if applicable)\n• Any certifications (CNA, CPR, etc.)\n• Comfortable, professional attire\n\nComplete your onboarding: {{onboardingPortalUrl}}\n\nQuestions? Contact {{onboardingContactName}} at {{onboardingContactEmail}}",
    variables: ["firstName", "startDate", "arrivalTime", "officeAddress", "onboardingContactName", "parkingInstructions", "onboardingPortalUrl", "onboardingContactEmail"],
    isActive: true
  },

  // Training & Certification Templates (3)
  {
    name: "Training Reminder",
    templateKey: "training_reminder",
    description: "Reminder to complete required training modules",
    category: "training",
    subjectLine: "Reminder: Complete Your {{trainingName}} Training",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background-color: #f59e0b; padding: 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 10px;">📚</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 26px;">Training Due Soon</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">This is a friendly reminder that you have an upcoming training module that needs to be completed:</p>
          <div style="background-color: #fffbeb; border: 2px solid #f59e0b; border-radius: 8px; padding: 25px; margin: 25px 0;">
            <h3 style="color: #92400e; margin: 0 0 15px; font-size: 20px;">{{trainingName}}</h3>
            <p style="margin: 0 0 10px; color: #78350f;"><strong>Due Date:</strong> {{dueDate}}</p>
            <p style="margin: 0 0 10px; color: #78350f;"><strong>Estimated Time:</strong> {{estimatedTime}}</p>
            <p style="margin: 0; color: #78350f;"><strong>Progress:</strong> {{completionPercentage}}% complete</p>
          </div>
          <p style="font-size: 14px; line-height: 22px; color: #666666; margin: 25px 0;">Completing this training on time ensures you stay compliant and up-to-date with the latest best practices in caregiving.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{trainingUrl}}" style="display: inline-block; background-color: #f59e0b; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px;">Continue Training</a>
          </div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Training Due Soon\n\nHi {{firstName}},\n\nThis is a friendly reminder that you have an upcoming training module:\n\n{{trainingName}}\nDue Date: {{dueDate}}\nEstimated Time: {{estimatedTime}}\nProgress: {{completionPercentage}}% complete\n\nContinue training: {{trainingUrl}}\n\nCompleting this training on time ensures you stay compliant and up-to-date with the latest best practices in caregiving.",
    variables: ["firstName", "trainingName", "dueDate", "estimatedTime", "completionPercentage", "trainingUrl"],
    isActive: true
  },
  {
    name: "Certification Expiring",
    templateKey: "certification_expiring",
    description: "Alert when certification is nearing expiration",
    category: "training",
    subjectLine: "Action Required: Your {{certificationType}} Expires {{expirationDate}}",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; border: 3px solid #ef4444;">
        <tr><td style="background-color: #ef4444; padding: 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 10px;">⚠️</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 26px;">Certification Expiring Soon</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">Your <strong>{{certificationType}}</strong> certification is expiring soon. Maintaining current certifications is required for continued employment.</p>
          <div style="background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 25px; margin: 25px 0;">
            <table width="100%"><tr>
              <td style="width: 60px; vertical-align: top;"><div style="background-color: #ef4444; color: #ffffff; width: 50px; height: 50px; border-radius: 25px; text-align: center; line-height: 50px; font-size: 24px; font-weight: bold;">{{daysUntilExpiration}}</div></td>
              <td style="vertical-align: top; padding-left: 15px;">
                <p style="margin: 0 0 5px; color: #991b1b; font-weight: bold; font-size: 18px;">Days Until Expiration</p>
                <p style="margin: 0; color: #7f1d1d;">Expires on {{expirationDate}}</p>
              </td>
            </tr></table>
          </div>
          <h3 style="color: #ef4444; margin: 30px 0 15px;">Next Steps:</h3>
          <ol style="color: #333333; line-height: 24px; margin: 0 0 25px; padding-left: 20px;">
            <li style="margin-bottom: 10px;">Schedule your renewal class or exam</li>
            <li style="margin-bottom: 10px;">Complete the renewal process before {{expirationDate}}</li>
            <li>Upload your new certification to your employee portal</li>
          </ol>
          <div style="background-color: #dbeafe; border-radius: 6px; padding: 20px; margin: 25px 0;">
            <p style="margin: 0 0 10px; font-weight: bold; color: #1e40af;">📞 Need Help?</p>
            <p style="margin: 0; font-size: 14px; color: #1e3a8a;">Contact our HR team at {{hrEmail}} or {{hrPhone}} for assistance with renewal resources.</p>
          </div>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{renewalResourcesUrl}}" style="display: inline-block; background-color: #ef4444; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px;">View Renewal Resources</a>
          </div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "⚠️ Certification Expiring Soon\n\nHi {{firstName}},\n\nYour {{certificationType}} certification is expiring soon. Maintaining current certifications is required for continued employment.\n\n{{daysUntilExpiration}} Days Until Expiration\nExpires on {{expirationDate}}\n\nNext Steps:\n1. Schedule your renewal class or exam\n2. Complete the renewal process before {{expirationDate}}\n3. Upload your new certification to your employee portal\n\nNeed Help?\nContact our HR team at {{hrEmail}} or {{hrPhone}} for assistance with renewal resources.\n\nView renewal resources: {{renewalResourcesUrl}}",
    variables: ["firstName", "certificationType", "expirationDate", "daysUntilExpiration", "hrEmail", "hrPhone", "renewalResourcesUrl"],
    isActive: true
  },
  {
    name: "Training Completed",
    templateKey: "training_completed",
    description: "Congratulations message after completing training",
    category: "training",
    subjectLine: "Congratulations! You Completed {{trainingName}}",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 40px; text-align: center;">
          <div style="font-size: 60px; margin-bottom: 15px;">🎓</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 32px; font-weight: bold;">Congratulations!</h1>
          <p style="color: #d1fae5; margin: 10px 0 0; font-size: 18px;">Training Complete</p>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">Great job! You've successfully completed the <strong>{{trainingName}}</strong> training module.</p>
          <div style="background-color: #f0fdf4; border: 2px solid #10b981; border-radius: 8px; padding: 25px; margin: 25px 0; text-align: center;">
            <p style="margin: 0 0 15px; color: #065f46; font-size: 18px; font-weight: bold;">Your Score</p>
            <div style="font-size: 48px; font-weight: bold; color: #10b981; margin-bottom: 10px;">{{score}}%</div>
            <p style="margin: 0; color: #065f46;">Completion Date: {{completionDate}}</p>
          </div>
          <p style="font-size: 14px; line-height: 22px; color: #666666; margin: 25px 0;">Your dedication to continuous learning helps us provide the best possible care to our clients. Keep up the excellent work!</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{certificateUrl}}" style="display: inline-block; background-color: #10b981; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px;">Download Certificate</a>
          </div>
          <div style="background-color: #eff6ff; border-radius: 6px; padding: 20px; margin: 25px 0;">
            <p style="margin: 0 0 10px; font-weight: bold; color: #1e40af;">🎯 Continue Your Learning Journey</p>
            <p style="margin: 0; font-size: 14px; color: #1e3a8a;">Check out our other training modules to expand your skills and knowledge.</p>
          </div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Congratulations! Training Complete\n\nHi {{firstName}},\n\nGreat job! You've successfully completed the {{trainingName}} training module.\n\nYour Score: {{score}}%\nCompletion Date: {{completionDate}}\n\nYour dedication to continuous learning helps us provide the best possible care to our clients. Keep up the excellent work!\n\nDownload your certificate: {{certificateUrl}}",
    variables: ["firstName", "trainingName", "score", "completionDate", "certificateUrl"],
    isActive: true
  },

  // Scheduling & Shift Templates (4)
  {
    name: "Shift Assignment",
    templateKey: "shift_assignment",
    description: "Notification of new shift assignment",
    category: "scheduling",
    subjectLine: "New Shift Assignment - {{shiftDate}} at {{shiftTime}}",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background-color: #3b82f6; padding: 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 10px;">📅</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 26px;">New Shift Assignment</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">You've been assigned a new shift. Please review the details below and confirm your availability.</p>
          <table width="100%" cellpadding="15" style="background-color: #eff6ff; border-radius: 8px; margin-bottom: 25px;">
            <tr><td style="border-bottom: 1px solid #bfdbfe; padding: 15px;"><strong style="color: #1e40af;">📅 Date:</strong><br><span style="color: #333333; font-size: 18px;">{{shiftDate}}</span></td></tr>
            <tr><td style="border-bottom: 1px solid #bfdbfe; padding: 15px;"><strong style="color: #1e40af;">🕐 Time:</strong><br><span style="color: #333333; font-size: 18px;">{{shiftTime}}</span></td></tr>
            <tr><td style="border-bottom: 1px solid #bfdbfe; padding: 15px;"><strong style="color: #1e40af;">⏱️ Duration:</strong><br><span style="color: #333333;">{{duration}} hours</span></td></tr>
            <tr><td style="border-bottom: 1px solid #bfdbfe; padding: 15px;"><strong style="color: #1e40af;">👤 Client:</strong><br><span style="color: #333333;">{{clientName}}</span></td></tr>
            <tr><td style="padding: 15px;"><strong style="color: #1e40af;">📍 Location:</strong><br><span style="color: #333333;">{{location}}</span></td></tr>
          </table>
          <div style="background-color: #fef3c7; border-radius: 6px; padding: 20px; margin: 25px 0;">
            <p style="margin: 0 0 10px; font-weight: bold; color: #92400e;">📝 Important Notes:</p>
            <p style="margin: 0; font-size: 14px; color: #78350f;">{{specialInstructions}}</p>
          </div>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{confirmUrl}}" style="display: inline-block; background-color: #10b981; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 6px; font-weight: bold; margin-right: 10px;">Confirm Shift</a>
            <a href="{{declineUrl}}" style="display: inline-block; background-color: #ef4444; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 6px; font-weight: bold;">Decline</a>
          </div>
          <p style="font-size: 12px; color: #999999; margin: 25px 0 0; text-align: center;">Please respond within 24 hours</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "New Shift Assignment\n\nHi {{firstName}},\n\nYou've been assigned a new shift. Please review the details and confirm your availability.\n\nShift Details:\n📅 Date: {{shiftDate}}\n🕐 Time: {{shiftTime}}\n⏱️ Duration: {{duration}} hours\n👤 Client: {{clientName}}\n📍 Location: {{location}}\n\nImportant Notes:\n{{specialInstructions}}\n\nConfirm shift: {{confirmUrl}}\nDecline: {{declineUrl}}\n\nPlease respond within 24 hours.",
    variables: ["firstName", "shiftDate", "shiftTime", "duration", "clientName", "location", "specialInstructions", "confirmUrl", "declineUrl"],
    isActive: true
  },
  {
    name: "Shift Reminder",
    templateKey: "shift_reminder",
    description: "24-hour reminder before scheduled shift",
    category: "scheduling",
    subjectLine: "Reminder: Shift Tomorrow at {{shiftTime}}",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background-color: #f59e0b; padding: 25px; text-align: center;">
          <div style="font-size: 40px; margin-bottom: 10px;">⏰</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 24px;">Shift Reminder</h1>
        </td></tr>
        <tr><td style="padding: 35px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">This is a friendly reminder about your upcoming shift tomorrow:</p>
          <div style="background-color: #fffbeb; border: 2px solid #f59e0b; border-radius: 8px; padding: 25px; margin: 25px 0;">
            <table width="100%">
              <tr><td style="padding: 8px 0;"><strong>📅 Date:</strong></td><td style="text-align: right;">{{shiftDate}}</td></tr>
              <tr><td style="padding: 8px 0;"><strong>🕐 Time:</strong></td><td style="text-align: right;">{{shiftTime}}</td></tr>
              <tr><td style="padding: 8px 0;"><strong>👤 Client:</strong></td><td style="text-align: right;">{{clientName}}</td></tr>
              <tr><td style="padding: 8px 0;"><strong>📍 Address:</strong></td><td style="text-align: right;">{{location}}</td></tr>
            </table>
          </div>
          <div style="background-color: #dbeafe; border-radius: 6px; padding: 15px; margin: 20px 0;">
            <p style="margin: 0; font-size: 14px; color: #1e40af;"><strong>💡 Tip:</strong> Plan to arrive 10-15 minutes early to ensure a smooth start.</p>
          </div>
          <div style="text-align: center; margin: 25px 0;">
            <a href="{{viewShiftUrl}}" style="display: inline-block; background-color: #f59e0b; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 6px; font-weight: bold;">View Shift Details</a>
          </div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Shift Reminder\n\nHi {{firstName}},\n\nThis is a friendly reminder about your upcoming shift tomorrow:\n\n📅 Date: {{shiftDate}}\n🕐 Time: {{shiftTime}}\n👤 Client: {{clientName}}\n📍 Address: {{location}}\n\n💡 Tip: Plan to arrive 10-15 minutes early to ensure a smooth start.\n\nView details: {{viewShiftUrl}}",
    variables: ["firstName", "shiftDate", "shiftTime", "clientName", "location", "viewShiftUrl"],
    isActive: true
  },
  {
    name: "Shift Cancellation",
    templateKey: "shift_cancellation",
    description: "Notification when a shift is cancelled",
    category: "scheduling",
    subjectLine: "Shift Cancelled - {{shiftDate}} at {{shiftTime}}",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background-color: #ef4444; padding: 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 10px;">❌</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 26px;">Shift Cancelled</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">We wanted to inform you that the following shift has been cancelled:</p>
          <div style="background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 25px; margin: 25px 0;">
            <table width="100%">
              <tr><td style="padding: 8px 0;"><strong>📅 Date:</strong></td><td style="text-align: right;">{{shiftDate}}</td></tr>
              <tr><td style="padding: 8px 0;"><strong>🕐 Time:</strong></td><td style="text-align: right;">{{shiftTime}}</td></tr>
              <tr><td style="padding: 8px 0;"><strong>👤 Client:</strong></td><td style="text-align: right;">{{clientName}}</td></tr>
            </table>
          </div>
          <div style="background-color: #fffbeb; border-radius: 6px; padding: 20px; margin: 25px 0;">
            <p style="margin: 0 0 10px; font-weight: bold; color: #92400e;">Cancellation Reason:</p>
            <p style="margin: 0; font-size: 14px; color: #78350f;">{{cancellationReason}}</p>
          </div>
          <p style="font-size: 14px; line-height: 22px; color: #666666; margin: 25px 0;">We apologize for any inconvenience. We'll work on finding you a replacement shift if possible.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{availableShiftsUrl}}" style="display: inline-block; background-color: #3b82f6; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 6px; font-weight: bold;">View Available Shifts</a>
          </div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Shift Cancelled\n\nHi {{firstName}},\n\nWe wanted to inform you that the following shift has been cancelled:\n\n📅 Date: {{shiftDate}}\n🕐 Time: {{shiftTime}}\n👤 Client: {{clientName}}\n\nCancellation Reason:\n{{cancellationReason}}\n\nWe apologize for any inconvenience. We'll work on finding you a replacement shift if possible.\n\nView available shifts: {{availableShiftsUrl}}",
    variables: ["firstName", "shiftDate", "shiftTime", "clientName", "cancellationReason", "availableShiftsUrl"],
    isActive: true
  },
  {
    name: "Timesheet Reminder",
    templateKey: "timesheet_reminder",
    description: "Reminder to submit timesheet",
    category: "scheduling",
    subjectLine: "Reminder: Submit Your Timesheet by {{dueDate}}",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background-color: #8b5cf6; padding: 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 10px;">⏲️</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 26px;">Timesheet Reminder</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">Don't forget to submit your timesheet for the pay period ending <strong>{{payPeriodEnd}}</strong>.</p>
          <div style="background-color: #faf5ff; border: 2px solid #8b5cf6; border-radius: 8px; padding: 25px; margin: 25px 0; text-align: center;">
            <p style="margin: 0 0 10px; color: #6d28d9; font-weight: bold;">⏰ Due By:</p>
            <p style="margin: 0; font-size: 24px; font-weight: bold; color: #8b5cf6;">{{dueDate}}</p>
          </div>
          <h3 style="color: #8b5cf6; margin: 25px 0 15px;">Shifts This Period:</h3>
          <table width="100%" cellpadding="10" style="border: 1px solid #e9d5ff; border-radius: 6px; margin-bottom: 25px;">
            <tr style="background-color: #faf5ff;"><td style="padding: 10px; font-weight: bold;">Date</td><td style="padding: 10px; font-weight: bold;">Client</td><td style="padding: 10px; font-weight: bold; text-align: right;">Hours</td></tr>
            {{#each shifts}}
            <tr><td style="padding: 10px; border-top: 1px solid #e9d5ff;">{{date}}</td><td style="padding: 10px; border-top: 1px solid #e9d5ff;">{{client}}</td><td style="padding: 10px; border-top: 1px solid #e9d5ff; text-align: right;">{{hours}}</td></tr>
            {{/each}}
            <tr style="background-color: #faf5ff; font-weight: bold;"><td colspan="2" style="padding: 10px; border-top: 2px solid #8b5cf6;">Total Hours:</td><td style="padding: 10px; border-top: 2px solid #8b5cf6; text-align: right;">{{totalHours}}</td></tr>
          </table>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{timesheetUrl}}" style="display: inline-block; background-color: #8b5cf6; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px;">Submit Timesheet</a>
          </div>
          <p style="font-size: 12px; color: #999999; margin: 25px 0 0; text-align: center;">Late submissions may delay your paycheck</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Timesheet Reminder\n\nHi {{firstName}},\n\nDon't forget to submit your timesheet for the pay period ending {{payPeriodEnd}}.\n\nDue By: {{dueDate}}\n\nTotal Hours This Period: {{totalHours}}\n\nSubmit your timesheet: {{timesheetUrl}}\n\nLate submissions may delay your paycheck.",
    variables: ["firstName", "payPeriodEnd", "dueDate", "totalHours", "timesheetUrl"],
    isActive: true
  },

  // Continue with remaining templates...
  // Engagement & Communication Templates (5)
  {
    name: "Monthly Newsletter",
    templateKey: "monthly_newsletter",
    description: "Monthly company updates and news",
    category: "communication",
    subjectLine: "{{monthName}} Newsletter - Updates from {{companyName}}",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 32px; font-weight: bold;">{{monthName}} Newsletter</h1>
          <p style="color: #e0e7ff; margin: 10px 0 0;">{{companyName}}</p>
        </td></tr>
        <tr><td style="padding: 40px;">
          <h2 style="color: #667eea; margin: 0 0 20px;">📢 This Month's Highlights</h2>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 30px;">{{highlightsText}}</p>
          
          <h3 style="color: #667eea; margin: 30px 0 15px;">🌟 Employee Spotlight</h3>
          <div style="background-color: #f8f9fa; border-radius: 8px; padding: 20px; margin-bottom: 30px;">
            <p style="margin: 0; color: #333333;">{{employeeSpotlight}}</p>
          </div>
          
          <h3 style="color: #667eea; margin: 30px 0 15px;">📅 Upcoming Events</h3>
          <ul style="color: #333333; line-height: 24px;">
            <li>{{event1}}</li>
            <li>{{event2}}</li>
            <li>{{event3}}</li>
          </ul>
          
          <div style="background-color: #eff6ff; border-radius: 8px; padding: 20px; margin: 30px 0;">
            <h3 style="color: #1e40af; margin: 0 0 10px;">💡 Training Tip of the Month</h3>
            <p style="margin: 0; color: #1e3a8a;">{{trainingTip}}</p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{readMoreUrl}}" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 6px; font-weight: bold;">Read Full Newsletter</a>
          </div>
        </td></tr>
        <tr><td style="background-color: #f8f9fa; padding: 20px; text-align: center; border-top: 1px solid #e0e0e0;">
          <p style="margin: 0; font-size: 14px; color: #666666;">{{companyName}} | {{companyAddress}}</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "{{monthName}} Newsletter - {{companyName}}\n\nThis Month's Highlights:\n{{highlightsText}}\n\nEmployee Spotlight:\n{{employeeSpotlight}}\n\nUpcoming Events:\n• {{event1}}\n• {{event2}}\n• {{event3}}\n\nTraining Tip of the Month:\n{{trainingTip}}\n\nRead more: {{readMoreUrl}}",
    variables: ["monthName", "companyName", "highlightsText", "employeeSpotlight", "event1", "event2", "event3", "trainingTip", "readMoreUrl", "companyAddress"],
    isActive: true
  },
  {
    name: "Birthday Wishes",
    templateKey: "birthday_wishes",
    description: "Birthday greeting for employees",
    category: "communication",
    subjectLine: "Happy Birthday, {{firstName}}! 🎂",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; border: 3px solid #f59e0b;">
        <tr><td style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 50px; text-align: center;">
          <div style="font-size: 80px; margin-bottom: 20px;">🎉</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 36px; font-weight: bold;">Happy Birthday!</h1>
        </td></tr>
        <tr><td style="padding: 40px; text-align: center;">
          <p style="font-size: 20px; color: #333333; margin: 0 0 25px;">Dear {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 30px;">Wishing you a wonderful birthday filled with joy, laughter, and all the things that make you smile!</p>
          <div style="background-color: #fffbeb; border-radius: 8px; padding: 30px; margin: 30px 0;">
            <p style="margin: 0 0 15px; font-size: 18px; color: #92400e;">🎂 A little something from us...</p>
            <p style="margin: 0; font-size: 24px; font-weight: bold; color: #f59e0b;">{{giftDetails}}</p>
          </div>
          <p style="font-size: 14px; line-height: 22px; color: #666666; margin: 30px 0;">Thank you for being such a valuable member of our team. We hope this year brings you health, happiness, and success!</p>
          <p style="font-size: 16px; color: #333333; margin: 30px 0 0; font-weight: bold;">With warmest wishes,<br>The {{companyName}} Team</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Happy Birthday, {{firstName}}! 🎉\n\nWishing you a wonderful birthday filled with joy, laughter, and all the things that make you smile!\n\n🎂 A little something from us:\n{{giftDetails}}\n\nThank you for being such a valuable member of our team. We hope this year brings you health, happiness, and success!\n\nWith warmest wishes,\nThe {{companyName}} Team",
    variables: ["firstName", "giftDetails", "companyName"],
    isActive: true
  },
  {
    name: "Work Anniversary",
    templateKey: "work_anniversary",
    description: "Celebrate employee work anniversary",
    category: "communication",
    subjectLine: "Happy Work Anniversary, {{firstName}}! 🎊",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 50px; text-align: center;">
          <div style="font-size: 70px; margin-bottom: 15px;">🎊</div>
          <h1 style="color: #ffffff; margin: 0 0 10px; font-size: 32px; font-weight: bold;">Congratulations!</h1>
          <p style="color: #d1fae5; margin: 0; font-size: 20px;">{{yearsOfService}} Years with {{companyName}}</p>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 18px; color: #333333; margin: 0 0 25px; text-align: center;">Dear {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 30px;">Today marks {{yearsOfService}} incredible year(s) since you joined our team. Your dedication, compassion, and commitment to providing exceptional care have made a lasting impact on countless lives.</p>
          <div style="background-color: #f0fdf4; border-radius: 8px; padding: 30px; margin: 30px 0; text-align: center;">
            <p style="margin: 0 0 15px; font-size: 16px; color: #065f46;">Thank you for {{yearsOfService}} years of:</p>
            <ul style="list-style: none; padding: 0; margin: 0;">
              <li style="margin: 10px 0; color: #10b981; font-size: 18px;">✓ Exceptional Care</li>
              <li style="margin: 10px 0; color: #10b981; font-size: 18px;">✓ Unwavering Dedication</li>
              <li style="margin: 10px 0; color: #10b981; font-size: 18px;">✓ Positive Impact</li>
            </ul>
          </div>
          <p style="font-size: 14px; line-height: 22px; color: #666666; margin: 30px 0;">Here's to many more years of working together and making a difference in our community!</p>
          <p style="font-size: 16px; color: #333333; margin: 30px 0 0; font-weight: bold; text-align: center;">With appreciation,<br>{{managerName}}<br>{{companyName}}</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Congratulations on {{yearsOfService}} Years with {{companyName}}!\n\nDear {{firstName}},\n\nToday marks {{yearsOfService}} incredible year(s) since you joined our team. Your dedication, compassion, and commitment to providing exceptional care have made a lasting impact on countless lives.\n\nThank you for {{yearsOfService}} years of:\n✓ Exceptional Care\n✓ Unwavering Dedication\n✓ Positive Impact\n\nHere's to many more years of working together and making a difference in our community!\n\nWith appreciation,\n{{managerName}}\n{{companyName}}",
    variables: ["firstName", "yearsOfService", "companyName", "managerName"],
    isActive: true
  },
  {
    name: "Survey Request",
    templateKey: "survey_request",
    description: "Request employee feedback via survey",
    category: "communication",
    subjectLine: "We Value Your Feedback - Quick Survey",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background-color: #3b82f6; padding: 35px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 15px;">📋</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 28px;">Your Feedback Matters</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">We're committed to making {{companyName}} the best place to work, and your input is crucial to that mission. We'd love to hear your thoughts!</p>
          <div style="background-color: #eff6ff; border-radius: 8px; padding: 25px; margin: 25px 0;">
            <h3 style="color: #1e40af; margin: 0 0 15px;">📊 Survey Topic: {{surveyTopic}}</h3>
            <p style="margin: 0 0 10px; color: #333333;"><strong>Estimated Time:</strong> {{estimatedTime}} minutes</p>
            <p style="margin: 0; color: #333333;"><strong>Closes:</strong> {{closeDate}}</p>
          </div>
          <div style="background-color: #fef3c7; border-radius: 6px; padding: 20px; margin: 25px 0;">
            <p style="margin: 0; font-size: 14px; color: #92400e;"><strong>🔒 Your responses are confidential</strong> and will be used solely to improve our workplace and services.</p>
          </div>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{surveyUrl}}" style="display: inline-block; background-color: #3b82f6; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px;">Take Survey Now</a>
          </div>
          <p style="font-size: 14px; color: #666666; margin: 25px 0 0; text-align: center;">Thank you for taking the time to share your thoughts!</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Your Feedback Matters\n\nHi {{firstName}},\n\nWe're committed to making {{companyName}} the best place to work, and your input is crucial to that mission. We'd love to hear your thoughts!\n\nSurvey Topic: {{surveyTopic}}\nEstimated Time: {{estimatedTime}} minutes\nCloses: {{closeDate}}\n\n🔒 Your responses are confidential and will be used solely to improve our workplace and services.\n\nTake survey: {{surveyUrl}}\n\nThank you for taking the time to share your thoughts!",
    variables: ["firstName", "companyName", "surveyTopic", "estimatedTime", "closeDate", "surveyUrl"],
    isActive: true
  },
  {
    name: "Team Update",
    templateKey: "team_update",
    description: "Important company or team announcements",
    category: "communication",
    subjectLine: "Important Update: {{updateTitle}}",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background: linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%); padding: 35px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 15px;">📢</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 28px;">Team Update</h1>
          <p style="color: #ede9fe; margin: 10px 0 0;">{{updateDate}}</p>
        </td></tr>
        <tr><td style="padding: 40px;">
          <h2 style="color: #8b5cf6; margin: 0 0 20px; font-size: 24px;">{{updateTitle}}</h2>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">{{updateContent}}</p>
          <div style="background-color: #faf5ff; border-left: 4px solid #8b5cf6; padding: 20px; margin: 25px 0;">
            <h3 style="color: #6d28d9; margin: 0 0 10px;">Key Points:</h3>
            <ul style="color: #333333; margin: 10px 0 0; padding-left: 20px; line-height: 24px;">
              <li>{{keyPoint1}}</li>
              <li>{{keyPoint2}}</li>
              <li>{{keyPoint3}}</li>
            </ul>
          </div>
          <div style="background-color: #dbeafe; border-radius: 6px; padding: 20px; margin: 25px 0;">
            <p style="margin: 0 0 10px; font-weight: bold; color: #1e40af;">💡 What This Means for You:</p>
            <p style="margin: 0; font-size: 14px; color: #1e3a8a;">{{impactDescription}}</p>
          </div>
          <p style="font-size: 14px; color: #666666; margin: 30px 0 0; padding-top: 20px; border-top: 1px solid #e0e0e0;">Questions? Contact {{contactName}} at {{contactEmail}}</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Team Update - {{updateDate}}\n\n{{updateTitle}}\n\n{{updateContent}}\n\nKey Points:\n• {{keyPoint1}}\n• {{keyPoint2}}\n• {{keyPoint3}}\n\nWhat This Means for You:\n{{impactDescription}}\n\nQuestions? Contact {{contactName}} at {{contactEmail}}",
    variables: ["updateDate", "updateTitle", "updateContent", "keyPoint1", "keyPoint2", "keyPoint3", "impactDescription", "contactName", "contactEmail"],
    isActive: true
  },

  // Re-engagement & Follow-up Templates (4)
  {
    name: "Follow-up After Interview",
    templateKey: "follow_up_after_interview",
    description: "Thank you and next steps after interview",
    category: "recruitment",
    subjectLine: "Thank You for Your Time - Next Steps",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background-color: #3b82f6; padding: 35px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 28px;">Thank You!</h1>
          <p style="color: #bfdbfe; margin: 10px 0 0;">For taking the time to interview with us</p>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">Thank you for taking the time to speak with us about the {{positionTitle}} position. It was great learning more about your experience and qualifications.</p>
          <div style="background-color: #eff6ff; border-radius: 8px; padding: 25px; margin: 25px 0;">
            <h3 style="color: #1e40af; margin: 0 0 15px;">📋 Next Steps:</h3>
            <p style="margin: 0; color: #333333; line-height: 22px;">{{nextStepsDescription}}</p>
          </div>
          <div style="background-color: #fef3c7; border-radius: 6px; padding: 20px; margin: 25px 0;">
            <p style="margin: 0 0 10px; font-weight: bold; color: #92400e;">⏰ Timeline:</p>
            <p style="margin: 0; font-size: 14px; color: #78350f;">We aim to make a decision by {{decisionDate}}. You should hear from us within {{timeframe}}.</p>
          </div>
          <p style="font-size: 14px; line-height: 22px; color: #666666; margin: 25px 0;">In the meantime, if you have any questions, please don't hesitate to reach out.</p>
          <p style="font-size: 16px; color: #333333; margin: 30px 0 0; font-weight: bold;">Best regards,<br>{{interviewerName}}<br>{{companyName}}</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Thank You for Your Time\n\nHi {{firstName}},\n\nThank you for taking the time to speak with us about the {{positionTitle}} position. It was great learning more about your experience and qualifications.\n\nNext Steps:\n{{nextStepsDescription}}\n\nTimeline:\nWe aim to make a decision by {{decisionDate}}. You should hear from us within {{timeframe}}.\n\nIn the meantime, if you have any questions, please don't hesitate to reach out.\n\nBest regards,\n{{interviewerName}}\n{{companyName}}",
    variables: ["firstName", "positionTitle", "nextStepsDescription", "decisionDate", "timeframe", "interviewerName", "companyName"],
    isActive: true
  },
  {
    name: "Re-engage Inactive Candidate",
    templateKey: "reengage_inactive_candidate",
    description: "Reach out to candidates who haven't completed application",
    category: "recruitment",
    subjectLine: "We'd Still Love to Hear from You, {{firstName}}",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 35px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 28px;">Don't Miss This Opportunity!</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">We noticed you started an application for the {{positionTitle}} position but didn't finish. We'd still love to consider you for this role!</p>
          <div style="background-color: #fffbeb; border: 2px solid #f59e0b; border-radius: 8px; padding: 25px; margin: 25px 0;">
            <h3 style="color: #92400e; margin: 0 0 15px;">Why Join Our Team?</h3>
            <ul style="color: #333333; margin: 10px 0 0; padding-left: 20px; line-height: 24px;">
              <li>Flexible scheduling to fit your life</li>
              <li>Competitive pay and benefits</li>
              <li>Supportive, caring team environment</li>
              <li>Opportunities for growth and advancement</li>
            </ul>
          </div>
          <p style="font-size: 14px; line-height: 22px; color: #666666; margin: 25px 0;">Completing your application only takes a few minutes. We're excited to learn more about you!</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{continueApplicationUrl}}" style="display: inline-block; background-color: #f59e0b; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px;">Complete Your Application</a>
          </div>
          <p style="font-size: 12px; color: #999999; margin: 25px 0 0; text-align: center;">This opportunity won't last forever - apply today!</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Don't Miss This Opportunity!\n\nHi {{firstName}},\n\nWe noticed you started an application for the {{positionTitle}} position but didn't finish. We'd still love to consider you for this role!\n\nWhy Join Our Team?\n• Flexible scheduling to fit your life\n• Competitive pay and benefits\n• Supportive, caring team environment\n• Opportunities for growth and advancement\n\nCompleting your application only takes a few minutes. We're excited to learn more about you!\n\nComplete your application: {{continueApplicationUrl}}\n\nThis opportunity won't last forever - apply today!",
    variables: ["firstName", "positionTitle", "continueApplicationUrl"],
    isActive: true
  },
  {
    name: "Check-in After Start",
    templateKey: "check_in_after_start",
    description: "Check-in with new employees after first week",
    category: "onboarding",
    subjectLine: "How's Your First Week Going, {{firstName}}?",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background-color: #10b981; padding: 35px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 15px;">👋</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 28px;">How Are You Settling In?</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">Congratulations on completing your first week with {{companyName}}! We wanted to check in and see how things are going.</p>
          <div style="background-color: #f0fdf4; border-radius: 8px; padding: 25px; margin: 25px 0;">
            <h3 style="color: #065f46; margin: 0 0 15px;">We'd love to hear about:</h3>
            <ul style="color: #333333; margin: 10px 0 0; padding-left: 20px; line-height: 24px;">
              <li>How your orientation and training went</li>
              <li>Your experience with your first clients</li>
              <li>Any questions or concerns you might have</li>
              <li>Ideas or feedback about how we can support you better</li>
            </ul>
          </div>
          <p style="font-size: 14px; line-height: 22px; color: #666666; margin: 25px 0;">Your feedback is incredibly valuable and helps us ensure all new team members have a great experience.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{feedbackFormUrl}}" style="display: inline-block; background-color: #10b981; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 6px; font-weight: bold; margin-right: 10px;">Share Feedback</a>
            <a href="{{scheduleCallUrl}}" style="display: inline-block; background-color: #ffffff; color: #10b981; text-decoration: none; padding: 12px 28px; border-radius: 6px; font-weight: bold; border: 2px solid #10b981;">Schedule a Call</a>
          </div>
          <p style="font-size: 14px; color: #666666; margin: 30px 0 0; padding-top: 20px; border-top: 1px solid #e0e0e0;">Remember, we're here to support you every step of the way!</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "How Are You Settling In?\n\nHi {{firstName}},\n\nCongratulations on completing your first week with {{companyName}}! We wanted to check in and see how things are going.\n\nWe'd love to hear about:\n• How your orientation and training went\n• Your experience with your first clients\n• Any questions or concerns you might have\n• Ideas or feedback about how we can support you better\n\nYour feedback is incredibly valuable and helps us ensure all new team members have a great experience.\n\nShare feedback: {{feedbackFormUrl}}\nSchedule a call: {{scheduleCallUrl}}\n\nRemember, we're here to support you every step of the way!",
    variables: ["firstName", "companyName", "feedbackFormUrl", "scheduleCallUrl"],
    isActive: true
  },
  {
    name: "We Miss You",
    templateKey: "we_miss_you",
    description: "Reach out to inactive employees",
    category: "communication",
    subjectLine: "We Miss You, {{firstName}} - Let's Reconnect",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background: linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%); padding: 40px; text-align: center;">
          <div style="font-size: 60px; margin-bottom: 15px;">💜</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 32px; font-weight: bold;">We Miss You!</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">We've noticed it's been a while since you've taken a shift with us. We wanted to reach out and let you know that you're still an important part of our team.</p>
          <div style="background-color: #faf5ff; border-radius: 8px; padding: 25px; margin: 25px 0;">
            <h3 style="color: #6d28d9; margin: 0 0 15px;">What's New at {{companyName}}:</h3>
            <ul style="color: #333333; margin: 10px 0 0; padding-left: 20px; line-height: 24px;">
              <li>{{update1}}</li>
              <li>{{update2}}</li>
              <li>{{update3}}</li>
            </ul>
          </div>
          <p style="font-size: 14px; line-height: 22px; color: #666666; margin: 25px 0;">We'd love to have you back. If your schedule has changed or if there's anything we can do to make working with us easier, please let us know.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{viewShiftsUrl}}" style="display: inline-block; background-color: #8b5cf6; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px; margin-right: 10px;">View Available Shifts</a>
            <a href="{{contactUsUrl}}" style="display: inline-block; background-color: #ffffff; color: #8b5cf6; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px; border: 2px solid #8b5cf6;">Contact Us</a>
          </div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "We Miss You!\n\nHi {{firstName}},\n\nWe've noticed it's been a while since you've taken a shift with us. We wanted to reach out and let you know that you're still an important part of our team.\n\nWhat's New at {{companyName}}:\n• {{update1}}\n• {{update2}}\n• {{update3}}\n\nWe'd love to have you back. If your schedule has changed or if there's anything we can do to make working with us easier, please let us know.\n\nView shifts: {{viewShiftsUrl}}\nContact us: {{contactUsUrl}}",
    variables: ["firstName", "companyName", "update1", "update2", "update3", "viewShiftsUrl", "contactUsUrl"],
    isActive: true
  },

  // Administrative & HR Templates (4)
  {
    name: "Document Request",
    templateKey: "document_request",
    description: "Request missing or updated documents",
    category: "administrative",
    subjectLine: "Action Required: {{documentType}} Needed",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background-color: #ef4444; padding: 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 10px;">📄</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 26px;">Document Request</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">We need you to upload the following document(s) to complete your employee file:</p>
          <div style="background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 25px; margin: 25px 0;">
            <h3 style="color: #991b1b; margin: 0 0 15px;">Required Document:</h3>
            <p style="margin: 0 0 10px; font-size: 18px; font-weight: bold; color: #333333;">{{documentType}}</p>
            <p style="margin: 0; color: #666666; font-size: 14px;">{{documentDescription}}</p>
          </div>
          <div style="background-color: #fffbeb; border-radius: 6px; padding: 20px; margin: 25px 0;">
            <p style="margin: 0 0 10px; font-weight: bold; color: #92400e;">⏰ Deadline:</p>
            <p style="margin: 0; font-size: 14px; color: #78350f;">Please upload by <strong>{{deadline}}</strong> to avoid any delays in scheduling or payroll.</p>
          </div>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{uploadUrl}}" style="display: inline-block; background-color: #ef4444; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px;">Upload Document</a>
          </div>
          <p style="font-size: 14px; color: #666666; margin: 30px 0 0; padding-top: 20px; border-top: 1px solid #e0e0e0;">Questions? Contact HR at {{hrEmail}} or {{hrPhone}}</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Document Request\n\nHi {{firstName}},\n\nWe need you to upload the following document(s) to complete your employee file:\n\nRequired Document: {{documentType}}\n{{documentDescription}}\n\nDeadline: Please upload by {{deadline}} to avoid any delays in scheduling or payroll.\n\nUpload document: {{uploadUrl}}\n\nQuestions? Contact HR at {{hrEmail}} or {{hrPhone}}",
    variables: ["firstName", "documentType", "documentDescription", "deadline", "uploadUrl", "hrEmail", "hrPhone"],
    isActive: true
  },
  {
    name: "Payroll Update",
    templateKey: "payroll_update",
    description: "Payroll processing notification",
    category: "administrative",
    subjectLine: "Payroll Processed - {{payPeriod}}",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background-color: #10b981; padding: 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 10px;">💰</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 26px;">Payroll Processed</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">Your payroll for the period ending {{payPeriod}} has been processed successfully.</p>
          <table width="100%" cellpadding="15" style="background-color: #f0fdf4; border-radius: 8px; margin: 25px 0;">
            <tr><td style="border-bottom: 1px solid #bbf7d0; padding: 15px;"><strong style="color: #065f46;">Pay Period:</strong></td><td style="border-bottom: 1px solid #bbf7d0; padding: 15px; text-align: right;">{{payPeriod}}</td></tr>
            <tr><td style="border-bottom: 1px solid #bbf7d0; padding: 15px;"><strong style="color: #065f46;">Total Hours:</strong></td><td style="border-bottom: 1px solid #bbf7d0; padding: 15px; text-align: right;">{{totalHours}}</td></tr>
            <tr><td style="border-bottom: 1px solid #bbf7d0; padding: 15px;"><strong style="color: #065f46;">Gross Pay:</strong></td><td style="border-bottom: 1px solid #bbf7d0; padding: 15px; text-align: right;">{{grossPay}}</td></tr>
            <tr><td style="padding: 15px;"><strong style="color: #065f46;">Payment Date:</strong></td><td style="padding: 15px; text-align: right; font-size: 18px; font-weight: bold;">{{paymentDate}}</td></tr>
          </table>
          <div style="background-color: #dbeafe; border-radius: 6px; padding: 20px; margin: 25px 0;">
            <p style="margin: 0; font-size: 14px; color: #1e40af;">Your payment will be deposited via direct deposit on {{paymentDate}}. Please allow 1-2 business days for the funds to appear in your account.</p>
          </div>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{viewPaystubUrl}}" style="display: inline-block; background-color: #10b981; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 6px; font-weight: bold;">View Pay Stub</a>
          </div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Payroll Processed\n\nHi {{firstName}},\n\nYour payroll for the period ending {{payPeriod}} has been processed successfully.\n\nPay Period: {{payPeriod}}\nTotal Hours: {{totalHours}}\nGross Pay: {{grossPay}}\nPayment Date: {{paymentDate}}\n\nYour payment will be deposited via direct deposit on {{paymentDate}}. Please allow 1-2 business days for the funds to appear in your account.\n\nView pay stub: {{viewPaystubUrl}}",
    variables: ["firstName", "payPeriod", "totalHours", "grossPay", "paymentDate", "viewPaystubUrl"],
    isActive: true
  },
  {
    name: "Policy Update",
    templateKey: "policy_update",
    description: "Notification of policy or procedure changes",
    category: "administrative",
    subjectLine: "Important: Policy Update - {{policyName}}",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background-color: #f59e0b; padding: 30px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 10px;">📋</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 26px;">Policy Update</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">We're writing to inform you of an important update to our <strong>{{policyName}}</strong>.</p>
          <div style="background-color: #fffbeb; border: 2px solid #f59e0b; border-radius: 8px; padding: 25px; margin: 25px 0;">
            <h3 style="color: #92400e; margin: 0 0 15px;">Summary of Changes:</h3>
            <p style="margin: 0; color: #333333; line-height: 22px;">{{changesSummary}}</p>
          </div>
          <div style="background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 20px; margin: 25px 0;">
            <p style="margin: 0 0 10px; font-weight: bold; color: #991b1b;">⏰ Effective Date:</p>
            <p style="margin: 0; font-size: 16px; color: #7f1d1d;">{{effectiveDate}}</p>
          </div>
          <p style="font-size: 14px; line-height: 22px; color: #666666; margin: 25px 0;">Please review the updated policy carefully. You'll be asked to acknowledge that you've read and understood these changes.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{reviewPolicyUrl}}" style="display: inline-block; background-color: #f59e0b; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px;">Review & Acknowledge</a>
          </div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Policy Update\n\nHi {{firstName}},\n\nWe're writing to inform you of an important update to our {{policyName}}.\n\nSummary of Changes:\n{{changesSummary}}\n\nEffective Date: {{effectiveDate}}\n\nPlease review the updated policy carefully. You'll be asked to acknowledge that you've read and understood these changes.\n\nReview & acknowledge: {{reviewPolicyUrl}}",
    variables: ["firstName", "policyName", "changesSummary", "effectiveDate", "reviewPolicyUrl"],
    isActive: true
  },
  {
    name: "Performance Review Scheduled",
    templateKey: "performance_review_scheduled",
    description: "Notification of upcoming performance review",
    category: "administrative",
    subjectLine: "Your Performance Review is Scheduled - {{reviewDate}}",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); padding: 35px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 15px;">📊</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 28px;">Performance Review</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">Your {{reviewPeriod}} performance review has been scheduled. This is a great opportunity to discuss your accomplishments, goals, and career development.</p>
          <table width="100%" cellpadding="15" style="background-color: #eff6ff; border-radius: 8px; margin: 25px 0;">
            <tr><td style="border-bottom: 1px solid #dbeafe; padding: 15px;"><strong style="color: #1e40af;">📅 Date:</strong><br><span style="color: #333333; font-size: 18px;">{{reviewDate}}</span></td></tr>
            <tr><td style="border-bottom: 1px solid #dbeafe; padding: 15px;"><strong style="color: #1e40af;">🕐 Time:</strong><br><span style="color: #333333; font-size: 18px;">{{reviewTime}}</span></td></tr>
            <tr><td style="border-bottom: 1px solid #dbeafe; padding: 15px;"><strong style="color: #1e40af;">👤 Reviewer:</strong><br><span style="color: #333333;">{{reviewerName}}, {{reviewerTitle}}</span></td></tr>
            <tr><td style="padding: 15px;"><strong style="color: #1e40af;">📍 Location:</strong><br><span style="color: #333333;">{{location}}</span></td></tr>
          </table>
          <div style="background-color: #fef3c7; border-radius: 6px; padding: 20px; margin: 25px 0;">
            <h3 style="color: #92400e; margin: 0 0 15px;">📝 How to Prepare:</h3>
            <ul style="margin: 10px 0 0; padding-left: 20px; color: #78350f; line-height: 22px;">
              <li>Review your goals from the last review period</li>
              <li>Think about your key accomplishments</li>
              <li>Consider areas where you'd like to grow</li>
              <li>Prepare questions about career development</li>
            </ul>
          </div>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{selfEvaluationUrl}}" style="display: inline-block; background-color: #3b82f6; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 6px; font-weight: bold; margin-right: 10px;">Complete Self-Evaluation</a>
            <a href="{{calendarUrl}}" style="display: inline-block; background-color: #ffffff; color: #3b82f6; text-decoration: none; padding: 12px 28px; border-radius: 6px; font-weight: bold; border: 2px solid #3b82f6;">Add to Calendar</a>
          </div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Performance Review Scheduled\n\nHi {{firstName}},\n\nYour {{reviewPeriod}} performance review has been scheduled.\n\n📅 Date: {{reviewDate}}\n🕐 Time: {{reviewTime}}\n👤 Reviewer: {{reviewerName}}, {{reviewerTitle}}\n📍 Location: {{location}}\n\nHow to Prepare:\n• Review your goals from the last review period\n• Think about your key accomplishments\n• Consider areas where you'd like to grow\n• Prepare questions about career development\n\nComplete self-evaluation: {{selfEvaluationUrl}}\nAdd to calendar: {{calendarUrl}}",
    variables: ["firstName", "reviewPeriod", "reviewDate", "reviewTime", "reviewerName", "reviewerTitle", "location", "selfEvaluationUrl", "calendarUrl"],
    isActive: true
  }
];
