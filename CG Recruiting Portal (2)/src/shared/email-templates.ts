// src/shared/email-templates.ts
/**
 * Email template system for caregiver recruitment and management
 */

export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

export interface ApplicationReceivedEmailData {
  firstName: string;
  lastName: string;
  phoneInterviewDate?: string;
}

export interface InterviewScheduledEmailData {
  firstName: string;
  lastName: string;
  interviewType: 'phone' | 'in-person';
  interviewDate: string;
  interviewTime: string;
  location?: string;
  interviewerName?: string;
}

export interface JobOfferEmailData {
  firstName: string;
  lastName: string;
  position: string;
  startDate: string;
  hourlyRate: string;
}

export interface OrientationScheduledEmailData {
  firstName: string;
  lastName: string;
  orientationDate: string;
  orientationTime: string;
  location: string;
  documentsNeeded: string[];
}

// ============================================================================
// Application Received Email
// ============================================================================

export function getApplicationReceivedEmail(data: ApplicationReceivedEmailData): EmailTemplate {
  const subject = `Application Received - Welcome to Visiting Angels!`;
  
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Application Received</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f5f5f5;">
  <table width="100%" cellspacing="0" cellpadding="0" style="background-color: #f5f5f5; min-height: 100vh;">
    <tr>
      <td align="center" style="padding: 20px 0;">
        <table width="600" cellspacing="0" cellpadding="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border: 1px solid #e0e0e0; border-radius: 8px; box-shadow: 0 8px 25px rgba(0,0,0,0.12), 0 4px 10px rgba(0,0,0,0.08);">
          
          <!-- Header -->
          <tr>
            <td style="padding: 25px 30px 20px 30px; background-color: #1a5a96; border-radius: 8px 8px 0 0; position: relative;">
              <div style="position: absolute; top: 0; left: 0; right: 0; height: 4px; background: linear-gradient(90deg, #ffeb99, #a8e6cf, #ffd3b6); border-radius: 8px 8px 0 0;"></div>
              <table width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td width="100" align="right" valign="middle" style="padding-right: 16px;">
                    <img src="https://www.scvisitingangels.com/Email/images/Dove80x75-Transp.png" alt="Visiting Angels" width="80" height="75" style="display: block;">
                  </td>
                  <td align="center" valign="middle">
                    <h1 style="margin: 0; font-size: 26px; line-height: 1.3; color: #ffffff; font-weight: bold; letter-spacing: 0.5px;">Application Received!</h1>
                    <div style="height: 2px; background-color: #ffeb99; margin: 10px auto; width: 90%; max-width: 300px;"></div>
                    <div style="font-size: 17px; color: rgba(255,255,255,0.9); margin-top: 10px; line-height: 1.4; letter-spacing: 0.3px;">Thank You for completing your application</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding: 30px;">
              
              <!-- Hero Image -->
              <table width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 20px;">
                <tr>
                  <td>
                    <img src="https://www.jotform.com/uploads/DanielRadulescu/form_files/CG-blurredBG.68f6f973c2ab64.47488749.png" alt="Caregiver" width="100%" style="display: block; border-radius: 6px; border: 1px solid #cfcfcf; max-width: 100%; height: auto;">
                  </td>
                </tr>
              </table>

              <!-- Thank You Message -->
              <table width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 30px;">
                <tr>
                  <td style="text-align: center;">
                    <p style="margin: 0; color: #333333; font-size: 16px; line-height: 1.5;">
                      We sincerely appreciate you taking the time to complete your application. Your interest in joining our team means so much to us. Thank you for your dedication and commitment to providing quality care!
                    </p>
                  </td>
                </tr>
              </table>

              <!-- Section Header -->
              <table width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 20px;">
                <tr>
                  <td style="padding: 10px;">
                    <div style="color: #02698e; font-weight: 600; font-size: 18px; padding-bottom: 12px; border-bottom: 2px solid #f0f0f0;">
                      So, what happens next?
                    </div>
                  </td>
                </tr>
              </table>

              <!-- Process Steps -->
              <table width="100%" cellspacing="0" cellpadding="0" style="border-radius: 6px; border: 1px solid #e0e0e0; overflow: hidden; margin-bottom: 20px; box-shadow: 0 8px 25px rgba(0,0,0,0.12), 0 4px 10px rgba(0,0,0,0.08);">
                
                <!-- Step 1: Application -->
                <tr>
                  <td style="background-color: #f0f8ff; padding: 16px 20px;">
                    <table width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td width="44" valign="middle" style="padding-right: 16px;">
                          <div style="width: 44px; height: 44px; background: #CBEFE0; border-radius: 12px; border: 1px solid #d6d6d6; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: bold; color: #000000; text-align: center; line-height: 44px;">1</div>
                        </td>
                        <td valign="middle">
                          <div style="color: #333333; font-weight: bold; margin-bottom: 4px; font-size: 16px;">
                            Application - <span style="color: #0e8f11;">Done</span>
                          </div>
                          <div style="color: #666666; font-size: 14px; line-height: 1.5;">
                            Submitting the standard application for employment online
                          </div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Step 2: Phone Interview -->
                <tr>
                  <td style="background-color: #fffde7; padding: 16px 20px;">
                    <table width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td width="44" valign="middle" style="padding-right: 16px;">
                          <div style="width: 44px; height: 44px; background: #CBDFF3; border-radius: 12px; border: 1px solid #d6d6d6; font-size: 18px; font-weight: bold; color: #000000; text-align: center; line-height: 44px;">2</div>
                        </td>
                        <td valign="middle">
                          <div style="color: #333333; font-weight: bold; margin-bottom: 4px; font-size: 16px;">
                            Interview 1 (Phone) - <span style="color: #8330cb;">Scheduled (We will confirm)</span>
                          </div>
                          <div style="color: #666666; font-size: 14px; line-height: 1.5;">
                            A phone interview with our recruiting department. <strong>We will call you!</strong>
                          </div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Step 3: In-Person Interview -->
                <tr>
                  <td style="background-color: #f0f8ff; padding: 16px 20px;">
                    <table width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td width="44" valign="middle" style="padding-right: 16px;">
                          <div style="width: 44px; height: 44px; background: #ECD7F5; border-radius: 12px; border: 1px solid #d6d6d6; font-size: 18px; font-weight: bold; color: #000000; text-align: center; line-height: 44px;">3</div>
                        </td>
                        <td valign="middle">
                          <div style="color: #333333; font-weight: bold; margin-bottom: 4px; font-size: 16px;">
                            Interview 2 (In person) - <span style="color: #d00a0e;">To Be Completed</span>
                          </div>
                          <div style="color: #666666; font-size: 14px; line-height: 1.5;">
                            An in-person interview with our administrative staff.
                          </div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Step 4: Job Offer & Onboarding -->
                <tr>
                  <td style="background-color: #fffde7; padding: 16px 20px;">
                    <table width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td width="44" valign="middle" style="padding-right: 16px;">
                          <div style="width: 44px; height: 44px; background: #FEDBCF; border-radius: 12px; border: 1px solid #d6d6d6; font-size: 18px; font-weight: bold; color: #000000; text-align: center; line-height: 44px;">4</div>
                        </td>
                        <td valign="middle">
                          <div style="color: #333333; font-weight: bold; margin-bottom: 4px; font-size: 16px;">
                            Job Offer, New Hire Process - <span style="color: #d00a0e;">To Be Completed</span>
                          </div>
                          <div style="color: #666666; font-size: 14px; line-height: 1.5;">
                            Orientation, Drug Screen, Background Check, and Paperwork
                          </div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

              </table>

              <!-- Contact Section -->
              <table width="100%" cellspacing="0" cellpadding="0" style="margin-bottom: 20px;">
                <tr>
                  <td style="padding: 10px;">
                    <div style="color: #02698e; font-weight: 600; font-size: 18px; padding-bottom: 12px; border-bottom: 2px solid #f0f0f0;">
                      Have Questions? Reach out!
                    </div>
                  </td>
                </tr>
              </table>

              <table width="100%" cellspacing="0" cellpadding="0" style="background-color: #f0f9f5; border: 1px solid #e0e0e0; border-radius: 6px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);">
                <tr>
                  <td style="padding: 20px;">
                    <p style="margin: 0 0 12px 0; color: #666666; font-size: 14px; line-height: 1.5;">
                      Please feel free to contact our recruiting department at any time, and we would be happy to help you with any questions, concerns, or status updates.
                    </p>
                    <p style="margin: 0; color: #666666; font-size: 14px; line-height: 1.5;">
                      Our phone number is <a href="tel:8642446300" style="color: #1a5a96; text-decoration: none; font-weight: 500; border-bottom: 1px solid #a8e6cf; padding-bottom: 1px;">(864) 244-6300</a>, and our email is <a href="mailto:jobs@scvisitingangels.com" style="color: #1a5a96; text-decoration: none; font-weight: 500; border-bottom: 1px solid #a8e6cf; padding-bottom: 1px;">jobs@scvisitingangels.com</a>.
                    </p>
                    <p style="margin: 16px 0 0 0; color: #666666; font-size: 14px; line-height: 1.5; text-align: center;">
                      <strong>We look forward to speaking with you for your first interview!</strong>
                    </p>
                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 0;">
              <table width="100%" cellspacing="0" cellpadding="0" style="background-color: #1a1a2e;">
                <tr>
                  <td align="center">
                    <img src="https://scvisitingangels.com/Email/images/VA-Footer.png" alt="Visiting Angels Footer" width="600" height="200" style="display: block; width: 100%; max-width: 600px; border: 2px solid #e0e0e0;">
                  </td>
                </tr>
              </table>

              <table width="100%" cellspacing="0" cellpadding="0" style="background-color: #238C7A;">
                <tr>
                  <td style="padding: 8px; text-align: center; color: #ffffff; font-size: 8.5px; line-height: 1.2;">
                    Visiting Angels • Senior Homecare by Angels • 864-244-6300 • www.VisitingAngels.com
                  </td>
                </tr>
              </table>

              <table width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="padding: 0; height: 4px; background: linear-gradient(90deg, #ffeb99, #a8e6cf, #ffd3b6);"></td>
                </tr>
              </table>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  const text = `
Application Received!

Dear ${data.firstName} ${data.lastName},

Thank you for completing your application with Visiting Angels! We sincerely appreciate your interest in joining our team.

What happens next?

1. Application - DONE
   You've successfully submitted your application online.

2. Interview 1 (Phone) - SCHEDULED
   A phone interview with our recruiting department. We will call you!

3. Interview 2 (In person) - TO BE COMPLETED
   An in-person interview with our administrative staff.

4. Job Offer & New Hire Process - TO BE COMPLETED
   Orientation, Drug Screen, Background Check, and Paperwork

Have Questions?
Please feel free to contact our recruiting department at any time.

Phone: (864) 244-6300
Email: jobs@scvisitingangels.com

We look forward to speaking with you for your first interview!

Best regards,
Visiting Angels Team
  `;

  return { subject, html, text };
}

