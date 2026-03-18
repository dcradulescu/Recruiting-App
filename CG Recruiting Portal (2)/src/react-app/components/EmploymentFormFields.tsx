import React from 'react';
import { ValidatedInput } from './ValidatedInput';
import { ValidatedSelect } from './ValidatedSelect';

// Comprehensive tooltip text for all fields
const TOOLTIPS = {
  // Personal Information
  firstName: "Enter your legal first name as it appears on your driver's license.",
  lastName: "Enter your legal last name as it appears on your driver's license.",
  maidenName: "If applicable, enter your maiden name or previous last name.",
  aliases: "Any other names you've used (nicknames, previous married names, etc.).",
  cellPhone: "Enter your current cell phone number where we can reach you.",
  homePhone: "Enter your home phone number if you have one.",
  birthDate: "Your date of birth is required for background check purposes.",
  email: "Enter a valid email address where you can receive important communications.",
  referralSource: "Let us know how you heard about this opportunity.",
  
  // Address
  currentAddress1: "Your current street address where you live now.",
  currentAddress2: "Apartment, suite, or unit number if applicable.",
  currentCity: "The city where you currently live.",
  currentState: "The state where you currently live.",
  currentZip: "Your current 5-digit ZIP code.",
  previousAddress1: "Your previous street address before your current residence.",
  previousAddress2: "Apartment, suite, or unit number of previous residence.",
  previousCity: "The city where you previously lived.",
  previousState: "The state where you previously lived.",
  previousZip: "Your previous 5-digit ZIP code.",
  livedInSC12Months: "SC Regulation 61-122 requires residency verification. If you answer No, you'll need to provide proof of previous residency.",
  livedInNY: "NY state has special background check requirements that applicants must complete themselves.",
  ownsVehicle: "Having reliable transportation is important for this position. HIPAA restrictions apply if using rideshares.",
  
  // Emergency Contact
  emergencyFirstName: "First name of person to contact in case of emergency.",
  emergencyLastName: "Last name of person to contact in case of emergency.",
  emergencyPhone: "Phone number where we can reach your emergency contact.",
  emergencyRelationship: "How this person is related to you (spouse, parent, sibling, friend, etc.).",
  
  // Documents
  driversLicense: "Required for identity verification and background check. Must be current and valid.",
  ssnCard: "Required for employment verification and tax purposes.",
  resume: "Optional - upload your current resume if you have one.",
  bankStatements: "May be required as proof of residency if you haven't lived in SC for 12 months.",
  rentUtilities: "May be required as proof of residency showing 12+ months at previous address.",
  payStubs: "May be required as proof of employment and residency in previous state.",
  
  // Education & Certifications
  yearsExperience: "Years of paid professional caregiving experience (not including family caregiving).",
  lastYearSchool: "Highest level of education you have completed.",
  certification: "Enter your certification, even if expired. Certifications demonstrate a knowledge level that is verified by your certification.",
  certState: "The state where your certification was issued.",
  certActive: "Is this certification currently active/valid, or has it expired?",
  specialTraining: "Any additional training, workshops, or specialized courses you've completed related to caregiving.",
  
  // Skills (updated for 0-5 numeric scale)
  skillAmbulation: "Rate 0-5: Helping clients walk safely, providing support and balance assistance.",
  skillBedBath: "Rate 0-5: Bathing a client while they remain in bed, including washing and proper hygiene.",
  skillShower: "Rate 0-5: Assisting clients with showering, ensuring safety and proper hygiene.",
  skillTubBath: "Rate 0-5: Helping clients safely get in/out of bathtub and assisting with bathing.",
  skillDressing: "Rate 0-5: Helping clients put on and remove clothing, shoes, and accessories.",
  skillIncontinenceCleaning: "Rate 0-5: Cleaning and providing hygiene care after incontinence episodes.",
  skillChangeAdultBriefs: "Rate 0-5: Changing adult diapers/briefs and maintaining proper hygiene.",
  skillFeeding: "Rate 0-5: Assisting clients with eating meals, including proper positioning and pace.",
  skillCatheterCare: "Rate 0-5: Managing and maintaining urinary catheters, including cleaning and monitoring.",
  skillMedicationReminders: "Rate 0-5: Reminding clients to take prescribed medications at proper times (not administering).",
  skillOralHygiene: "Rate 0-5: Assisting with tooth brushing, mouth care, and maintaining oral health.",
  skillDentures: "Rate 0-5: Helping with removal, cleaning, and insertion of dentures or partial plates.",
  skillOxygen: "Rate 0-5: Monitoring oxygen equipment and assisting clients who use supplemental oxygen.",
  skillRepositioning: "Rate 0-5: Moving and repositioning bedridden clients to prevent pressure sores.",
  skillBedBound: "Rate 0-5: Caring for clients who are unable to leave their bed, including all ADLs in bed.",
  skillToileting: "Rate 0-5: Assisting clients with using the toilet, commode, or bedpan safely.",
  skillTransferring: "Rate 0-5: Moving clients between bed, chair, wheelchair, or other surfaces safely.",
  skillGateBelt: "Rate 0-5: Using a gait belt (transfer belt) to safely assist with walking and transfers.",
  skillHoyerLift: "Rate 0-5: Operating a Hoyer lift - a mechanical device for lifting bed-bound patients.",
  skillTransferBoard: "Rate 0-5: Using a transfer board (slide board) to help clients move between surfaces.",
  skillDiabetes: "Rate 0-5: Caring for clients with diabetes, monitoring blood sugar, and understanding diabetic needs.",
  skillStroke: "Rate 0-5: Caring for stroke survivors, understanding paralysis, speech, and mobility challenges.",
  skillCHF: "Rate 0-5: Caring for clients with Congestive Heart Failure - understanding fluid retention and breathing issues.",
  skillParkinsons: "Rate 0-5: Caring for clients with Parkinson's disease - understanding tremors and movement difficulties.",
  skillEndOfLife: "Rate 0-5: Providing compassionate care for clients in their final stages of life.",
  skillVitalSigns: "Rate 0-5: Measuring and recording blood pressure, pulse, temperature, and respirations.",
  skillFallPrecautions: "Rate 0-5: Implementing safety measures to prevent falls, including environmental assessment.",
  
  // Caregiver Category
  caregiverCategory: "Select the category that matches both your skills AND your willingness to perform those duties.",
  doNotWorkWith: "List any conditions or situations you prefer not to work with (pets, smoking, specific conditions, etc.).",
  lightHousekeeping: "Are you willing to perform light housekeeping tasks as part of caregiving duties?",
  negativeTBTest: "Have you had a negative tuberculosis (TB) test within the last year?",
  accommodationNeeded: "Do you require any workplace accommodations under the ADA?",
  accommodationDetails: "Describe what accommodation you need and how it affects your work.",
  
  // Work History
  company: "Name of the company or employer.",
  position: "Your job title or role at this company.",
  startDate: "Month and year you started this job.",
  endDate: "Month and year you left this job (or current if still employed).",
  startingPay: "Your hourly rate when you started this position.",
  endingPay: "Your hourly rate when you left (or current rate if still employed).",
  supervisorName: "Name of your direct supervisor or manager.",
  supervisorPhone: "Phone number where we can reach your supervisor for reference.",
  supervisorEmail: "Email address for your supervisor.",
  jobDuties: "Brief description of your main responsibilities and tasks.",
  leaveReason: "Reason for leaving this position (seeking growth, relocation, better opportunity, etc.).",
  
  // Background Check
  isUSCitizen: "Are you legally authorized to work in the United States?",
  hasCriminalRecord: "Have you ever been convicted of a misdemeanor or felony, or have any pending cases?",
  criminalExplanation: "Provide details about any convictions or pending cases. Having a record doesn't automatically disqualify you.",
  ssn: "Required for background check and employment verification.",
  gender: "Your gender identity.",
  ethnicity: "Optional - used for equal employment opportunity reporting only.",
  
  // Job Preferences
  desiredPay: "What hourly wage are you seeking? Our typical range is $15-22/hour depending on experience and certifications.",
  idealHours: "How many hours per week would you like to work?",
  desiredStartDate: "When are you available to begin working?",
  daysOrNights: "Do you prefer day shifts or night shifts?",
  availableWeekends: "Are you available and willing to work weekends? Weekend availability increases pay rates.",
  fullOrPartTime: "Are you seeking full-time (30+ hours) or part-time employment?",
  trueAvailability: "Describe your actual availability - specific days, times, any restrictions or commitments.",
  lookingForInTeam: "What matters most to you in your next job? (flexible schedule, supportive team, growth opportunities, etc.)"
};

