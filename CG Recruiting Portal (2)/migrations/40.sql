
-- Enhance message_templates table with more fields for comprehensive email management
CREATE TABLE email_templates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  template_key TEXT NOT NULL UNIQUE,
  description TEXT,
  category TEXT,
  subject_line TEXT,
  html_content TEXT NOT NULL,
  plain_text_content TEXT,
  variables TEXT,
  is_active BOOLEAN DEFAULT 1,
  usage_count INTEGER DEFAULT 0,
  last_used_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_email_templates_category ON email_templates(category);
CREATE INDEX idx_email_templates_is_active ON email_templates(is_active);

-- Seed default email templates
INSERT INTO email_templates (name, template_key, description, category, subject_line, html_content, plain_text_content, variables) VALUES
(
  'Welcome to Visiting Angels',
  'welcome_email',
  'Initial welcome email for new candidates',
  'recruitment',
  'Join Our Caring Team at Visiting Angels',
  '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;"><div style="max-width: 600px; margin: 0 auto; padding: 20px;"><div style="background: linear-gradient(135deg, #1a5a96 0%, #238C7A 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;"><h1 style="margin: 0;">Welcome to Visiting Angels!</h1></div><div style="background: white; padding: 30px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 8px 8px;"><p>Hi {{firstName}},</p><p>Thank you for your interest in joining our compassionate team at Visiting Angels. We''re excited to learn more about you!</p><p>Next steps:</p><ul><li>Complete your application</li><li>Schedule an interview</li><li>Join our caring community</li></ul><p>If you have any questions, please don''t hesitate to reach out to us at <a href="mailto:jobs@scvisitingangels.com">jobs@scvisitingangels.com</a> or call (864) 244-6300.</p><p>Best regards,<br><strong>Visiting Angels Recruitment Team</strong></p></div></div></body></html>',
  'Hi {{firstName}},\n\nThank you for your interest in joining our compassionate team at Visiting Angels. We''re excited to learn more about you!\n\nNext steps:\n- Complete your application\n- Schedule an interview\n- Join our caring community\n\nIf you have any questions, please reach out to us at jobs@scvisitingangels.com or call (864) 244-6300.\n\nBest regards,\nVisiting Angels Recruitment Team',
  '["firstName", "lastName", "email"]'
),
(
  'Interview Confirmation',
  'interview_confirmation',
  'Confirms scheduled interview with details',
  'interviews',
  'Your Interview is Confirmed - {{interviewDate}}',
  '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;"><div style="max-width: 600px; margin: 0 auto; padding: 20px;"><div style="background: linear-gradient(135deg, #1a5a96 0%, #238C7A 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;"><h1 style="margin: 0;">Interview Confirmed</h1></div><div style="background: white; padding: 30px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 8px 8px;"><p>Hi {{firstName}},</p><p>Your interview with Visiting Angels has been confirmed!</p><div style="background: #f0f8ff; border-left: 4px solid #1a5a96; padding: 15px; margin: 20px 0;"><p style="margin: 5px 0;"><strong>Date:</strong> {{interviewDate}}</p><p style="margin: 5px 0;"><strong>Time:</strong> {{interviewTime}}</p><p style="margin: 5px 0;"><strong>Type:</strong> {{interviewType}}</p><p style="margin: 5px 0;"><strong>Interviewer:</strong> {{interviewerName}}</p></div><p>Please arrive 10 minutes early and bring a valid photo ID.</p><p>We look forward to meeting you!</p><p>Best regards,<br><strong>Visiting Angels Recruitment Team</strong></p></div></div></body></html>',
  'Hi {{firstName}},\n\nYour interview with Visiting Angels has been confirmed!\n\nDate: {{interviewDate}}\nTime: {{interviewTime}}\nType: {{interviewType}}\nInterviewer: {{interviewerName}}\n\nPlease arrive 10 minutes early and bring a valid photo ID.\n\nWe look forward to meeting you!\n\nBest regards,\nVisiting Angels Recruitment Team',
  '["firstName", "interviewDate", "interviewTime", "interviewType", "interviewerName"]'
),
(
  '24-Hour Interview Reminder',
  'interview_reminder_24hr',
  'Reminder sent 24 hours before interview',
  'interviews',
  'Reminder: Your Interview Tomorrow at {{interviewTime}}',
  '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;"><div style="max-width: 600px; margin: 0 auto; padding: 20px;"><div style="background: linear-gradient(135deg, #1a5a96 0%, #238C7A 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;"><h1 style="margin: 0;">Interview Reminder</h1></div><div style="background: white; padding: 30px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 8px 8px;"><p>Hi {{firstName}},</p><p>This is a friendly reminder that your interview with Visiting Angels is scheduled for tomorrow!</p><div style="background: #fffde7; border-left: 4px solid #f39c12; padding: 15px; margin: 20px 0;"><p style="margin: 5px 0;"><strong>Tomorrow at {{interviewTime}}</strong></p><p style="margin: 5px 0;">{{interviewType}} Interview</p></div><p>Please remember to bring a valid photo ID. If you need to reschedule, please contact us as soon as possible.</p><p>See you tomorrow!</p><p>Best regards,<br><strong>Visiting Angels Recruitment Team</strong></p></div></div></body></html>',
  'Hi {{firstName}},\n\nThis is a friendly reminder that your interview with Visiting Angels is scheduled for tomorrow!\n\nTime: {{interviewTime}}\nType: {{interviewType}}\n\nPlease remember to bring a valid photo ID. If you need to reschedule, please contact us as soon as possible.\n\nSee you tomorrow!\n\nBest regards,\nVisiting Angels Recruitment Team',
  '["firstName", "interviewTime", "interviewType"]'
),
(
  'Application Received',
  'application_received',
  'Acknowledgment email when application is submitted',
  'recruitment',
  'Application Received - Thank You!',
  '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;"><div style="max-width: 600px; margin: 0 auto; padding: 20px;"><div style="background: linear-gradient(135deg, #1a5a96 0%, #238C7A 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;"><h1 style="margin: 0;">Application Received</h1></div><div style="background: white; padding: 30px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 8px 8px;"><p>Hi {{firstName}},</p><p>Thank you for submitting your application to Visiting Angels!</p><p>We have received your application and our recruitment team will review it carefully. You can expect to hear from us within 3-5 business days.</p><p>In the meantime, feel free to learn more about <a href="https://www.scvisitingangels.com" style="color: #1a5a96;">our company</a> and what makes Visiting Angels a great place to work.</p><p>If you have any questions, contact us at <a href="mailto:jobs@scvisitingangels.com">jobs@scvisitingangels.com</a> or (864) 244-6300.</p><p>Best regards,<br><strong>Visiting Angels Recruitment Team</strong></p></div></div></body></html>',
  'Hi {{firstName}},\n\nThank you for submitting your application to Visiting Angels!\n\nWe have received your application and our recruitment team will review it carefully. You can expect to hear from us within 3-5 business days.\n\nIf you have any questions, contact us at jobs@scvisitingangels.com or (864) 244-6300.\n\nBest regards,\nVisiting Angels Recruitment Team',
  '["firstName"]'
),
(
  'Interview Thank You',
  'post_interview_thankyou',
  'Thank you email sent after interview completion',
  'interviews',
  'Thank You for Your Interview',
  '<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;"><div style="max-width: 600px; margin: 0 auto; padding: 20px;"><div style="background: linear-gradient(135deg, #1a5a96 0%, #238C7A 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0;"><h1 style="margin: 0;">Thank You</h1></div><div style="background: white; padding: 30px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 8px 8px;"><p>Hi {{firstName}},</p><p>Thank you for taking the time to interview with us at Visiting Angels. It was a pleasure getting to know you!</p><p>We are currently reviewing all candidates and will be in touch with next steps soon. We appreciate your patience during this process.</p><p>If you have any questions in the meantime, please don''t hesitate to reach out.</p><p>Best regards,<br><strong>Visiting Angels Recruitment Team</strong></p></div></div></body></html>',
  'Hi {{firstName}},\n\nThank you for taking the time to interview with us at Visiting Angels. It was a pleasure getting to know you!\n\nWe are currently reviewing all candidates and will be in touch with next steps soon. We appreciate your patience during this process.\n\nIf you have any questions in the meantime, please don''t hesitate to reach out.\n\nBest regards,\nVisiting Angels Recruitment Team',
  '["firstName"]'
);