// ============================================================================
// Interview Scheduled Email
// ============================================================================

export function getInterviewScheduledEmail(data: InterviewScheduledEmailData): EmailTemplate {
  const interviewTypeLabel = data.interviewType === 'phone' ? 'Phone Interview' : 'In-Person Interview';
  const subject = `${interviewTypeLabel} Scheduled - ${data.interviewDate}`;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Interview Scheduled</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f5f5f5;">
  <table width="100%" cellspacing="0" cellpadding="0" style="background-color: #f5f5f5;">
    <tr>
      <td align="center" style="padding: 20px 0;">
        <table width="600" cellspacing="0" cellpadding="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
          
          <tr>
            <td style="padding: 30px; background-color: #1a5a96; color: #ffffff; border-radius: 8px 8px 0 0;">
              <h1 style="margin: 0 0 10px 0; font-size: 28px;">${interviewTypeLabel} Scheduled</h1>
              <p style="margin: 0; font-size: 16px; opacity: 0.9;">We're excited to meet with you!</p>
            </td>
          </tr>

          <tr>
            <td style="padding: 30px;">
              <p style="margin: 0 0 20px 0; font-size: 16px; line-height: 1.6; color: #333333;">
                Dear ${data.firstName} ${data.lastName},
              </p>

              <p style="margin: 0 0 20px 0; font-size: 16px; line-height: 1.6; color: #333333;">
                Your ${data.interviewType === 'phone' ? 'phone' : 'in-person'} interview has been scheduled. Please see the details below:
              </p>

              <table width="100%" cellspacing="0" cellpadding="0" style="background-color: #f0f8ff; border-left: 4px solid #1a5a96; margin-bottom: 20px;">
                <tr>
                  <td style="padding: 20px;">
                    <p style="margin: 0 0 10px 0; font-size: 14px; color: #666666; text-transform: uppercase; letter-spacing: 1px;">Interview Details</p>
                    <p style="margin: 0 0 8px 0; font-size: 16px; color: #333333;"><strong>Date:</strong> ${data.interviewDate}</p>
                    <p style="margin: 0 0 8px 0; font-size: 16px; color: #333333;"><strong>Time:</strong> ${data.interviewTime}</p>
                    ${data.location ? `<p style="margin: 0 0 8px 0; font-size: 16px; color: #333333;"><strong>Location:</strong> ${data.location}</p>` : ''}
                    ${data.interviewerName ? `<p style="margin: 0; font-size: 16px; color: #333333;"><strong>Interviewer:</strong> ${data.interviewerName}</p>` : ''}
                  </td>
                </tr>
              </table>

              <p style="margin: 0 0 20px 0; font-size: 16px; line-height: 1.6; color: #333333;">
                If you need to reschedule or have any questions, please contact us at <a href="tel:8642446300" style="color: #1a5a96; text-decoration: none; font-weight: 500;">(864) 244-6300</a> or <a href="mailto:jobs@scvisitingangels.com" style="color: #1a5a96; text-decoration: none; font-weight: 500;">jobs@scvisitingangels.com</a>.
              </p>

              <p style="margin: 0; font-size: 16px; line-height: 1.6; color: #333333;">
                We look forward to speaking with you!
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding: 20px 30px; background-color: #f5f5f5; border-radius: 0 0 8px 8px; text-align: center; font-size: 14px; color: #666666;">
              <p style="margin: 0;">Visiting Angels • Senior Homecare by Angels</p>
              <p style="margin: 5px 0 0 0;">(864) 244-6300 • www.VisitingAngels.com</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  const text = `
${interviewTypeLabel} Scheduled

Dear ${data.firstName} ${data.lastName},

Your ${data.interviewType === 'phone' ? 'phone' : 'in-person'} interview has been scheduled.

Interview Details:
- Date: ${data.interviewDate}
- Time: ${data.interviewTime}
${data.location ? `- Location: ${data.location}` : ''}
${data.interviewerName ? `- Interviewer: ${data.interviewerName}` : ''}

If you need to reschedule or have any questions, please contact us at (864) 244-6300 or jobs@scvisitingangels.com.

We look forward to speaking with you!

Best regards,
Visiting Angels Team
  `;

  return { subject, html, text };
}