export interface EmploymentFormData {
  // Hidden field for recruiter tracking
  recruiterEmail: string;
  
  // Personal Information
  firstName: string;
  lastName: string;
  maidenName: string;
  aliases: string;
  cellPhone: string;
  homePhone: string;
  birthDate: string;
  email: string;
  referralSource: string;
  
  // Current Address
  currentAddress1: string;
  currentAddress2: string;
  currentCity: string;
  currentState: string;
  currentZip: string;
  
  // Previous Address
  previousAddress1: string;
  previousAddress2: string;
  previousCity: string;
  previousState: string;
  previousZip: string;
  
  livedInSC12Months: string;
  livedInNY: string;
  ownsVehicle: string;
  
  // Emergency Contact
  emergencyFirstName: string;
  emergencyLastName: string;
  emergencyPhone: string;
  emergencyRelationship: string;
  
  // Education and Certifications
  resumeUrl: string;
  yearsExperience: string;
  
  // Document Uploads
  driversLicenseUrl: string;
  bankStatementsUrl: string;
  rentUtilitiesUrl: string;
  payStubsUrl: string;
  ssnCardUrl: string;
  lastYearSchool: string;
  cert1: string;
  cert1State: string;
  cert1Active: string;
  cert2: string;
  cert2State: string;
  cert2Active: string;
  cert3: string;
  cert3State: string;
  cert3Active: string;
  cert4: string;
  cert4State: string;
  cert4Active: string;
  specialTraining: string;
  
  // Skills - 27 experience level fields (dropdown values)
  skillAmbulation: string;
  skillBedBath: string;
  skillShower: string;
  skillTubBath: string;
  skillDressing: string;
  skillIncontinenceCleaning: string;
  skillChangeAdultBriefs: string;
  skillFeeding: string;
  skillCatheterCare: string;
  skillMedicationReminders: string;
  skillOralHygiene: string;
  skillDentures: string;
  skillOxygen: string;
  skillRepositioning: string;
  skillBedBound: string;
  skillToileting: string;
  skillTransferring: string;
  skillGateBelt: string;
  skillHoyerLift: string;
  skillTransferBoard: string;
  skillDiabetes: string;
  skillStroke: string;
  skillCHF: string;
  skillParkinsons: string;
  skillEndOfLife: string;
  skillVitalSigns: string;
  skillFallPrecautions: string;
  
  // Caregiver Category
  caregiverCategory: string;
  doNotWorkWith: string;
  lightHousekeepingOk: string;
  negativeTBTest: string;
  accommodationNeeded: string;
  accommodationDetails: string;
  
  // Last Job
  lastCompany: string;
  lastPosition: string;
  lastStartDate: string;
  lastEndDate: string;
  lastStartingPay: string;
  lastEndingPay: string;
  lastSupervisorName: string;
  lastSupervisorPhone: string;
  lastSupervisorEmail: string;
  lastJobDuties: string;
  lastLeaveReason: string;
  
  // Previous Job
  prevCompany: string;
  prevPosition: string;
  prevStartDate: string;
  prevEndDate: string;
  prevStartingPay: string;
  prevEndingPay: string;
  prevSupervisorName: string;
  prevSupervisorPhone: string;
  prevSupervisorEmail: string;
  prevJobDuties: string;
  prevLeaveReason: string;
  
  // Background Check
  isUSCitizen: string;
  hasCriminalRecord: string;
  criminalExplanation: string;
  ssn: string;
  gender: string;
  ethnicity: string;
  
  // Job Preferences
  desiredHourlyPay: string;
  idealHoursPerWeek: string;
  desiredStartDate: string;
  daysOrNights: string;
  availableWeekends: string;
  fullOrPartTime: string;
  trueAvailability: string;
  lookingForInTeam: string;
}

