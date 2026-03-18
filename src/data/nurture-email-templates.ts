/**
 * Email templates for candidate nurture campaigns
 * These correspond to the workflow templates in workflow-templates.ts
 */

export interface NurtureEmailTemplate {
  templateKey: string;
  subject: string;
  htmlContent: string;
  plainTextContent: string;
}

export const NURTURE_EMAIL_TEMPLATES: NurtureEmailTemplate[] = [
  // CG-Candidate Nurture Campaign
  {
    templateKey: "candidate_welcome",
    subject: "Great to meet you! Let's get started",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 32px; font-weight: bold;">Welcome! 👋</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">We're excited that you're interested in joining our caregiving team! You have the skills and experience we're looking for.</p>
          <div style="background-color: #f8f9fa; border-left: 4px solid #667eea; padding: 20px; margin: 25px 0;">
            <h3 style="margin: 0 0 15px; color: #667eea;">Why work with us?</h3>
            <ul style="margin: 10px 0 0; padding-left: 20px; color: #333333; line-height: 24px;">
              <li>Flexible scheduling that fits your life</li>
              <li>Competitive pay and benefits</li>
              <li>Supportive, caring team environment</li>
              <li>Make a real difference in people's lives</li>
            </ul>
          </div>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 25px 0;">Ready to get started? Complete your application to take the next step toward joining our team.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{applicationUrl}}" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px;">Complete Your Application</a>
          </div>
          <p style="font-size: 14px; color: #666666; margin: 30px 0 0; text-align: center;">Questions? Reply to this email or call us at (864) 244-6300</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Welcome!\n\nHi {{firstName}},\n\nWe're excited that you're interested in joining our caregiving team! You have the skills and experience we're looking for.\n\nWhy work with us?\n• Flexible scheduling that fits your life\n• Competitive pay and benefits\n• Supportive, caring team environment\n• Make a real difference in people's lives\n\nReady to get started? Complete your application: {{applicationUrl}}\n\nQuestions? Reply to this email or call us at (864) 244-6300"
  },
  {
    templateKey: "application_reminder",
    subject: "Ready to take the next step?",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background-color: #f59e0b; padding: 35px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 28px;">Still Interested? 🌟</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">We noticed you haven't finished your application yet. We understand life gets busy, but we don't want you to miss this opportunity!</p>
          <div style="background-color: #fffbeb; border: 2px solid #f59e0b; border-radius: 8px; padding: 25px; margin: 25px 0; text-align: center;">
            <p style="margin: 0 0 10px; font-size: 18px; color: #92400e; font-weight: bold;">Your application is just minutes away from completion</p>
            <p style="margin: 0; color: #78350f;">We've saved your progress and are excited to learn more about you!</p>
          </div>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 25px 0;">Join our team of compassionate caregivers making a difference every day.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{applicationUrl}}" style="display: inline-block; background-color: #f59e0b; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px;">Finish Your Application</a>
          </div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Still Interested?\n\nHi {{firstName}},\n\nWe noticed you haven't finished your application yet. We understand life gets busy, but we don't want you to miss this opportunity!\n\nYour application is just minutes away from completion. We've saved your progress and are excited to learn more about you!\n\nJoin our team of compassionate caregivers making a difference every day.\n\nFinish your application: {{applicationUrl}}"
  },
  {
    templateKey: "final_application_reminder",
    subject: "We'd love to hear from you",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); padding: 35px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 28px;">We're Still Here for You 💙</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">This is our final reminder about completing your application. We truly believe you'd be a great fit for our team, and we'd hate to see this opportunity pass you by.</p>
          <div style="background-color: #eff6ff; border-radius: 8px; padding: 25px; margin: 25px 0;">
            <p style="margin: 0 0 15px; font-size: 16px; color: #1e40af; font-weight: bold;">What you'll gain by joining us:</p>
            <ul style="margin: 10px 0 0; padding-left: 20px; color: #333333; line-height: 24px;">
              <li>Meaningful work that truly matters</li>
              <li>Professional growth opportunities</li>
              <li>Work-life balance with flexible hours</li>
              <li>Competitive compensation package</li>
            </ul>
          </div>
          <p style="font-size: 14px; line-height: 22px; color: #666666; margin: 25px 0;">If you've had a change of plans or have questions, we'd still love to hear from you. Just reply to this email.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{applicationUrl}}" style="display: inline-block; background-color: #3b82f6; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px;">Complete Application Now</a>
          </div>
          <p style="font-size: 12px; color: #999999; margin: 30px 0 0; text-align: center;">We'll keep your spot open for a little while longer</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "We're Still Here for You\n\nHi {{firstName}},\n\nThis is our final reminder about completing your application. We truly believe you'd be a great fit for our team.\n\nWhat you'll gain:\n• Meaningful work that truly matters\n• Professional growth opportunities\n• Work-life balance with flexible hours\n• Competitive compensation package\n\nIf you've had a change of plans or have questions, we'd still love to hear from you.\n\nComplete application: {{applicationUrl}}"
  },

  // CG-Applicant Campaign
  {
    templateKey: "interview1_invitation",
    subject: "Schedule Your First Interview",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 40px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 15px;">🎯</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 32px;">Let's Talk!</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">Great news! We've reviewed your application and would love to schedule your first interview to learn more about your caregiving experience.</p>
          <div style="background-color: #f0fdf4; border-radius: 8px; padding: 25px; margin: 25px 0;">
            <h3 style="margin: 0 0 15px; color: #065f46;">What to expect:</h3>
            <ul style="margin: 10px 0 0; padding-left: 20px; color: #333333; line-height: 24px;">
              <li>Casual 20-30 minute phone conversation</li>
              <li>Discussion about your experience and skills</li>
              <li>Learn about our team and available positions</li>
              <li>Ask any questions you have about the role</li>
            </ul>
          </div>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{schedulingUrl}}" style="display: inline-block; background-color: #10b981; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px;">Schedule Your Interview</a>
          </div>
          <p style="font-size: 14px; color: #666666; margin: 30px 0 0; text-align: center;">Looking forward to speaking with you soon!</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Let's Talk!\n\nHi {{firstName}},\n\nGreat news! We've reviewed your application and would love to schedule your first interview.\n\nWhat to expect:\n• Casual 20-30 minute phone conversation\n• Discussion about your experience and skills\n• Learn about our team and available positions\n• Ask any questions you have\n\nSchedule your interview: {{schedulingUrl}}\n\nLooking forward to speaking with you!"
  },
  {
    templateKey: "interview_prep",
    subject: "Prepare for Your Interview",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background-color: #8b5cf6; padding: 35px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 15px;">📝</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 28px;">Interview Tips</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">We wanted to share some tips to help you prepare for your upcoming interview:</p>
          <div style="background-color: #faf5ff; border-left: 4px solid #8b5cf6; padding: 20px; margin: 25px 0;">
            <h3 style="margin: 0 0 15px; color: #6d28d9;">What to Have Ready:</h3>
            <ul style="margin: 10px 0 0; padding-left: 20px; color: #333333; line-height: 24px;">
              <li>Your work history and references</li>
              <li>Any certifications (CNA, CPR, etc.)</li>
              <li>Questions about our company and the role</li>
              <li>Your availability and scheduling preferences</li>
            </ul>
          </div>
          <div style="background-color: #dbeafe; border-radius: 6px; padding: 20px; margin: 25px 0;">
            <p style="margin: 0; font-size: 14px; color: #1e40af;"><strong>💡 Tip:</strong> Find a quiet place for the call and have a pen and paper handy for notes.</p>
          </div>
          <p style="font-size: 14px; color: #666666; margin: 25px 0 0;">We're looking forward to learning more about you and your passion for caregiving!</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Interview Tips\n\nHi {{firstName}},\n\nHere are some tips to prepare for your interview:\n\nWhat to Have Ready:\n• Your work history and references\n• Any certifications (CNA, CPR, etc.)\n• Questions about our company and the role\n• Your availability and scheduling preferences\n\n💡 Tip: Find a quiet place for the call and have a pen and paper handy.\n\nWe're looking forward to learning more about you!"
  },

  // Interview completion campaigns
  {
    templateKey: "interview1_thankyou",
    subject: "Thank you for interviewing with us!",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background-color: #3b82f6; padding: 35px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 28px;">Thank You! 🙏</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">Thank you for taking the time to interview with us today. It was great learning more about your experience and passion for caregiving!</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">Our team is reviewing all candidates and we'll be in touch soon about next steps.</p>
          <div style="background-color: #eff6ff; border-radius: 6px; padding: 20px; margin: 25px 0;">
            <p style="margin: 0; font-size: 14px; color: #1e40af;">In the meantime, feel free to reach out if you have any questions!</p>
          </div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Thank You!\n\nHi {{firstName}},\n\nThank you for taking the time to interview with us today. It was great learning more about your experience and passion for caregiving!\n\nOur team is reviewing all candidates and we'll be in touch soon about next steps.\n\nFeel free to reach out if you have any questions!"
  },
  {
    templateKey: "interview2_invitation",
    subject: "You're moving forward - Schedule Interview 2",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 40px; text-align: center;">
          <div style="font-size: 60px; margin-bottom: 15px;">🎉</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 32px;">Congratulations!</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">We were impressed with your first interview and would like to invite you to a second interview with our team!</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{schedulingUrl}}" style="display: inline-block; background-color: #10b981; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px;">Schedule Interview 2</a>
          </div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Congratulations!\n\nHi {{firstName}},\n\nWe were impressed with your first interview and would like to invite you to a second interview with our team!\n\nSchedule Interview 2: {{schedulingUrl}}"
  },
  {
    templateKey: "interview2_thankyou",
    subject: "Great interview - Here's what's next",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background-color: #3b82f6; padding: 35px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 28px;">Thank You!</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">Thank you for completing your second interview. We're making our final decisions and will be in touch very soon!</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Thank You!\n\nHi {{firstName}},\n\nThank you for completing your second interview. We're making our final decisions and will be in touch very soon!"
  },
  {
    templateKey: "background_check_info",
    subject: "Background Check & Document Upload",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background-color: #8b5cf6; padding: 35px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 15px;">📋</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 28px;">Next Steps: Documentation</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">To continue your onboarding, we need to complete your background check and collect required documents.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{documentsUrl}}" style="display: inline-block; background-color: #8b5cf6; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px;">Upload Documents</a>
          </div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Next Steps: Documentation\n\nHi {{firstName}},\n\nTo continue your onboarding, we need to complete your background check and collect required documents.\n\nUpload documents: {{documentsUrl}}"
  },
  {
    templateKey: "orientation_welcome",
    subject: "Welcome! Your Orientation Starts Now",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center;">
          <div style="font-size: 60px; margin-bottom: 15px;">🎊</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 32px;">Welcome to Orientation!</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">Welcome to our team! Your orientation process begins now. We're excited to have you join us!</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{orientationUrl}}" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px;">Start Orientation</a>
          </div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Welcome to Orientation!\n\nHi {{firstName}},\n\nWelcome to our team! Your orientation process begins now. We're excited to have you join us!\n\nStart orientation: {{orientationUrl}}"
  },
  {
    templateKey: "orientation_checklist",
    subject: "Your First Week Checklist",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background-color: #f59e0b; padding: 35px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 15px;">✓</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 28px;">Your First Week</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">Here's a checklist to help you through your first week with us!</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{checklistUrl}}" style="display: inline-block; background-color: #f59e0b; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px;">View Checklist</a>
          </div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Your First Week\n\nHi {{firstName}},\n\nHere's a checklist to help you through your first week with us!\n\nView checklist: {{checklistUrl}}"
  },
  {
    templateKey: "new_hire_welcome",
    subject: "Welcome to the Team!",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 40px; text-align: center;">
          <div style="font-size: 60px; margin-bottom: 15px;">🎉</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 32px;">Welcome to the Team!</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">Congratulations on officially joining our caregiving team! We're thrilled to have you with us.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{portalUrl}}" style="display: inline-block; background-color: #10b981; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px;">Access Your Portal</a>
          </div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "Welcome to the Team!\n\nHi {{firstName}},\n\nCongratulations on officially joining our caregiving team! We're thrilled to have you with us.\n\nAccess your portal: {{portalUrl}}"
  },
  {
    templateKey: "new_hire_30day",
    subject: "How are you doing? 30-Day Check-in",
    htmlContent: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f5f5f5; padding: 40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" border="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden;">
        <tr><td style="background-color: #3b82f6; padding: 35px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 15px;">💬</div>
          <h1 style="color: #ffffff; margin: 0; font-size: 28px;">30-Day Check-in</h1>
        </td></tr>
        <tr><td style="padding: 40px;">
          <p style="font-size: 16px; color: #333333; margin: 0 0 20px;">Hi {{firstName}},</p>
          <p style="font-size: 16px; line-height: 24px; color: #333333; margin: 0 0 25px;">You've been with us for 30 days! How are things going? We'd love to hear your feedback and see if there's anything we can do to support you better.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="{{feedbackUrl}}" style="display: inline-block; background-color: #3b82f6; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 6px; font-weight: bold; font-size: 16px;">Share Your Feedback</a>
          </div>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    plainTextContent: "30-Day Check-in\n\nHi {{firstName}},\n\nYou've been with us for 30 days! How are things going? We'd love to hear your feedback.\n\nShare your feedback: {{feedbackUrl}}"
  }
];
