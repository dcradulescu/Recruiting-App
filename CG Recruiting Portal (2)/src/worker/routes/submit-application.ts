import { Hono } from 'hono';
import { JSONStorage } from '../utils/json-storage';
import { triggerWebhook } from './webhooks';
import { sendEmail } from '../utils/email-helper';
import { PDFGenerator } from '../services/pdf-generator';
import { normalizeApplicationData, normalizeCertification, normalizeJobHistory, normalizeSkills } from '../utils/data-normalizer';
import { uploadToDropbox, uploadTextToDropbox } from '../services/dropbox-service';
import { calculateInterviewScores, formatScoresForDB } from '../services/interview-scoring';
import { completeApplication } from '../services/pipeline-manager';

const app = new Hono<{ Bindings: Env }>();

app.post('/submit-application', async (c) => {
  try {
    const body = await c.req.json();
    
    const {
      recruiterEmail,
      firstName,
      lastName,
      maidenName,
      aliases,
      cellPhone,
      homePhone,
      birthDate,
      email,
      referralSource,
      currentAddress1,
      currentAddress2,
      currentCity,
      currentState,
      currentZip,
      previousAddress1,
      previousAddress2,
      previousCity,
      previousState,
      previousZip,
      livedInSC12Months,
      livedInNY,
      ownsVehicle,
      emergencyFirstName,
      emergencyLastName,
      emergencyPhone,
      emergencyRelationship,
      resumeUrl,
      yearsExperience,
      lastYearSchool,
      cert1,
      cert1State,
      cert1Active,
      cert2,
      cert2State,
      cert2Active,
      cert3,
      cert3State,
      cert3Active,
      cert4,
      cert4State,
      cert4Active,
      specialTraining,
      skillAmbulation,
      skillBedBath,
      skillShower,
      skillTubBath,
      skillDressing,
      skillIncontinenceCleaning,
      skillChangeAdultBriefs,
      skillFeeding,
      skillCatheterCare,
      skillMedicationReminders,
      skillOralHygiene,
      skillDentures,
      skillOxygen,
      skillRepositioning,
      skillBedBound,
      skillToileting,
      skillTransferring,
      skillGateBelt,
      skillHoyerLift,
      skillTransferBoard,
      skillDiabetes,
      skillStroke,
      skillCHF,
      skillParkinsons,
      skillEndOfLife,
      skillVitalSigns,
      skillFallPrecautions,
      caregiverCategory,
      doNotWorkWith,
      lightHousekeepingOk,
      negativeTBTest,
      accommodationNeeded,
      accommodationDetails,
      lastCompany,
      lastPosition,
      lastStartDate,
      lastEndDate,
      lastStartingPay,
      lastEndingPay,
      lastSupervisorName,
      lastSupervisorPhone,
      lastSupervisorEmail,
      lastJobDuties,
      lastLeaveReason,
      prevCompany,
      prevPosition,
      prevStartDate,
      prevEndDate,
      prevStartingPay,
      prevEndingPay,
      prevSupervisorName,
      prevSupervisorPhone,
      prevSupervisorEmail,
      prevJobDuties,
      prevLeaveReason,
      isUSCitizen,
      hasCriminalRecord,
      criminalExplanation,
      ssn,
      gender,
      ethnicity,
      desiredHourlyPay,
      idealHoursPerWeek,
      desiredStartDate,
      daysOrNights,
      availableWeekends,
      fullOrPartTime,
      trueAvailability,
      lookingForInTeam,
      applicationMode,
      submittedAt,
      driversLicenseUrl,
      bankStatementsUrl,
      rentUtilitiesUrl,
      payStubsUrl,
      ssnCardUrl
    } = body;

    // Convert Yes/No strings to boolean
    const toBool = (val: string | boolean | undefined): boolean => {
      if (typeof val === 'boolean') return val;
      return val === 'Yes';
    };
    
    // Helper to apply default values for empty fields
    const defaultText = (val: string | undefined, defaultVal?: string): string => val || defaultVal || 'NA';
    const defaultPhone = (val: string | undefined): string => val || '(000) 000-0000';
    const defaultEmail = (val: string | undefined, defaultVal?: string): string => val || defaultVal || 'na@na.com';
    const defaultDate = (val: string | undefined): string => val || '01-01-9999';
    const defaultPay = (val: string | undefined): string => val || '00.00';

    const storage = new JSONStorage(c.env.R2_BUCKET);
    
    const application = await storage.create("employment_applications", {
      recruiter_email: defaultEmail(recruiterEmail, 'jobs@scvisitingangels.com'),
      first_name: firstName,
      last_name: lastName,
      maiden_name: defaultText(maidenName),
      aliases: defaultText(aliases),
      cell_phone: cellPhone,
      home_phone: defaultPhone(homePhone),
      birth_date: defaultDate(birthDate),
      email: email,
      referral_source: referralSource,
      current_address_1: currentAddress1,
      current_address_2: currentAddress2,
      current_city: currentCity,
      current_state: currentState,
      current_zip: currentZip,
      previous_address_1: previousAddress1,
      previous_address_2: defaultText(previousAddress2),
      previous_city: previousCity,
      previous_state: defaultText(previousState),
      previous_zip: previousZip,
      lived_in_sc_12_months: toBool(livedInSC12Months),
      lived_in_ny: toBool(livedInNY),
      owns_vehicle: toBool(ownsVehicle),
      emergency_first_name: defaultText(emergencyFirstName),
      emergency_last_name: defaultText(emergencyLastName),
      emergency_phone: defaultPhone(emergencyPhone),
      emergency_relationship: defaultText(emergencyRelationship),
      resume_url: resumeUrl,
      years_experience: yearsExperience,
      last_year_school: lastYearSchool,
      cert_1: defaultText(cert1),
      cert_1_state: defaultText(cert1State),
      cert_1_active: toBool(cert1Active),
      cert_2: defaultText(cert2),
      cert_2_state: defaultText(cert2State),
      cert_2_active: toBool(cert2Active),
      cert_3: defaultText(cert3),
      cert_3_state: defaultText(cert3State),
      cert_3_active: toBool(cert3Active),
      cert_4: defaultText(cert4),
      cert_4_state: defaultText(cert4State),
      cert_4_active: toBool(cert4Active),
      special_training: specialTraining,
      skill_ambulation: skillAmbulation || '',
      skill_bed_bath: skillBedBath || '',
      skill_shower: skillShower || '',
      skill_tub_bath: skillTubBath || '',
      skill_dressing: skillDressing || '',
      skill_incontinence_cleaning: skillIncontinenceCleaning || '',
      skill_change_adult_briefs: skillChangeAdultBriefs || '',
      skill_feeding: skillFeeding || '',
      skill_catheter_care: skillCatheterCare || '',
      skill_medication_reminders: skillMedicationReminders || '',
      skill_oral_hygiene: skillOralHygiene || '',
      skill_dentures: skillDentures || '',
      skill_oxygen: skillOxygen || '',
      skill_repositioning: skillRepositioning || '',
      skill_bed_bound: skillBedBound || '',
      skill_toileting: skillToileting || '',
      skill_transferring: skillTransferring || '',
      skill_gate_belt: skillGateBelt || '',
      skill_hoyer_lift: skillHoyerLift || '',
      skill_transfer_board: skillTransferBoard || '',
      skill_diabetes: skillDiabetes || '',
      skill_stroke: skillStroke || '',
      skill_chf: skillCHF || '',
      skill_parkinsons: skillParkinsons || '',
      skill_end_of_life: skillEndOfLife || '',
      skill_vital_signs: skillVitalSigns || '',
      skill_fall_precautions: skillFallPrecautions || '',
      caregiver_category: caregiverCategory,
      do_not_work_with: doNotWorkWith,
      light_housekeeping_ok: toBool(lightHousekeepingOk),
      negative_tb_test: toBool(negativeTBTest),
      accommodation_needed: defaultText(accommodationNeeded),
      accommodation_details: defaultText(accommodationDetails),
      last_company: lastCompany,
      last_position: lastPosition,
      last_start_date: defaultDate(lastStartDate),
      last_end_date: defaultDate(lastEndDate),
      last_starting_pay: defaultPay(lastStartingPay),
      last_ending_pay: defaultPay(lastEndingPay),
      last_supervisor_name: defaultText(lastSupervisorName),
      last_supervisor_phone: defaultPhone(lastSupervisorPhone),
      last_supervisor_email: defaultEmail(lastSupervisorEmail),
      last_job_duties: defaultText(lastJobDuties),
      last_leave_reason: defaultText(lastLeaveReason),
      prev_company: prevCompany,
      prev_position: prevPosition,
      prev_start_date: defaultDate(prevStartDate),
      prev_end_date: defaultDate(prevEndDate),
      prev_starting_pay: defaultPay(prevStartingPay),
      prev_ending_pay: defaultPay(prevEndingPay),
      prev_supervisor_name: defaultText(prevSupervisorName),
      prev_supervisor_phone: defaultPhone(prevSupervisorPhone),
      prev_supervisor_email: defaultEmail(prevSupervisorEmail),
      prev_job_duties: defaultText(prevJobDuties),
      prev_leave_reason: defaultText(prevLeaveReason),
      is_us_citizen: toBool(isUSCitizen),
      has_criminal_record: toBool(hasCriminalRecord),
      criminal_explanation: criminalExplanation,
      ssn: defaultText(ssn, '000-00-0000'),
      gender: defaultText(gender),
      ethnicity: defaultText(ethnicity),
      desired_hourly_pay: desiredHourlyPay,
      ideal_hours_per_week: idealHoursPerWeek,
      desired_start_date: defaultDate(desiredStartDate),
      days_or_nights: daysOrNights,
      available_weekends: toBool(availableWeekends),
      full_or_part_time: fullOrPartTime,
      true_availability: trueAvailability,
      looking_for_in_team: lookingForInTeam,
      application_mode: applicationMode,
      is_submitted: true,
      submitted_at: submittedAt || new Date().toISOString()
    });

    const applicationId = application.id;

    // Generate PDF first so we can include the URL in the webhook
    let pdfUrl = '';
    let dropboxPdfUrl = '';
    try {
      const generator = await PDFGenerator.create();
      const pdfBytes = await generator.generateApplicationPDF({
        applicationId,
        firstName: firstName || '',
        lastName: lastName || '',
        maidenName,
        aliases,
        cellPhone: cellPhone || '',
        homePhone,
        birthDate,
        email: email || '',
        referralSource: referralSource || '',
        currentAddress1: currentAddress1 || '',
        currentAddress2,
        currentCity: currentCity || '',
        currentState: currentState || '',
        currentZip: currentZip || '',
        previousAddress1,
        previousAddress2,
        previousCity,
        previousState,
        previousZip,
        livedInSC12Months,
        livedInNY,
        ownsVehicle,
        emergencyFirstName,
        emergencyLastName,
        emergencyPhone,
        emergencyRelationship,
        yearsExperience,
        lastYearSchool,
        cert1,
        cert1State,
        cert1Active,
        cert2,
        cert2State,
        cert2Active,
        cert3,
        cert3State,
        cert3Active,
        cert4,
        cert4State,
        cert4Active,
        skillAmbulation,
        skillBedBath,
        skillShower,
        skillTubBath,
        skillDressing,
        skillIncontinenceCleaning,
        skillChangeAdultBriefs,
        skillFeeding,
        skillCatheterCare,
        skillMedicationReminders,
        skillOralHygiene,
        skillDentures,
        skillOxygen,
        skillRepositioning,
        skillBedBound,
        skillToileting,
        skillTransferring,
        skillGateBelt,
        skillHoyerLift,
        skillTransferBoard,
        skillDiabetes,
        skillStroke,
        skillCHF,
        skillParkinsons,
        skillEndOfLife,
        skillVitalSigns,
        skillFallPrecautions,
        lastCompany,
        lastPosition,
        lastStartDate,
        lastEndDate,
        lastStartingPay,
        lastEndingPay,
        lastSupervisorName,
        lastSupervisorPhone,
        lastSupervisorEmail,
        lastJobDuties,
        lastLeaveReason,
        prevCompany,
        prevPosition,
        prevStartDate,
        prevEndDate,
        prevStartingPay,
        prevEndingPay,
        prevSupervisorName,
        prevSupervisorPhone,
        prevSupervisorEmail,
        prevJobDuties,
        prevLeaveReason,
        isUSCitizen,
        hasCriminalRecord,
        criminalExplanation,
        caregiverCategory,
        doNotWorkWith,
        lightHousekeepingOk,
        negativeTBTest,
        desiredHourlyPay,
        idealHoursPerWeek,
        desiredStartDate,
        daysOrNights,
        availableWeekends,
        fullOrPartTime,
        trueAvailability,
        lookingForInTeam,
        accommodationNeeded,
        accommodationDetails,
        ssn,
        gender,
        ethnicity,
      });

      // Store PDF in R2
      const pdfKey = `applications/${applicationId}/application-${applicationId}.pdf`;
      await c.env.R2_BUCKET.put(pdfKey, pdfBytes, {
        httpMetadata: {
          contentType: 'application/pdf',
        },
      });

      pdfUrl = `https://mochausercontent.com/${pdfKey}`;
      
      // Upload PDF to Dropbox
      if (c.env.DROPBOX_ACCESS_TOKEN) {
        try {
          const sanitizedFirstName = (firstName || 'Unknown').replace(/[^a-zA-Z0-9]/g, '');
          const sanitizedLastName = (lastName || 'Candidate').replace(/[^a-zA-Z0-9]/g, '');
          const candidateFolder = `/Shared/Caregivers/${sanitizedFirstName}-${sanitizedLastName}`;
          
          // Generate date stamp in MM-DD-YYYY format
          const now = new Date();
          const dateStamp = `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}-${now.getFullYear()}`;
          
          const dropboxResult = await uploadToDropbox(
            c.env,
            pdfBytes,
            `${sanitizedFirstName}-${sanitizedLastName}_Application_${dateStamp}.pdf`,
            candidateFolder
          );
          dropboxPdfUrl = dropboxResult.url;
          console.log('PDF uploaded to Dropbox:', dropboxPdfUrl);
        } catch (dropboxError) {
          console.error('Failed to upload PDF to Dropbox:', dropboxError);
        }
      }
      
      // Update application record with PDF URLs
      await c.env.DB.prepare(
        'UPDATE applications SET pdf_url = ?, dropbox_pdf_url = ? WHERE id = ?'
      ).bind(pdfUrl, dropboxPdfUrl, applicationId).run();
      
      console.log('PDF generated and stored:', pdfUrl);
    } catch (pdfError) {
      console.error('PDF generation failed:', pdfError);
      // Continue even if PDF fails
    }

    // Upload all document files to Dropbox
    const dropboxDocUrls: Record<string, string> = {};
    if (c.env.DROPBOX_ACCESS_TOKEN) {
      try {
        const sanitizedFirstName = (firstName || 'Unknown').replace(/[^a-zA-Z0-9]/g, '');
        const sanitizedLastName = (lastName || 'Candidate').replace(/[^a-zA-Z0-9]/g, '');
        const candidateFolder = `/Shared/Caregivers/${sanitizedFirstName}-${sanitizedLastName}`;
        
        // Generate date stamp in MM-DD-YYYY format
        const now = new Date();
        const dateStamp = `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}-${now.getFullYear()}`;
        
        const docFields = [
          { field: 'resume', url: resumeUrl, dbColumn: 'dropbox_resume_url' },
          { field: 'driversLicense', url: driversLicenseUrl, dbColumn: 'dropbox_drivers_license_url' },
          { field: 'ssnCard', url: ssnCardUrl, dbColumn: 'dropbox_ssn_card_url' },
          { field: 'bankStatements', url: bankStatementsUrl, dbColumn: 'dropbox_bank_statements_url' },
          { field: 'rentUtilities', url: rentUtilitiesUrl, dbColumn: 'dropbox_rent_utilities_url' },
          { field: 'payStubs', url: payStubsUrl, dbColumn: 'dropbox_pay_stubs_url' }
        ];

        for (const doc of docFields) {
          if (doc.url) {
            try {
              // Download from R2 and upload to Dropbox
              const fileResponse = await fetch(doc.url);
              if (fileResponse.ok) {
                const fileBuffer = await fileResponse.arrayBuffer();
                const originalFileName = doc.url.split('/').pop() || `${doc.field}.pdf`;
                const fileExtension = originalFileName.split('.').pop() || 'pdf';
                
                // Normalize document type names for readability
                const docTypeNames: Record<string, string> = {
                  'resume': 'Resume',
                  'driversLicense': 'DriversLicense',
                  'ssnCard': 'SSNCard',
                  'bankStatements': 'BankStatements',
                  'rentUtilities': 'RentUtilities',
                  'payStubs': 'PayStubs'
                };
                
                const normalizedFileName = `${sanitizedFirstName}-${sanitizedLastName}_${docTypeNames[doc.field] || doc.field}_${dateStamp}.${fileExtension}`;
                
                const dropboxResult = await uploadToDropbox(
                  c.env,
                  fileBuffer,
                  normalizedFileName,
                  candidateFolder
                );
                
                dropboxDocUrls[doc.field] = dropboxResult.url;
                
                // Update database with Dropbox URL
                await c.env.DB.prepare(
                  `UPDATE applications SET ${doc.dbColumn} = ? WHERE id = ?`
                ).bind(dropboxResult.url, applicationId).run();
                
                console.log(`${doc.field} uploaded to Dropbox:`, dropboxResult.url);
              }
            } catch (docError) {
              console.error(`Failed to upload ${doc.field} to Dropbox:`, docError);
            }
          }
        }
      } catch (dropboxError) {
        console.error('Dropbox document upload failed:', dropboxError);
      }
    }

    // Trigger webhook for application submitted - send normalized applicant data to CRM/Zapier
    try {
      const rawData = {
        // Application Meta
        applicationId,
        applicationMode: applicationMode || 'standard',
        submittedAt: submittedAt || new Date().toISOString(),
        
        // Personal Information
        firstName,
        lastName,
        maidenName,
        aliases,
        email,
        cellPhone,
        homePhone,
        birthDate,
        gender,
        ethnicity,
        ssn,
        
        // Contact & Address
        currentAddress: {
          address1: currentAddress1,
          address2: currentAddress2,
          city: currentCity,
          state: currentState,
          zip: currentZip
        },
        previousAddress: {
          address1: previousAddress1,
          address2: previousAddress2,
          city: previousCity,
          state: previousState,
          zip: previousZip
        },
        livedInSC12Months: toBool(livedInSC12Months),
        livedInNY: toBool(livedInNY),
        
        // Emergency Contact
        emergencyContact: {
          firstName: emergencyFirstName,
          lastName: emergencyLastName,
          phone: emergencyPhone,
          relationship: emergencyRelationship
        },
        
        // Professional Information
        yearsExperience,
        lastYearSchool,
        certifications: [
          normalizeCertification(cert1 ? { type: cert1, state: cert1State, active: toBool(cert1Active) } : null),
          normalizeCertification(cert2 ? { type: cert2, state: cert2State, active: toBool(cert2Active) } : null),
          normalizeCertification(cert3 ? { type: cert3, state: cert3State, active: toBool(cert3Active) } : null),
          normalizeCertification(cert4 ? { type: cert4, state: cert4State, active: toBool(cert4Active) } : null)
        ].filter(Boolean),
        specialTraining,
        resumeUrl,
        recruiterEmail,
        
        // Skills & Specializations (experience levels: No experience, Some experience, Proficient, Expert)
        skills: normalizeSkills({
          personalCare: {
            ambulation: skillAmbulation,
            bedBath: skillBedBath,
            shower: skillShower,
            tubBath: skillTubBath,
            dressing: skillDressing,
            incontinenceCleaning: skillIncontinenceCleaning,
            changeAdultBriefs: skillChangeAdultBriefs,
            feeding: skillFeeding,
            catheterCare: skillCatheterCare,
            oralHygiene: skillOralHygiene,
            dentures: skillDentures,
            toileting: skillToileting
          },
          medical: {
            medicationReminders: skillMedicationReminders,
            oxygen: skillOxygen,
            vitalSigns: skillVitalSigns
          },
          mobility: {
            repositioning: skillRepositioning,
            bedBound: skillBedBound,
            transferring: skillTransferring,
            gateBelt: skillGateBelt,
            hoyerLift: skillHoyerLift,
            transferBoard: skillTransferBoard,
            fallPrecautions: skillFallPrecautions
          },
          specializedCare: {
            diabetes: skillDiabetes,
            stroke: skillStroke,
            chf: skillCHF,
            parkinsons: skillParkinsons,
            endOfLife: skillEndOfLife
          }
        }),
        
        // Work Preferences
        caregiverCategory,
        doNotWorkWith,
        lightHousekeepingOk: toBool(lightHousekeepingOk),
        negativeTBTest: toBool(negativeTBTest),
        accommodationNeeded,
        accommodationDetails,
        desiredHourlyPay,
        idealHoursPerWeek,
        desiredStartDate,
        daysOrNights,
        availableWeekends: toBool(availableWeekends),
        fullOrPartTime,
        trueAvailability,
        lookingForInTeam,
        ownsVehicle: toBool(ownsVehicle),
        
        // Employment History
        lastJob: normalizeJobHistory(lastCompany ? {
          company: lastCompany,
          position: lastPosition,
          startDate: lastStartDate,
          endDate: lastEndDate,
          startingPay: lastStartingPay,
          endingPay: lastEndingPay,
          supervisorName: lastSupervisorName,
          supervisorPhone: lastSupervisorPhone,
          supervisorEmail: lastSupervisorEmail,
          duties: lastJobDuties,
          reasonForLeaving: lastLeaveReason
        } : null),
        previousJob: normalizeJobHistory(prevCompany ? {
          company: prevCompany,
          position: prevPosition,
          startDate: prevStartDate,
          endDate: prevEndDate,
          startingPay: prevStartingPay,
          endingPay: prevEndingPay,
          supervisorName: prevSupervisorName,
          supervisorPhone: prevSupervisorPhone,
          supervisorEmail: prevSupervisorEmail,
          duties: prevJobDuties,
          reasonForLeaving: prevLeaveReason
        } : null),
        
        // Background & Legal
        isUSCitizen: toBool(isUSCitizen),
        hasCriminalRecord: toBool(hasCriminalRecord),
        criminalExplanation,
        referralSource,
        
        // Uploaded Documents (R2 URLs)
        documents: {
          resume: resumeUrl || null,
          driversLicense: driversLicenseUrl || null,
          ssnCard: ssnCardUrl || null,
          bankStatements: bankStatementsUrl || null,
          rentUtilities: rentUtilitiesUrl || null,
          payStubs: payStubsUrl || null
        },
        
        // Dropbox Document URLs (all files uploaded to Dropbox)
        dropboxDocuments: {
          resume: dropboxDocUrls.resume || null,
          driversLicense: dropboxDocUrls.driversLicense || null,
          ssnCard: dropboxDocUrls.ssnCard || null,
          bankStatements: dropboxDocUrls.bankStatements || null,
          rentUtilities: dropboxDocUrls.rentUtilities || null,
          payStubs: dropboxDocUrls.payStubs || null,
          pdf: dropboxPdfUrl || null
        },
        
        // Generated PDF URLs (both R2 and Dropbox)
        pdfUrl: pdfUrl || null,
        dropboxPdfUrl: dropboxPdfUrl || null,
        
        // Field mappings for scoring
        years_experience: yearsExperience,
        last_year_school: lastYearSchool,
        cert1, cert1State, cert1Active: toBool(cert1Active),
        cert2, cert2State, cert2Active: toBool(cert2Active),
        cert3, cert3State, cert3Active: toBool(cert3Active),
        cert4, cert4State, cert4Active: toBool(cert4Active),
        skillDementia: skillDiabetes,
        skillEndOfLife: skillEndOfLife,
        skillFeeding: skillFeeding,
        skillBedBath: skillBedBath,
        skillTransferring: skillTransferring,
        skillHoyerLift: skillHoyerLift,
        skillMedicationReminders: skillMedicationReminders,
        skillVitalSigns: skillVitalSigns,
        skillToileting: skillToileting,
        skillIncontinenceCleaning: skillIncontinenceCleaning,
        owns_vehicle: toBool(ownsVehicle),
        last_leave_reason: lastLeaveReason,
        last_company: lastCompany,
        lastSupervisorName: lastSupervisorName,
        last_supervisor_name: lastSupervisorName,
        is_us_citizen: toBool(isUSCitizen),
        has_criminal_record: toBool(hasCriminalRecord),
        criminal_explanation: criminalExplanation,
        negative_tb_test: toBool(negativeTBTest)
      };
      
      // Calculate interview scores
      let scoringResult = null;
      try {
        scoringResult = calculateInterviewScores(rawData);
        
        // Save scores to database
        const scoresJSON = formatScoresForDB(scoringResult.scores);
        const notesText = scoringResult.notes.join('\n');
        
        await c.env.DB.prepare(`
          UPDATE applications 
          SET scores = ?,
              summary = ?,
              updated_at = datetime('now')
          WHERE id = ?
        `).bind(scoresJSON, notesText, applicationId).run();
        
        console.log('Standard application scored:', {
          overall: scoringResult.scores.overall,
          redFlags: scoringResult.redFlagsList.length
        });
      } catch (scoringError) {
        console.error('Failed to calculate scores:', scoringError);
        // Continue even if scoring fails
      }
      
      // Normalize all data before sending to webhook
      const normalizedData = normalizeApplicationData({
        ...rawData,
        // Include full scoring breakdown
        compassionAndEmpathy: scoringResult?.scores?.compassionAndEmpathy || 0,
        caregivingSkills: scoringResult?.scores?.caregivingSkills || 0,
        experienceScore: scoringResult?.scores?.experience || 0,
        educationAndCertifications: scoringResult?.scores?.educationAndCertifications || 0,
        workHistory: scoringResult?.scores?.workHistory || 0,
        redFlagsScore: scoringResult?.scores?.redFlags || 0,
        overallScore: scoringResult?.scores?.overall || 0,
        evaluationNotes: scoringResult?.notes || [],
        redFlags: scoringResult?.redFlagsList || []
      });
      
      // Upload JSON file to Dropbox
      let dropboxJsonUrl = '';
      if (c.env.DROPBOX_ACCESS_TOKEN) {
        try {
          const sanitizedFirstName = (firstName || 'Unknown').replace(/[^a-zA-Z0-9]/g, '');
          const sanitizedLastName = (lastName || 'Candidate').replace(/[^a-zA-Z0-9]/g, '');
          const folderPath = `/Shared/Caregivers/${sanitizedFirstName}-${sanitizedLastName}`;
          
          // Generate date stamp in MM-DD-YYYY format
          const now = new Date();
          const dateStamp = `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}-${now.getFullYear()}`;
          const jsonFileName = `${sanitizedFirstName}-${sanitizedLastName}_Application_${dateStamp}.json`;
          
          const jsonContent = JSON.stringify(normalizedData, null, 2);
          const jsonUploadResult = await uploadTextToDropbox(
            c.env,
            jsonContent,
            jsonFileName,
            folderPath
          );
          dropboxJsonUrl = jsonUploadResult.url;
          console.log('Application JSON uploaded to Dropbox:', dropboxJsonUrl);
        } catch (error) {
          console.error('Failed to upload JSON to Dropbox:', error);
        }
      }
      
      // Add JSON URL to normalized data
      const finalData = {
        ...normalizedData,
        dropboxJsonUrl
      };
      
      await triggerWebhook(c.env, 'application_submitted', finalData);
      
      // Update pipeline stage to "application"
      if (application.applicant_id) {
        try {
          await completeApplication(c.env, Number(application.applicant_id));
        } catch (pipelineError) {
          console.error('Pipeline update failed:', pipelineError);
          // Don't fail the submission if pipeline update fails
        }
      }
    } catch (webhookError) {
      console.error('Webhook trigger failed:', webhookError);
      // Don't fail the submission if webhook fails
    }

    // Send confirmation email to applicant
    try {
      const emailHtml = await fetch(new URL('/email-templates/application-confirmation.html', c.req.url).toString())
        .then(res => res.text())
        .catch(() => '');

      if (emailHtml && email) {
        await sendEmail(c.env, {
          to: email,
          subject: `Thank you for completing your application, ${firstName}`,
          html: emailHtml,
          from: 'jobs@scvisitingangels.com'
        });
      }
    } catch (emailError) {
      console.error('Confirmation email failed:', emailError);
      // Don't fail the submission if email fails
    }

    // Send admin notification email
    try {
      const adminEmailTemplate = await fetch(new URL('/email-templates/admin-application-notification.html', c.req.url).toString())
        .then(res => res.text())
        .catch(() => '');

      if (adminEmailTemplate) {
        // Replace template variables with actual data
        const adminLink = `${new URL(c.req.url).origin}/admin/applications/${applicationId}`;
        
        let adminEmailHtml = adminEmailTemplate
          .replace(/\{\{firstName\}\}/g, firstName || '')
          .replace(/\{\{lastName\}\}/g, lastName || '')
          .replace(/\{\{email\}\}/g, email || '')
          .replace(/\{\{cellPhone\}\}/g, cellPhone || '')
          .replace(/\{\{applicationId\}\}/g, applicationId.toString())
          .replace(/\{\{adminLink\}\}/g, adminLink)
          .replace(/\{\{pdfUrl\}\}/g, pdfUrl || '#');

        // Handle conditional file URLs
        if (resumeUrl) {
          adminEmailHtml = adminEmailHtml.replace(/\{\{#if resumeUrl\}\}/g, '').replace(/\{\{\/if\}\}/g, '').replace(/\{\{resumeUrl\}\}/g, resumeUrl);
        } else {
          adminEmailHtml = adminEmailHtml.replace(/\{\{#if resumeUrl\}\}[\s\S]*?\{\{\/if\}\}/g, '');
        }
        
        if (driversLicenseUrl) {
          adminEmailHtml = adminEmailHtml.replace(/\{\{#if driversLicenseUrl\}\}/g, '').replace(/\{\{\/if\}\}/g, '').replace(/\{\{driversLicenseUrl\}\}/g, driversLicenseUrl);
        } else {
          adminEmailHtml = adminEmailHtml.replace(/\{\{#if driversLicenseUrl\}\}[\s\S]*?\{\{\/if\}\}/g, '');
        }
        
        if (ssnCardUrl) {
          adminEmailHtml = adminEmailHtml.replace(/\{\{#if ssnCardUrl\}\}/g, '').replace(/\{\{\/if\}\}/g, '').replace(/\{\{ssnCardUrl\}\}/g, ssnCardUrl);
        } else {
          adminEmailHtml = adminEmailHtml.replace(/\{\{#if ssnCardUrl\}\}[\s\S]*?\{\{\/if\}\}/g, '');
        }
        
        if (bankStatementsUrl) {
          adminEmailHtml = adminEmailHtml.replace(/\{\{#if bankStatementsUrl\}\}/g, '').replace(/\{\{\/if\}\}/g, '').replace(/\{\{bankStatementsUrl\}\}/g, bankStatementsUrl);
        } else {
          adminEmailHtml = adminEmailHtml.replace(/\{\{#if bankStatementsUrl\}\}[\s\S]*?\{\{\/if\}\}/g, '');
        }
        
        if (rentUtilitiesUrl) {
          adminEmailHtml = adminEmailHtml.replace(/\{\{#if rentUtilitiesUrl\}\}/g, '').replace(/\{\{\/if\}\}/g, '').replace(/\{\{rentUtilitiesUrl\}\}/g, rentUtilitiesUrl);
        } else {
          adminEmailHtml = adminEmailHtml.replace(/\{\{#if rentUtilitiesUrl\}\}[\s\S]*?\{\{\/if\}\}/g, '');
        }
        
        if (payStubsUrl) {
          adminEmailHtml = adminEmailHtml.replace(/\{\{#if payStubsUrl\}\}/g, '').replace(/\{\{\/if\}\}/g, '').replace(/\{\{payStubsUrl\}\}/g, payStubsUrl);
        } else {
          adminEmailHtml = adminEmailHtml.replace(/\{\{#if payStubsUrl\}\}[\s\S]*?\{\{\/if\}\}/g, '');
        }

        await sendEmail(c.env, {
          to: ['jobs@scvisitingangels.com', 'admin@scvisitingangels.com'],
          subject: `Application Received: ${firstName} ${lastName}`,
          html: adminEmailHtml,
          from: 'jobs@scvisitingangels.com'
        });
      }
    } catch (emailError) {
      console.error('Admin notification email failed:', emailError);
      // Don't fail the submission if email fails
    }

    return c.json({ 
      success: true, 
      applicationId,
      message: 'Application submitted successfully'
    });

  } catch (error) {
    console.error('Application submission error:', error);
    return c.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error',
      details: 'There was an error saving your application. Please try again or contact support.'
    }, 500);
  }
});

export default app;