export const INITIAL_FORM_DATA: EmploymentFormData = {
  recruiterEmail: '',
  firstName: '',
  lastName: '',
  maidenName: '',
  aliases: '',
  cellPhone: '',
  homePhone: '',
  birthDate: '',
  email: '',
  referralSource: '',
  currentAddress1: '',
  currentAddress2: '',
  currentCity: '',
  currentState: 'SC',
  currentZip: '',
  previousAddress1: '',
  previousAddress2: '',
  previousCity: '',
  previousState: '',
  previousZip: '',
  livedInSC12Months: 'Yes',
  livedInNY: 'No',
  ownsVehicle: 'Yes',
  emergencyFirstName: '',
  emergencyLastName: '',
  emergencyPhone: '',
  emergencyRelationship: '',
  resumeUrl: '',
  yearsExperience: '',
  driversLicenseUrl: '',
  bankStatementsUrl: '',
  rentUtilitiesUrl: '',
  payStubsUrl: '',
  ssnCardUrl: '',
  lastYearSchool: '',
  cert1: '',
  cert1State: '',
  cert1Active: '',
  cert2: '',
  cert2State: '',
  cert2Active: '',
  cert3: '',
  cert3State: '',
  cert3Active: '',
  cert4: '',
  cert4State: '',
  cert4Active: '',
  specialTraining: '',
  skillAmbulation: '',
  skillBedBath: '',
  skillShower: '',
  skillTubBath: '',
  skillDressing: '',
  skillIncontinenceCleaning: '',
  skillChangeAdultBriefs: '',
  skillFeeding: '',
  skillCatheterCare: '',
  skillMedicationReminders: '',
  skillOralHygiene: '',
  skillDentures: '',
  skillOxygen: '',
  skillRepositioning: '',
  skillBedBound: '',
  skillToileting: '',
  skillTransferring: '',
  skillGateBelt: '',
  skillHoyerLift: '',
  skillTransferBoard: '',
  skillDiabetes: '',
  skillStroke: '',
  skillCHF: '',
  skillParkinsons: '',
  skillEndOfLife: '',
  skillVitalSigns: '',
  skillFallPrecautions: '',
  caregiverCategory: '',
  doNotWorkWith: '',
  lightHousekeepingOk: 'Yes',
  negativeTBTest: 'Yes',
  accommodationNeeded: '',
  accommodationDetails: '',
  lastCompany: '',
  lastPosition: '',
  lastStartDate: '',
  lastEndDate: '',
  lastStartingPay: '',
  lastEndingPay: '',
  lastSupervisorName: '',
  lastSupervisorPhone: '',
  lastSupervisorEmail: '',
  lastJobDuties: '',
  lastLeaveReason: '',
  prevCompany: '',
  prevPosition: '',
  prevStartDate: '',
  prevEndDate: '',
  prevStartingPay: '',
  prevEndingPay: '',
  prevSupervisorName: '',
  prevSupervisorPhone: '',
  prevSupervisorEmail: '',
  prevJobDuties: '',
  prevLeaveReason: '',
  isUSCitizen: 'Yes',
  hasCriminalRecord: 'No',
  criminalExplanation: '',
  ssn: '',
  gender: '',
  ethnicity: '',
  desiredHourlyPay: '',
  idealHoursPerWeek: '',
  desiredStartDate: '',
  daysOrNights: '',
  availableWeekends: 'Yes',
  fullOrPartTime: '',
  trueAvailability: '',
  lookingForInTeam: ''
};

// Skill definitions with labels
const SKILLS = [
  { key: 'skillAmbulation', label: 'Ambulation' },
  { key: 'skillBedBath', label: 'Bed Bath' },
  { key: 'skillShower', label: 'Shower' },
  { key: 'skillTubBath', label: 'Tub Bath' },
  { key: 'skillDressing', label: 'Dressing' },
  { key: 'skillIncontinenceCleaning', label: 'Incontinence Cleaning' },
  { key: 'skillChangeAdultBriefs', label: 'Change Adult Briefs' },
  { key: 'skillFeeding', label: 'Feeding a Patient' },
  { key: 'skillCatheterCare', label: 'Catheter Care' },
  { key: 'skillMedicationReminders', label: 'Medication Reminders' },
  { key: 'skillOralHygiene', label: 'Oral Hygiene' },
  { key: 'skillDentures', label: 'Dentures / Partials' },
  { key: 'skillOxygen', label: 'Oxygen' },
  { key: 'skillRepositioning', label: 'Repositioning in Bed' },
  { key: 'skillBedBound', label: 'Bed Bound' },
  { key: 'skillToileting', label: 'Toileting' },
  { key: 'skillTransferring', label: 'Transferring' },
  { key: 'skillGateBelt', label: 'Using Gate Belt' },
  { key: 'skillHoyerLift', label: 'Using Hoyer Lift' },
  { key: 'skillTransferBoard', label: 'Using Transfer Board' },
  { key: 'skillDiabetes', label: 'Client with Diabetes' },
  { key: 'skillStroke', label: 'Client with Stroke' },
  { key: 'skillCHF', label: 'Client with CHF' },
  { key: 'skillParkinsons', label: 'Client with Parkinson\'s' },
  { key: 'skillEndOfLife', label: 'End of Life Care' },
  { key: 'skillVitalSigns', label: 'Taking Vital Signs' },
  { key: 'skillFallPrecautions', label: 'Fall Precautions' }
];

// Skill level options (0-5 numeric scale)
const SKILL_LEVELS = [
  { value: '', label: 'Select Skill Level (0-5)' },
  { value: '0', label: '0 - No Experience' },
  { value: '1', label: '1 - Minimal Experience' },
  { value: '2', label: '2 - Some Experience' },
  { value: '3', label: '3 - Moderate Experience' },
  { value: '4', label: '4 - Proficient' },
  { value: '5', label: '5 - Expert' }
];

// US States
const US_STATES = [
  { value: '', label: 'Select state...' },
  { value: 'AL', label: 'AL' }, { value: 'AK', label: 'AK' }, { value: 'AS', label: 'AS' },
  { value: 'AZ', label: 'AZ' }, { value: 'AR', label: 'AR' }, { value: 'CA', label: 'CA' },
  { value: 'CO', label: 'CO' }, { value: 'CT', label: 'CT' }, { value: 'DE', label: 'DE' },
  { value: 'DC', label: 'DC' }, { value: 'FL', label: 'FL' }, { value: 'GA', label: 'GA' },
  { value: 'GU', label: 'GU' }, { value: 'HI', label: 'HI' }, { value: 'ID', label: 'ID' },
  { value: 'IL', label: 'IL' }, { value: 'IN', label: 'IN' }, { value: 'IA', label: 'IA' },
  { value: 'KS', label: 'KS' }, { value: 'KY', label: 'KY' }, { value: 'LA', label: 'LA' },
  { value: 'ME', label: 'ME' }, { value: 'MD', label: 'MD' }, { value: 'MA', label: 'MA' },
  { value: 'MI', label: 'MI' }, { value: 'MN', label: 'MN' }, { value: 'MS', label: 'MS' },
  { value: 'MO', label: 'MO' }, { value: 'MT', label: 'MT' }, { value: 'NE', label: 'NE' },
  { value: 'NV', label: 'NV' }, { value: 'NH', label: 'NH' }, { value: 'NJ', label: 'NJ' },
  { value: 'NM', label: 'NM' }, { value: 'NY', label: 'NY' }, { value: 'NC', label: 'NC' },
  { value: 'ND', label: 'ND' }, { value: 'MP', label: 'MP' }, { value: 'OH', label: 'OH' },
  { value: 'OK', label: 'OK' }, { value: 'OR', label: 'OR' }, { value: 'PA', label: 'PA' },
  { value: 'PR', label: 'PR' }, { value: 'RI', label: 'RI' }, { value: 'SC', label: 'SC' },
  { value: 'SD', label: 'SD' }, { value: 'TN', label: 'TN' }, { value: 'TX', label: 'TX' },
  { value: 'UT', label: 'UT' }, { value: 'VT', label: 'VT' }, { value: 'VA', label: 'VA' },
  { value: 'VI', label: 'VI' }, { value: 'WA', label: 'WA' }, { value: 'WV', label: 'WV' },
  { value: 'WI', label: 'WI' }, { value: 'WY', label: 'WY' }
];