// ============================================================================
// Job Offer Email
// ============================================================================

export function getJobOfferEmail(data: JobOfferEmailData): EmailTemplate {
  const subject = `Congratulations! Job Offer from Visiting Angels`;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Job Offer</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f5f5f5;">
  <table width="100%" cellspacing="0" cellpadding="0" style="background-color: #f5f5f5;">
    <tr>
      <td align="center" style="padding: 20px 0;">
        <table width="600" cellspacing="0" cellpadding="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
          
          <tr>
            <td style="padding: 30px; background: linear-gradient(135deg, #1a5a96, #238C7A); color: #ffffff; border-radius: 8px 8px 0 0; text-align: center;">
              <h1 style="margin: 0 0 10px 0; font-size: 32px;">🎉 Congratulations!</h1>
              <p style="margin: 0; font-size: 18px; opacity: 0.95;">You've been offered a position with Visiting Angels</p>
            </td>
          </tr>

          <tr>
            <td style="padding: 30px;">
              <p style="margin: 0 0 20px 0; font-size: 16px; line-height: 1.6; color: #333333;">
                Dear ${data.firstName} ${data.lastName},
              </p>

              <p style="margin: 0 0 20px 0; font-size: 16px; line-height: 1.6; color: #333333;">
                We are pleased to offer you the position of <strong>${data.position}</strong> at Visiting Angels!
              </p>

              <table width="100%" cellspacing="0" cellpadding="0" style="background-color: #f0f9f5; border-left: 4px solid #238C7A; margin-bottom: 20px;">
                <tr>
                  <td style="padding: 20px;">
                    <p style="margin: 0 0 10px 0; font-size: 14px; color: #666666; text-transform: uppercase; letter-spacing: 1px;">Offer Details</p>
                    <p style="margin: 0 0 8px 0; font-size: 16px; color: #333333;"><strong>Position:</strong> ${data.position}</p>
                    <p style="margin: 0 0 8px 0; font-size: 16px; color: #333333;"><strong>Start Date:</strong> ${data.startDate}</p>
                    <p style="margin: 0; font-size: 16px; color: #333333;"><strong>Hourly Rate:</strong> ${data.hourlyRate}</p>
                  </td>
                </tr>
              </table>

              <p style="margin: 0 0 20px 0; font-size: 16px; line-height: 1.6; color: #333333;">
                The next steps in the onboarding process include:
              </p>

              <ul style="margin: 0 0 20px 0; padding-left: 20px; color: #333333;">
                <li style="margin-bottom: 8px;">Complete background check and drug screening</li>
                <li style="margin-bottom: 8px;">Attend orientation training</li>
                <li style="margin-bottom: 8px;">Complete new hire paperwork</li>
              </ul>

              <p style="margin: 0 0 20px 0; font-size: 16px; line-height: 1.6; color: #333333;">
                We will be in touch shortly with more details. If you have any questions, please contact us at <a href="tel:8642446300" style="color: #1a5a96; text-decoration: none; font-weight: 500;">(864) 244-6300</a>.
              </p>

              <p style="margin: 0; font-size: 16px; line-height: 1.6; color: #333333;">
                Welcome to the Visiting Angels family!
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding: 20px 30px; background-color: #f5f5f5; border-radius: 0 0 8px 8px; text-align: center; font-size: 14px; color: #666666;">
              <p style="margin: 0;">Visiting Angels • Senior Homecare by Angels</p>
              <p style="margin: 5px 0 0 0;">(864) 244-6300 • www.VisitingAngels.com</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  const text = `
Congratulations! Job Offer from Visiting Angels

Dear ${data.firstName} ${data.lastName},

We are pleased to offer you the position of ${data.position} at Visiting Angels!

Offer Details:
- Position: ${data.position}
- Start Date: ${data.startDate}
- Hourly Rate: ${data.hourlyRate}

The next steps in the onboarding process include:
- Complete background check and drug screening
- Attend orientation training
- Complete new hire paperwork

We will be in touch shortly with more details. If you have any questions, please contact us at (864) 244-6300.

Welcome to the Visiting Angels family!

Best regards,
Visiting Angels Team
  `;

  return { subject, html, text };
}

