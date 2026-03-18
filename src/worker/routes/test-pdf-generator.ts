import { Hono } from 'hono';
import { PDFGenerator } from '../services/pdf-generator';

const app = new Hono<{ Bindings: Env }>();

// Test PDF generation with sample data
app.get('/test-pdf-generator', async (c) => {
  try {
    const generator = await PDFGenerator.create();
    
    // Sample application data
    const sampleData = {
      applicationId: 12345,
      firstName: 'Sarah',
      lastName: 'Johnson',
      maidenName: 'Smith',
      cellPhone: '(843) 555-0123',
      homePhone: '(843) 555-0456',
      birthDate: '1985-06-15',
      email: 'sarah.johnson@email.com',
      referralSource: 'Job Board',
      currentAddress1: '123 Magnolia Street',
      currentAddress2: 'Apt 4B',
      currentCity: 'Charleston',
      currentState: 'SC',
      currentZip: '29401',
      previousAddress1: '456 Oak Avenue',
      previousCity: 'Columbia',
      previousState: 'SC',
      previousZip: '29201',
      livedInSC12Months: 'Yes',
      ownsVehicle: 'Yes',
      emergencyFirstName: 'Michael',
      emergencyLastName: 'Johnson',
      emergencyPhone: '(843) 555-0789',
      emergencyRelationship: 'Spouse',
      yearsExperience: '8 years',
      lastYearSchool: 'High School Graduate',
      cert1: 'CNA',
      cert1State: 'SC',
      cert1Active: 'Yes',
      cert2: 'CPR',
      cert2State: 'SC',
      cert2Active: 'Yes',
      cert3: 'First Aid',
      cert3State: 'SC',
      skillAmbulation: 'Expert',
      skillBedBath: 'Proficient',
      skillDressing: 'Expert',
      skillIncontinenceCleaning: 'Proficient',
      skillFeeding: 'Expert',
      skillMedicationReminders: 'Proficient',
      skillTransferring: 'Expert',
      skillDiabetes: 'Proficient',
      skillEndOfLife: 'Some experience',
      skillVitalSigns: 'Proficient',
      skillROM: 'Proficient',
      skillOralCare: 'Expert',
      skillCatheterCare: 'Some experience',
      skillAlzheimers: 'Proficient',
      skillParkinson: 'Some experience',
      skillOxygen: 'Proficient',
      skillWoundCare: 'Some experience',
      skillHoyer: 'Expert',
      skillGaitBelt: 'Expert',
      previousEmployer1: 'Sunrise Senior Living',
      previousPosition1: 'Certified Nursing Assistant',
      previousDates1: '2018-03-01 - 2023-12-31',
      previousSalary1: '$14.50 - $18.00',
      previousReason1: 'Seeking better work-life balance',
      previousEmployer2: 'Home Care Solutions',
      previousPosition2: 'Home Health Aide',
      previousDates2: '2015-06-01 - 2018-02-28',
      previousSalary2: '$12.00 - $14.00',
      previousReason2: 'Career advancement opportunity',
      backgroundCheckConsent: 'Yes',
      criminalHistory: 'No',
      caregiverCategory: 'Home Health Aide',
      lightHousekeepingOk: 'Yes',
      desiredPay: '$18-20/hour',
      desiredStartDate: '2024-02-01',
      daysOrNights: 'Days',
      availableWeekends: 'Yes',
      fullOrPartTime: 'Full Time',
      trueAvailability: 'Monday-Friday 7am-7pm, weekends as needed',
      lookingForInTeam: 'Supportive environment with opportunities for professional growth',
      accommodationNeeded: 'No',
    };

    const pdfBytes = await generator.generateApplicationPDF(sampleData);

    // Return the PDF
    return new Response(pdfBytes, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'inline; filename="sample-application.pdf"',
      },
    });
  } catch (error) {
    console.error('Error generating test PDF:', error);
    return c.json({ 
      error: 'Failed to generate test PDF',
      details: error instanceof Error ? error.message : String(error)
    }, 500);
  }
});

export default app;