// Certification types
const CERT_TYPES = [
  { value: '', label: 'Please Select' },
  { value: 'CNA', label: 'CNA' },
  { value: 'LPN', label: 'LPN' },
  { value: 'RN', label: 'RN' },
  { value: 'PCA', label: 'PCA' },
  { value: 'PCT', label: 'PCT' },
  { value: 'Med Tech', label: 'Med Tech' },
  { value: 'CPR', label: 'CPR' },
  { value: 'BLS First Aid', label: 'BLS First Aid' },
  { value: 'OSHA', label: 'OSHA' },
  { value: 'Other', label: 'Other' }
];

interface FormSectionProps {
  data: EmploymentFormData;
  onChange: (field: keyof EmploymentFormData, value: any) => void;
}

export const PersonalInfoSection: React.FC<FormSectionProps> = ({ data, onChange }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <ValidatedInput
        label="First Name"
        value={data.firstName}
        onChange={(v) => onChange('firstName', v)}
        tooltip={TOOLTIPS.firstName}
        required
      />
      <ValidatedInput
        label="Last Name"
        value={data.lastName}
        onChange={(v) => onChange('lastName', v)}
        tooltip={TOOLTIPS.lastName}
        required
      />
    </div>
    
    <ValidatedInput
      label="Maiden Name"
      value={data.maidenName}
      onChange={(v) => onChange('maidenName', v)}
      tooltip={TOOLTIPS.maidenName}
    />
    
    <ValidatedInput
      label="Aliases or Other Names"
      value={data.aliases}
      onChange={(v) => onChange('aliases', v)}
      tooltip={TOOLTIPS.aliases}
    />
    
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <ValidatedInput
        label="Cell Phone"
        value={data.cellPhone}
        onChange={(v) => onChange('cellPhone', v)}
        type="tel"
        tooltip={TOOLTIPS.cellPhone}
        required
      />
      <ValidatedInput
        label="Home Phone"
        value={data.homePhone}
        onChange={(v) => onChange('homePhone', v)}
        type="tel"
        tooltip={TOOLTIPS.homePhone}
      />
    </div>
    
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <ValidatedInput
        label="Date of Birth"
        value={data.birthDate}
        onChange={(v) => onChange('birthDate', v)}
        type="date"
        tooltip={TOOLTIPS.birthDate}
        required
      />
      <ValidatedInput
        label="Email"
        value={data.email}
        onChange={(v) => onChange('email', v)}
        type="email"
        tooltip={TOOLTIPS.email}
        required
      />
    </div>
    
    <ValidatedSelect
      label="How were you referred to us?"
      value={data.referralSource}
      onChange={(v) => onChange('referralSource', v)}
      options={[
        { value: 'Social Media', label: 'Social Media' },
        { value: 'Job Board', label: 'Job Board' },
        { value: 'TV', label: 'TV' },
        { value: 'Personal Referred', label: 'Personal Referred' },
        { value: 'Visiting Angels', label: 'Visiting Angels' },
        { value: 'Radio', label: 'Radio' },
        { value: 'Other', label: 'Other' }
      ]}
      tooltip={TOOLTIPS.referralSource}
      required
    />
  </div>
);

export const AddressSection: React.FC<FormSectionProps> = ({ data, onChange }) => (
  <div className="space-y-6">
    <h3 className="text-lg font-black text-slate-800">Current Address</h3>
    
    <ValidatedInput
      label="Street Address Line 1"
      value={data.currentAddress1}
      onChange={(v) => onChange('currentAddress1', v)}
      tooltip={TOOLTIPS.currentAddress1}
      required
    />
    
    <ValidatedInput
      label="Street Address Line 2"
      value={data.currentAddress2}
      onChange={(v) => onChange('currentAddress2', v)}
      tooltip={TOOLTIPS.currentAddress2}
    />
    
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <ValidatedInput
        label="City"
        value={data.currentCity}
        onChange={(v) => onChange('currentCity', v)}
        tooltip={TOOLTIPS.currentCity}
        required
        className="col-span-2"
      />
      <ValidatedSelect
        label="State"
        value={data.currentState}
        onChange={(v) => onChange('currentState', v)}
        options={US_STATES}
        tooltip={TOOLTIPS.currentState}
        required
      />
      <ValidatedInput
        label="ZIP"
        value={data.currentZip}
        onChange={(v) => onChange('currentZip', v)}
        tooltip={TOOLTIPS.currentZip}
        required
      />
    </div>
    
    <h3 className="text-lg font-black text-slate-800 mt-8">Previous Address</h3>
    
    <ValidatedInput
      label="Street Address Line 1"
      value={data.previousAddress1}
      onChange={(v) => onChange('previousAddress1', v)}
      tooltip={TOOLTIPS.previousAddress1}
      required
    />
    
    <ValidatedInput
      label="Street Address Line 2"
      value={data.previousAddress2}
      onChange={(v) => onChange('previousAddress2', v)}
      tooltip={TOOLTIPS.previousAddress2}
    />
    
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <ValidatedInput
        label="City"
        value={data.previousCity}
        onChange={(v) => onChange('previousCity', v)}
        tooltip={TOOLTIPS.previousCity}
        required
        className="col-span-2"
      />
      <ValidatedSelect
        label="State"
        value={data.previousState}
        onChange={(v) => onChange('previousState', v)}
        options={US_STATES}
        tooltip={TOOLTIPS.previousState}
        required
      />
      <ValidatedInput
        label="ZIP"
        value={data.previousZip}
        onChange={(v) => onChange('previousZip', v)}
        tooltip={TOOLTIPS.previousZip}
        required
      />
    </div>
    
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
      <YesNoField
        label="Lived in SC for last 12 months?"
        value={data.livedInSC12Months}
        onChange={(v) => onChange('livedInSC12Months', v)}
        tooltip={TOOLTIPS.livedInSC12Months}
      />
      <YesNoField
        label="Ever lived in NY state?"
        value={data.livedInNY}
        onChange={(v) => onChange('livedInNY', v)}
        tooltip={TOOLTIPS.livedInNY}
      />
      <YesNoField
        label="Own your own vehicle?"
        value={data.ownsVehicle}
        onChange={(v) => onChange('ownsVehicle', v)}
        tooltip={TOOLTIPS.ownsVehicle}
      />
    </div>
    
    {data.ownsVehicle === 'No' && (
      <div className="bg-red-50 border border-red-400 rounded-xl p-4 mt-4">
        <p className="text-sm text-red-800 font-semibold">
          ⚠️ HIPAA Warning: If you do not have your own car, you cannot discuss any PHI (Protected Health Information) during your ride to or from work. This would be a violation of HIPAA.
        </p>
      </div>
    )}
    
    {data.livedInNY === 'Yes' && (
      <div className="bg-amber-50 border border-amber-400 rounded-xl p-4 mt-4">
        <p className="text-sm text-amber-800 font-semibold">
          ℹ️ NY State Background Check: NY state requires the individual to acquire their own background check. While this is unlike other states, we wanted to make you aware of this in advance of hiring.
        </p>
      </div>
    )}
    
    {data.livedInSC12Months === 'No' && (
      <div className="bg-blue-50 border border-blue-400 rounded-xl p-4 mt-4">
        <div className="text-sm text-blue-900">
          <p className="font-bold mb-2">⚠️ SC Residency Verification Required</p>
          <p className="mb-3">
            According to SC Homecare Regulation 61-122, if you have NOT lived in SC for the past 12 months, we need PROOF of where you previously lived.
          </p>
          <p className="font-semibold mb-2">Acceptable proof includes:</p>
          <ul className="list-disc ml-5 space-y-1">
            <li>Driver's license from previous state</li>
            <li>Bank statement with your name showing 12+ months residency</li>
            <li>Rent/mortgage/utility statements with your name</li>
            <li>Pay stub showing employment in previous state for 12+ months</li>
          </ul>
          <p className="mt-3 font-semibold">
            Please upload these documents in the Documents section below to complete your application.
          </p>
        </div>
      </div>
    )}
  </div>
);

