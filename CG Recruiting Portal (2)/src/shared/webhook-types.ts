export const EVENT_TYPE_DESCRIPTIONS: Record<string, string> = {
  application_submitted: "Triggered when a candidate completes their application. Sends complete applicant data including personal info, contact details, skills, certifications, work preferences, employment history, and background check information - perfect for syncing to your CRM.",
  candidate_scraped: "Triggered when a new candidate is scraped from a job board. Sends candidate data including name, contact info, location, certifications, experience, and source information - perfect for automatically adding leads to your CRM.",
  interview_1_completed: "Triggered when Interview 1 (video/avatar) is completed",
  interview_2_completed: "Triggered when Interview 2 (video/avatar) is completed",
  application_audio_recorded: "Triggered when audio recording from the application is saved",
  application_screenshots_captured: "Triggered when screenshots from the application are captured"
};