// ============================================================================
// Orientation Scheduled Email
// ============================================================================

export function getOrientationScheduledEmail(data: OrientationScheduledEmailData): EmailTemplate {
  const subject = `Orientation Scheduled - ${data.orientationDate}`;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Orientation Scheduled</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f5f5f5;">
  <table width="100%" cellspacing="0" cellpadding="0" style="background-color: #f5f5f5;">
    <tr>
      <td align="center" style="padding: 20px 0;">
        <table width="600" cellspacing="0" cellpadding="0" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
          
          <tr>
            <td style="padding: 30px; background-color: #238C7A; color: #ffffff; border-radius: 8px 8px 0 0;">
              <h1 style="margin: 0 0 10px 0; font-size: 28px;">Orientation Scheduled</h1>
              <p style="margin: 0; font-size: 16px; opacity: 0.9;">Welcome to Visiting Angels!</p>
            </td>
          </tr>

          <tr>
            <td style="padding: 30px;">
              <p style="margin: 0 0 20px 0; font-size: 16px; line-height: 1.6; color: #333333;">
                Dear ${data.firstName} ${data.lastName},
              </p>

              <p style="margin: 0 0 20px 0; font-size: 16px; line-height: 1.6; color: #333333;">
                Your orientation has been scheduled. Please see the details below:
              </p>

              <table width="100%" cellspacing="0" cellpadding="0" style="background-color: #fffde7; border-left: 4px solid #238C7A; margin-bottom: 20px;">
                <tr>
                  <td style="padding: 20px;">
                    <p style="margin: 0 0 10px 0; font-size: 14px; color: #666666; text-transform: uppercase; letter-spacing: 1px;">Orientation Details</p>
                    <p style="margin: 0 0 8px 0; font-size: 16px; color: #333333;"><strong>Date:</strong> ${data.orientationDate}</p>
                    <p style="margin: 0 0 8px 0; font-size: 16px; color: #333333;"><strong>Time:</strong> ${data.orientationTime}</p>
                    <p style="margin: 0; font-size: 16px; color: #333333;"><strong>Location:</strong> ${data.location}</p>
                  </td>
                </tr>
              </table>

              ${data.documentsNeeded.length > 0 ? `
              <p style="margin: 0 0 12px 0; font-size: 16px; line-height: 1.6; color: #333333;">
                <strong>Please bring the following documents:</strong>
              </p>

              <ul style="margin: 0 0 20px 0; padding-left: 20px; color: #333333;">
                ${data.documentsNeeded.map(doc => `<li style="margin-bottom: 8px;">${doc}</li>`).join('')}
              </ul>
              ` : ''}

              <p style="margin: 0 0 20px 0; font-size: 16px; line-height: 1.6; color: #333333;">
                If you have any questions or need to reschedule, please contact us at <a href="tel:8642446300" style="color: #238C7A; text-decoration: none; font-weight: 500;">(864) 244-6300</a> or <a href="mailto:jobs@scvisitingangels.com" style="color: #238C7A; text-decoration: none; font-weight: 500;">jobs@scvisitingangels.com</a>.
              </p>

              <p style="margin: 0; font-size: 16px; line-height: 1.6; color: #333333;">
                We're excited to have you join our team!
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding: 20px 30px; background-color: #f5f5f5; border-radius: 0 0 8px 8px; text-align: center; font-size: 14px; color: #666666;">
              <p style="margin: 0;">Visiting Angels • Senior Homecare by Angels</p>
              <p style="margin: 5px 0 0 0;">(864) 244-6300 • www.VisitingAngels.com</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  const text = `
Orientation Scheduled

Dear ${data.firstName} ${data.lastName},

Your orientation has been scheduled.

Orientation Details:
- Date: ${data.orientationDate}
- Time: ${data.orientationTime}
- Location: ${data.location}

${data.documentsNeeded.length > 0 ? `
Please bring the following documents:
${data.documentsNeeded.map(doc => `- ${doc}`).join('\n')}
` : ''}

If you have any questions or need to reschedule, please contact us at (864) 244-6300 or jobs@scvisitingangels.com.

We're excited to have you join our team!

Best regards,
Visiting Angels Team
  `;

  return { subject, html, text };
}