export const EmergencyContactSection: React.FC<FormSectionProps> = ({ data, onChange }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <ValidatedInput
        label="First Name"
        value={data.emergencyFirstName}
        onChange={(v) => onChange('emergencyFirstName', v)}
        tooltip={TOOLTIPS.emergencyFirstName}
      />
      <ValidatedInput
        label="Last Name"
        value={data.emergencyLastName}
        onChange={(v) => onChange('emergencyLastName', v)}
        tooltip={TOOLTIPS.emergencyLastName}
      />
    </div>
    
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <ValidatedInput
        label="Emergency Contact Phone"
        value={data.emergencyPhone}
        onChange={(v) => onChange('emergencyPhone', v)}
        type="tel"
        tooltip={TOOLTIPS.emergencyPhone}
      />
      <ValidatedInput
        label="Relationship"
        value={data.emergencyRelationship}
        onChange={(v) => onChange('emergencyRelationship', v)}
        tooltip={TOOLTIPS.emergencyRelationship}
      />
    </div>
  </div>
);

export const DocumentsSection: React.FC<FormSectionProps> = ({ data, onChange }) => {
  const handleFileUpload = async (field: keyof EmploymentFormData, file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/uploads', {
        method: 'POST',
        body: formData
      });

      if (response.ok) {
        const result = await response.json();
        onChange(field, result.url);
      } else {
        alert('Error uploading file. Please try again.');
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Error uploading file. Please try again.');
    }
  };

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-600 bg-blue-50 p-4 rounded-xl border border-blue-100">
        Please upload the following documents to complete your application. These are required for background checking and verification.
      </p>
      
      <FileUploadField
        label="Drivers License / State ID"
        value={data.driversLicenseUrl}
        onChange={(file) => handleFileUpload('driversLicenseUrl', file)}
        tooltip={TOOLTIPS.driversLicense}
        required
      />
      
      <FileUploadField
        label="Social Security Card"
        value={data.ssnCardUrl}
        onChange={(file) => handleFileUpload('ssnCardUrl', file)}
        tooltip={TOOLTIPS.ssnCard}
        required
      />
      
      <FileUploadField
        label="Resume"
        value={data.resumeUrl}
        onChange={(file) => handleFileUpload('resumeUrl', file)}
        tooltip={TOOLTIPS.resume}
      />
      
      <FileUploadField
        label="Bank Statements"
        value={data.bankStatementsUrl}
        onChange={(file) => handleFileUpload('bankStatementsUrl', file)}
        tooltip={TOOLTIPS.bankStatements}
      />
      
      <FileUploadField
        label="Rent, Utilities, or Mortgage Statement"
        value={data.rentUtilitiesUrl}
        onChange={(file) => handleFileUpload('rentUtilitiesUrl', file)}
        tooltip={TOOLTIPS.rentUtilities}
      />
      
      <FileUploadField
        label="Pay Stubs in your name"
        value={data.payStubsUrl}
        onChange={(file) => handleFileUpload('payStubsUrl', file)}
        tooltip={TOOLTIPS.payStubs}
      />
    </div>
  );
};

export const EducationSection: React.FC<FormSectionProps> = ({ data, onChange }) => (
  <div className="space-y-6">
    <ValidatedInput
      label="Years of Experience (Not Family Caregiving)"
      value={data.yearsExperience}
      onChange={(v) => onChange('yearsExperience', v)}
      tooltip={TOOLTIPS.yearsExperience}
      required
    />
    
    <ValidatedSelect
      label="Last Year of School"
      value={data.lastYearSchool}
      onChange={(v) => onChange('lastYearSchool', v)}
      options={[
        { value: 'Junior High', label: 'Junior High' },
        { value: '9th Grade', label: '9th Grade' },
        { value: '10th Grade', label: '10th Grade' },
        { value: '11th Grade', label: '11th Grade' },
        { value: '12th Grade', label: '12th Grade' },
        { value: 'High School Graduate', label: 'High School Graduate' },
        { value: 'GED', label: 'GED' },
        { value: 'Some College', label: 'Some College' },
        { value: 'Associates Degree', label: 'Associates Degree' },
        { value: 'Bachelor\'s Degree', label: 'Bachelor\'s Degree' },
        { value: 'Master\'s Degree', label: 'Master\'s Degree' },
        { value: 'PHD', label: 'PHD' }
      ]}
      tooltip={TOOLTIPS.lastYearSchool}
      required
    />
    
    <h3 className="text-lg font-black text-slate-800 mt-8">Certification 1</h3>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <ValidatedSelect
        label="Certification Type"
        value={data.cert1}
        onChange={(v) => onChange('cert1', v)}
        options={CERT_TYPES}
        tooltip={TOOLTIPS.certification}
      />
      <ValidatedSelect
        label="State"
        value={data.cert1State}
        onChange={(v) => onChange('cert1State', v)}
        options={US_STATES}
        tooltip={TOOLTIPS.certState}
      />
      <YesNoField
        label="Active?"
        value={data.cert1Active}
        onChange={(v) => onChange('cert1Active', v)}
        tooltip={TOOLTIPS.certActive}
      />
    </div>
    
    {data.cert1 && data.cert1 !== '' && data.cert1 !== 'Please Select' && (
      <>
        <h3 className="text-lg font-black text-slate-800 mt-8">Certification 2</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <ValidatedSelect
            label="Certification Type"
            value={data.cert2}
            onChange={(v) => onChange('cert2', v)}
            options={CERT_TYPES}
            tooltip={TOOLTIPS.certification}
          />
          <ValidatedSelect
            label="State"
            value={data.cert2State}
            onChange={(v) => onChange('cert2State', v)}
            options={US_STATES}
            tooltip={TOOLTIPS.certState}
          />
          <YesNoField
            label="Active?"
            value={data.cert2Active}
            onChange={(v) => onChange('cert2Active', v)}
            tooltip={TOOLTIPS.certActive}
          />
        </div>
      </>
    )}
    
    {data.cert2 && data.cert2 !== '' && data.cert2 !== 'Please Select' && (
      <>
        <h3 className="text-lg font-black text-slate-800 mt-8">Certification 3</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <ValidatedSelect
            label="Certification Type"
            value={data.cert3}
            onChange={(v) => onChange('cert3', v)}
            options={CERT_TYPES}
            tooltip={TOOLTIPS.certification}
          />
          <ValidatedSelect
            label="State"
            value={data.cert3State}
            onChange={(v) => onChange('cert3State', v)}
            options={US_STATES}
            tooltip={TOOLTIPS.certState}
          />
          <YesNoField
            label="Active?"
            value={data.cert3Active}
            onChange={(v) => onChange('cert3Active', v)}
            tooltip={TOOLTIPS.certActive}
          />
        </div>
      </>
    )}
    
    {data.cert3 && data.cert3 !== '' && data.cert3 !== 'Please Select' && (
      <>
        <h3 className="text-lg font-black text-slate-800 mt-8">Certification 4</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <ValidatedSelect
            label="Certification Type"
            value={data.cert4}
            onChange={(v) => onChange('cert4', v)}
            options={CERT_TYPES}
            tooltip={TOOLTIPS.certification}
          />
          <ValidatedSelect
            label="State"
            value={data.cert4State}
            onChange={(v) => onChange('cert4State', v)}
            options={US_STATES}
            tooltip={TOOLTIPS.certState}
          />
          <YesNoField
            label="Active?"
            value={data.cert4Active}
            onChange={(v) => onChange('cert4Active', v)}
            tooltip={TOOLTIPS.certActive}
          />
        </div>
      </>
    )}
    
    <div>
      <label className="block text-sm font-bold text-slate-700 mb-2">
        Any special training that you have received:
      </label>
      <textarea
        value={data.specialTraining}
        onChange={(e) => onChange('specialTraining', e.target.value)}
        className="w-full px-4 py-3 border-2 border-slate-200 focus:border-purple-400 rounded-xl focus:outline-none focus:ring-4 focus:ring-purple-100 transition-all font-medium resize-none"
        rows={3}
        maxLength={100}
      />
      <p className="text-xs text-slate-500 mt-1">{data.specialTraining.length}/100</p>
    </div>
  </div>
);

export const SkillsSection: React.FC<FormSectionProps> = ({ data, onChange }) => (
  <div className="space-y-6">
    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
      <p className="text-sm text-blue-900 font-semibold">
        Rate your experience with each skill on a scale of 0-5:
      </p>
      <ul className="text-xs text-blue-800 mt-2 space-y-1 ml-4">
        <li><strong>0</strong> = No experience</li>
        <li><strong>1</strong> = Minimal experience (done it a few times)</li>
        <li><strong>2</strong> = Some experience (comfortable but need guidance)</li>
        <li><strong>3</strong> = Moderate experience (can do independently)</li>
        <li><strong>4</strong> = Proficient (very comfortable, can train others)</li>
        <li><strong>5</strong> = Expert (extensive experience, fully competent)</li>
      </ul>
    </div>
    
    <div className="space-y-4">
      {SKILLS.map(({ key, label }) => (
        <ValidatedSelect
          key={key}
          label={label}
          value={data[key as keyof EmploymentFormData] as string}
          onChange={(v) => onChange(key as keyof EmploymentFormData, v)}
          options={SKILL_LEVELS}
          tooltip={TOOLTIPS[key as keyof typeof TOOLTIPS]}
          required
        />
      ))}
    </div>
    
    <div className="mt-8 p-6 bg-blue-50 rounded-2xl border border-blue-100">
      <h4 className="font-black text-slate-900 mb-3">Caregiver Category</h4>
      <p className="text-sm text-slate-700 mb-4">We have 2 categories:</p>
      <div className="grid md:grid-cols-2 gap-4 text-sm mb-4">
        <div>
          <strong>Companion:</strong>
          <ul className="list-disc list-inside text-slate-600 mt-1">
            <li>Transportation</li>
            <li>Companionship</li>
            <li>Light Housekeeping</li>
            <li>Running Errands</li>
          </ul>
        </div>
        <div>
          <strong>Home Health Aid:</strong>
          <ul className="list-disc list-inside text-slate-600 mt-1">
            <li>Incontinence Care</li>
            <li>Bathing</li>
            <li>Transferring, Lifts</li>
            <li>Hands On Care</li>
          </ul>
        </div>
      </div>
      
      <ValidatedSelect
        label="Which category are you?"
        value={data.caregiverCategory}
        onChange={(v) => onChange('caregiverCategory', v)}
        options={[
          { value: 'Companion', label: 'Companion' },
          { value: 'Home Health Aid', label: 'Home Health Aid' }
        ]}
        tooltip={TOOLTIPS.caregiverCategory}
        required
      />
      
      {data.caregiverCategory === 'Home Health Aid' && (
        <div className="bg-blue-50 border border-blue-400 rounded-xl p-4 mt-4">
          <p className="text-sm text-blue-800 font-semibold">
            ℹ️ Stating that you are a Home Health Aid category means that you both have the skillset AND the willingness to perform those tasks. Merely having the skills does not qualify you as a Home Health Aide, you need to be willing to accept clients at that level of care. This is a factor in considering pay scale.
          </p>
        </div>
      )}
    </div>
    
    <ValidatedInput
      label="What you DO NOT want to work with (cats, dogs, smokers, male/female, etc.)?"
      value={data.doNotWorkWith}
      onChange={(v) => onChange('doNotWorkWith', v)}
      tooltip={TOOLTIPS.doNotWorkWith}
    />
    
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <YesNoField
        label="Light housekeeping ok?"
        value={data.lightHousekeepingOk}
        onChange={(v) => onChange('lightHousekeepingOk', v)}
        tooltip={TOOLTIPS.lightHousekeeping}
      />
      <YesNoField
        label="Negative TB Test?"
        value={data.negativeTBTest}
        onChange={(v) => onChange('negativeTBTest', v)}
        tooltip={TOOLTIPS.negativeTBTest}
      />
    </div>
    
    <YesNoField
      label="Accommodation Needed"
      value={data.accommodationNeeded}
      onChange={(v) => onChange('accommodationNeeded', v)}
      tooltip={TOOLTIPS.accommodationNeeded}
    />
    
    {data.accommodationNeeded === 'Yes' && (
      <div>
        <label className="block text-sm font-bold text-slate-700 mb-2">
          Please describe the accommodation needed:
        </label>
        <textarea
          value={data.accommodationDetails}
          onChange={(e) => onChange('accommodationDetails', e.target.value)}
          className="w-full px-4 py-3 border-2 border-slate-200 focus:border-purple-400 rounded-xl focus:outline-none focus:ring-4 focus:ring-purple-100 transition-all font-medium resize-none"
          rows={3}
          placeholder="Describe what accommodation you need..."
        />
      </div>
    )}
  </div>
);

export const WorkHistorySection: React.FC<FormSectionProps & { jobNumber: 1 | 2 }> = ({ data, onChange, jobNumber }) => {
  const prefix = jobNumber === 1 ? 'last' : 'prev';
  
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-black text-slate-800">
        {jobNumber === 1 ? 'Most Recent Job' : '2nd to Last Company'}
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ValidatedInput
          label="Company"
          value={data[`${prefix}Company` as keyof EmploymentFormData] as string}
          onChange={(v) => onChange(`${prefix}Company` as keyof EmploymentFormData, v)}
          tooltip={TOOLTIPS.company}
          required={jobNumber === 1}
        />
        <ValidatedInput
          label="Position you held"
          value={data[`${prefix}Position` as keyof EmploymentFormData] as string}
          onChange={(v) => onChange(`${prefix}Position` as keyof EmploymentFormData, v)}
          tooltip={TOOLTIPS.position}
          required={jobNumber === 1}
        />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ValidatedInput
          label="Approximate Start Date"
          value={data[`${prefix}StartDate` as keyof EmploymentFormData] as string}
          onChange={(v) => onChange(`${prefix}StartDate` as keyof EmploymentFormData, v)}
          type="date"
          tooltip={TOOLTIPS.startDate}
        />
        <ValidatedInput
          label="Approximate End Date"
          value={data[`${prefix}EndDate` as keyof EmploymentFormData] as string}
          onChange={(v) => onChange(`${prefix}EndDate` as keyof EmploymentFormData, v)}
          type="date"
          tooltip={TOOLTIPS.endDate}
        />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ValidatedInput
          label="Starting Pay"
          value={data[`${prefix}StartingPay` as keyof EmploymentFormData] as string}
          onChange={(v) => onChange(`${prefix}StartingPay` as keyof EmploymentFormData, v)}
          tooltip={TOOLTIPS.startingPay}
        />
        <ValidatedInput
          label="Ending Pay"
          value={data[`${prefix}EndingPay` as keyof EmploymentFormData] as string}
          onChange={(v) => onChange(`${prefix}EndingPay` as keyof EmploymentFormData, v)}
          tooltip={TOOLTIPS.endingPay}
        />
      </div>
      
      <ValidatedInput
        label="Supervisor's Name"
        value={data[`${prefix}SupervisorName` as keyof EmploymentFormData] as string}
        onChange={(v) => onChange(`${prefix}SupervisorName` as keyof EmploymentFormData, v)}
        tooltip={TOOLTIPS.supervisorName}
      />
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ValidatedInput
          label="Phone Number"
          value={data[`${prefix}SupervisorPhone` as keyof EmploymentFormData] as string}
          onChange={(v) => onChange(`${prefix}SupervisorPhone` as keyof EmploymentFormData, v)}
          type="tel"
          tooltip={TOOLTIPS.supervisorPhone}
        />
        <ValidatedInput
          label="Email"
          value={data[`${prefix}SupervisorEmail` as keyof EmploymentFormData] as string}
          onChange={(v) => onChange(`${prefix}SupervisorEmail` as keyof EmploymentFormData, v)}
          type="email"
          tooltip={TOOLTIPS.supervisorEmail}
        />
      </div>
      
      <div>
        <label className="block text-sm font-bold text-slate-700 mb-2">Job Duties:</label>
        <textarea
          value={data[`${prefix}JobDuties` as keyof EmploymentFormData] as string}
          onChange={(e) => onChange(`${prefix}JobDuties` as keyof EmploymentFormData, e.target.value)}
          className="w-full px-4 py-3 border-2 border-slate-200 focus:border-purple-400 rounded-xl focus:outline-none focus:ring-4 focus:ring-purple-100 transition-all font-medium resize-none"
          rows={3}
          maxLength={100}
        />
        <p className="text-xs text-slate-500 mt-1">
          {(data[`${prefix}JobDuties` as keyof EmploymentFormData] as string).length}/100
        </p>
      </div>
      
      <div>
        <label className="block text-sm font-bold text-slate-700 mb-2">What caused you to leave?</label>
        <textarea
          value={data[`${prefix}LeaveReason` as keyof EmploymentFormData] as string}
          onChange={(e) => onChange(`${prefix}LeaveReason` as keyof EmploymentFormData, e.target.value)}
          className="w-full px-4 py-3 border-2 border-slate-200 focus:border-purple-400 rounded-xl focus:outline-none focus:ring-4 focus:ring-purple-100 transition-all font-medium resize-none"
          rows={3}
          maxLength={100}
        />
        <p className="text-xs text-slate-500 mt-1">
          {(data[`${prefix}LeaveReason` as keyof EmploymentFormData] as string).length}/100
        </p>
      </div>
    </div>
  );
};

export const BackgroundSection: React.FC<FormSectionProps> = ({ data, onChange }) => (
  <div className="space-y-6">
    <h3 className="text-lg font-black text-slate-800">Required for background checking</h3>
    
    <YesNoField
      label="Legal US citizen?"
      value={data.isUSCitizen}
      onChange={(v) => onChange('isUSCitizen', v)}
      tooltip={TOOLTIPS.isUSCitizen}
      required
    />
    
    <YesNoField
      label="Any criminal record?"
      value={data.hasCriminalRecord}
      onChange={(v) => onChange('hasCriminalRecord', v)}
      tooltip={TOOLTIPS.hasCriminalRecord}
      required
    />
    
    {data.hasCriminalRecord === 'Yes' && (
      <div>
        <label className="block text-sm font-bold text-slate-700 mb-2">
          Please explain any misdemeanor or felony convictions or pending cases:
        </label>
        <textarea
          value={data.criminalExplanation}
          onChange={(e) => onChange('criminalExplanation', e.target.value)}
          className="w-full px-4 py-3 border-2 border-slate-200 focus:border-purple-400 rounded-xl focus:outline-none focus:ring-4 focus:ring-purple-100 transition-all font-medium resize-none"
          rows={3}
          maxLength={100}
        />
        <p className="text-xs text-slate-500 mt-1">{data.criminalExplanation.length}/100</p>
      </div>
    )}
    
    <ValidatedInput
      label="Social Security Number"
      value={data.ssn}
      onChange={(v) => onChange('ssn', v)}
      placeholder="XXX-XX-XXXX"
      tooltip={TOOLTIPS.ssn}
    />
    
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <ValidatedSelect
        label="Gender"
        value={data.gender}
        onChange={(v) => onChange('gender', v)}
        options={[
          { value: 'Male', label: 'Male' },
          { value: 'Female', label: 'Female' },
          { value: 'Other', label: 'Other' }
        ]}
        tooltip={TOOLTIPS.gender}
      />
      
      <ValidatedInput
        label="Ethnicity"
        value={data.ethnicity}
        onChange={(v) => onChange('ethnicity', v)}
        tooltip={TOOLTIPS.ethnicity}
      />
    </div>
  </div>
);

export const PreferencesSection: React.FC<FormSectionProps> = ({ data, onChange }) => (
  <div className="space-y-6">
    <h3 className="text-lg font-black text-slate-800">What you're looking for in a new team</h3>
    
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <ValidatedInput
        label="Desired Hourly Pay"
        value={data.desiredHourlyPay}
        onChange={(v) => onChange('desiredHourlyPay', v)}
        tooltip={TOOLTIPS.desiredPay}
        required
        placeholder="$15.00"
      />
      
      <ValidatedInput
        label="Ideal # of hours/week"
        value={data.idealHoursPerWeek}
        onChange={(v) => onChange('idealHoursPerWeek', v)}
        tooltip={TOOLTIPS.idealHours}
        required
        placeholder="40"
      />
    </div>
    
    <ValidatedInput
      label="Desired start date"
      value={data.desiredStartDate}
      onChange={(v) => onChange('desiredStartDate', v)}
      type="date"
      tooltip={TOOLTIPS.desiredStartDate}
    />
    
    <ValidatedSelect
      label="Days or Nights Desired"
      value={data.daysOrNights}
      onChange={(v) => onChange('daysOrNights', v)}
      options={[
        { value: 'Day', label: 'Day' },
        { value: 'Night', label: 'Night' }
      ]}
      tooltip={TOOLTIPS.daysOrNights}
      required
    />
    
    <YesNoField
      label="Available weekends?"
      value={data.availableWeekends}
      onChange={(v) => onChange('availableWeekends', v)}
      tooltip={TOOLTIPS.availableWeekends}
      required
    />
    
    {data.availableWeekends === 'Yes' && (
      <div className="bg-green-50 border border-green-400 rounded-xl p-4">
        <p className="text-sm text-green-800 font-semibold">
          💰 That's great news! Working weekends will definitely help to increase your pay! You MUST work weekends however to get a higher rate of pay.
        </p>
      </div>
    )}
    
    <ValidatedSelect
      label="Full time or Part time"
      value={data.fullOrPartTime}
      onChange={(v) => onChange('fullOrPartTime', v)}
      options={[
        { value: 'FT', label: 'Full Time (FT)' },
        { value: 'PT', label: 'Part Time (PT)' }
      ]}
      tooltip={TOOLTIPS.fullOrPartTime}
      required
    />
    
    <div>
      <label className="block text-sm font-bold text-slate-700 mb-2">
        What is your true availability to work?
      </label>
      <textarea
        value={data.trueAvailability}
        onChange={(e) => onChange('trueAvailability', e.target.value)}
        className="w-full px-4 py-3 border-2 border-slate-200 focus:border-purple-400 rounded-xl focus:outline-none focus:ring-4 focus:ring-purple-100 transition-all font-medium resize-none"
        rows={3}
        maxLength={100}
        required
      />
      <p className="text-xs text-slate-500 mt-1">{data.trueAvailability.length}/100</p>
    </div>
    
    <div>
      <label className="block text-sm font-bold text-slate-700 mb-2">
        What you're looking for in a new team?
      </label>
      <textarea
        value={data.lookingForInTeam}
        onChange={(e) => onChange('lookingForInTeam', e.target.value)}
        className="w-full px-4 py-3 border-2 border-slate-200 focus:border-purple-400 rounded-xl focus:outline-none focus:ring-4 focus:ring-purple-100 transition-all font-medium resize-none"
        rows={3}
        maxLength={100}
        required
      />
      <p className="text-xs text-slate-500 mt-1">{data.lookingForInTeam.length}/100</p>
    </div>
  </div>
);

// Helper component for file uploads
const FileUploadField: React.FC<{
  label: string;
  value: string;
  onChange: (file: File) => void;
  tooltip?: string;
  required?: boolean;
}> = ({ label, value, onChange, tooltip, required }) => {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [showTooltip, setShowTooltip] = React.useState(false);
  
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <label className="block text-sm font-bold text-slate-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
        
        {tooltip && (
          <div 
            className="relative"
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
          >
            <div className="w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center cursor-help hover:bg-blue-600 transition-colors">
              <span className="text-white text-xs font-bold">?</span>
            </div>
            
            {showTooltip && (
              <div className="absolute bottom-full left-0 mb-2 w-64 z-50 animate-in fade-in slide-in-from-bottom-2 duration-200">
                <div className="bg-slate-800 text-white text-xs py-2 px-4 rounded-xl shadow-xl border border-slate-700 relative">
                  {tooltip}
                  <div className="absolute top-full left-6 -mt-[1px] border-4 border-transparent border-t-slate-800"></div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="px-6 py-3 bg-va-blue text-white rounded-xl font-bold hover:bg-va-blue/90 transition-colors"
        >
          {value ? 'Change File' : 'Choose File'}
        </button>
        
        {value && (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-green-600 font-medium">✓ Uploaded</span>
            <a 
              href={value} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-va-blue hover:underline"
            >
              View
            </a>
          </div>
        )}
      </div>
      
      <input
        ref={inputRef}
        type="file"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onChange(file);
        }}
        className="hidden"
        accept=".pdf,.jpg,.jpeg,.png"
      />
    </div>
  );
};

// Helper component for Yes/No fields
const YesNoField: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  tooltip?: string;
  required?: boolean;
}> = ({ label, value, onChange, tooltip, required }) => {
  const [showTooltip, setShowTooltip] = React.useState(false);
  
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <label className="block text-sm font-bold text-slate-700">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
        
        {tooltip && (
          <div 
            className="relative"
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
          >
            <div className="w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center cursor-help hover:bg-blue-600 transition-colors">
              <span className="text-white text-xs font-bold">?</span>
            </div>
            
            {showTooltip && (
              <div className="absolute bottom-full left-0 mb-2 w-64 z-50 animate-in fade-in slide-in-from-bottom-2 duration-200">
                <div className="bg-slate-800 text-white text-xs py-2 px-4 rounded-xl shadow-xl border border-slate-700 relative">
                  {tooltip}
                  <div className="absolute top-full left-6 -mt-[1px] border-4 border-transparent border-t-slate-800"></div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      <div className="flex gap-3">
        {['Yes', 'No'].map(opt => (
          <button
            key={opt}
            onClick={() => onChange(opt)}
            className={`
              flex-1 px-4 py-2 rounded-xl font-bold uppercase text-xs tracking-wider
              transition-all duration-300
              ${value === opt
                ? 'bg-[#1a5a96] text-white shadow-lg scale-105'
                : 'bg-slate-100 text-slate-600 border-2 border-slate-200 hover:border-slate-300'
              }
            `}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
};
