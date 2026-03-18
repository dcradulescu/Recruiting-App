import { PDFDocument, rgb, StandardFonts, PDFFont, PDFPage } from 'pdf-lib';

interface ApplicationData {
  applicationId: number;
  recruiterEmail?: string;
  firstName: string;
  lastName: string;
  maidenName?: string;
  aliases?: string;
  cellPhone: string;
  homePhone?: string;
  birthDate?: string;
  email: string;
  referralSource: string;
  currentAddress1: string;
  currentAddress2?: string;
  currentCity: string;
  currentState: string;
  currentZip: string;
  previousAddress1?: string;
  previousAddress2?: string;
  previousCity?: string;
  previousState?: string;
  previousZip?: string;
  livedInSC12Months?: string;
  livedInNY?: string;
  ownsVehicle?: string;
  emergencyFirstName?: string;
  emergencyLastName?: string;
  emergencyPhone?: string;
  emergencyRelationship?: string;
  resumeUrl?: string;
  yearsExperience?: string;
  driversLicenseUrl?: string;
  bankStatementsUrl?: string;
  rentUtilitiesUrl?: string;
  payStubsUrl?: string;
  ssnCardUrl?: string;
  lastYearSchool?: string;
  cert1?: string;
  cert1State?: string;
  cert1Active?: string;
  cert2?: string;
  cert2State?: string;
  cert2Active?: string;
  cert3?: string;
  cert3State?: string;
  cert3Active?: string;
  cert4?: string;
  cert4State?: string;
  cert4Active?: string;
  specialTraining?: string;
  skillAmbulation?: string;
  skillBedBath?: string;
  skillShower?: string;
  skillTubBath?: string;
  skillDressing?: string;
  skillIncontinenceCleaning?: string;
  skillChangeAdultBriefs?: string;
  skillFeeding?: string;
  skillCatheterCare?: string;
  skillMedicationReminders?: string;
  skillOralHygiene?: string;
  skillDentures?: string;
  skillOxygen?: string;
  skillRepositioning?: string;
  skillBedBound?: string;
  skillToileting?: string;
  skillTransferring?: string;
  skillGateBelt?: string;
  skillHoyerLift?: string;
  skillTransferBoard?: string;
  skillDiabetes?: string;
  skillStroke?: string;
  skillCHF?: string;
  skillParkinsons?: string;
  skillEndOfLife?: string;
  skillVitalSigns?: string;
  skillFallPrecautions?: string;
  caregiverCategory?: string;
  doNotWorkWith?: string;
  lightHousekeepingOk?: string;
  negativeTBTest?: string;
  accommodationNeeded?: string;
  accommodationDetails?: string;
  lastCompany?: string;
  lastPosition?: string;
  lastStartDate?: string;
  lastEndDate?: string;
  lastStartingPay?: string;
  lastEndingPay?: string;
  lastSupervisorName?: string;
  lastSupervisorPhone?: string;
  lastSupervisorEmail?: string;
  lastJobDuties?: string;
  lastLeaveReason?: string;
  prevCompany?: string;
  prevPosition?: string;
  prevStartDate?: string;
  prevEndDate?: string;
  prevStartingPay?: string;
  prevEndingPay?: string;
  prevSupervisorName?: string;
  prevSupervisorPhone?: string;
  prevSupervisorEmail?: string;
  prevJobDuties?: string;
  prevLeaveReason?: string;
  isUSCitizen?: string;
  hasCriminalRecord?: string;
  criminalExplanation?: string;
  ssn?: string;
  gender?: string;
  ethnicity?: string;
  desiredHourlyPay?: string;
  idealHoursPerWeek?: string;
  desiredStartDate?: string;
  daysOrNights?: string;
  availableWeekends?: string;
  fullOrPartTime?: string;
  trueAvailability?: string;
  lookingForInTeam?: string;
}

export class PDFGenerator {
  private doc: PDFDocument;
  private currentPage: PDFPage;
  private font: PDFFont;
  private boldFont: PDFFont;
  private currentY: number;
  private readonly pageWidth = 612;
  private readonly pageHeight = 792;
  private readonly margin = 40;
  private readonly primaryColor = rgb(0.102, 0.353, 0.588);
  private readonly accentColor = rgb(0.996, 0.922, 0.6);
  private readonly textColor = rgb(0.2, 0.2, 0.2);
  private readonly lightGray = rgb(0.95, 0.95, 0.95);

  private constructor(doc: PDFDocument, font: PDFFont, boldFont: PDFFont) {
    this.doc = doc;
    this.font = font;
    this.boldFont = boldFont;
    this.currentPage = doc.addPage([this.pageWidth, this.pageHeight]);
    this.currentY = this.pageHeight - this.margin;
  }

  static async create(): Promise<PDFGenerator> {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const boldFont = await doc.embedFont(StandardFonts.HelveticaBold);
    return new PDFGenerator(doc, font, boldFont);
  }

  private checkPageBreak(spaceNeeded: number): void {
    if (this.currentY - spaceNeeded < this.margin + 20) {
      this.currentPage = this.doc.addPage([this.pageWidth, this.pageHeight]);
      this.currentY = this.pageHeight - this.margin;
      this.addPageNumber();
    }
  }

  private addPageNumber(): void {
    const pageNum = this.doc.getPageCount();
    const text = `Page ${pageNum}`;
    const textWidth = this.font.widthOfTextAtSize(text, 9);
    this.currentPage.drawText(text, {
      x: (this.pageWidth - textWidth) / 2,
      y: 25,
      size: 9,
      font: this.font,
      color: this.textColor,
    });
  }

  private drawHeader(data: ApplicationData): void {
    this.currentPage.drawRectangle({
      x: 0,
      y: this.pageHeight - 70,
      width: this.pageWidth,
      height: 70,
      color: this.primaryColor,
    });

    this.currentPage.drawRectangle({
      x: 0,
      y: this.pageHeight - 74,
      width: this.pageWidth,
      height: 4,
      color: this.accentColor,
    });

    const title = 'CAREGIVER APPLICATION';
    const titleWidth = this.boldFont.widthOfTextAtSize(title, 22);
    this.currentPage.drawText(title, {
      x: (this.pageWidth - titleWidth) / 2,
      y: this.pageHeight - 40,
      size: 22,
      font: this.boldFont,
      color: rgb(1, 1, 1),
    });

    const subtitle = `${data.firstName} ${data.lastName}`;
    const subtitleWidth = this.font.widthOfTextAtSize(subtitle, 13);
    this.currentPage.drawText(subtitle, {
      x: (this.pageWidth - subtitleWidth) / 2,
      y: this.pageHeight - 60,
      size: 13,
      font: this.font,
      color: rgb(1, 1, 1),
    });

    this.currentY = this.pageHeight - 90;
  }

  private drawSectionHeader(title: string): void {
    this.checkPageBreak(35);
    
    this.currentPage.drawRectangle({
      x: this.margin,
      y: this.currentY - 20,
      width: this.pageWidth - 2 * this.margin,
      height: 22,
      color: this.lightGray,
    });

    this.currentPage.drawText(title, {
      x: this.margin + 8,
      y: this.currentY - 15,
      size: 12,
      font: this.boldFont,
      color: this.primaryColor,
    });

    this.currentY -= 32;
  }

  private drawField(label: string, value: string): void {
    this.checkPageBreak(18);
    
    this.currentPage.drawText(label, {
      x: this.margin,
      y: this.currentY,
      size: 9,
      font: this.boldFont,
      color: this.textColor,
    });

    const labelWidth = this.boldFont.widthOfTextAtSize(label, 9);
    const maxValueWidth = this.pageWidth - 2 * this.margin - labelWidth - 10;
    const displayValue = value || 'N/A';
    
    let finalValue = displayValue;
    if (this.font.widthOfTextAtSize(displayValue, 9) > maxValueWidth) {
      while (this.font.widthOfTextAtSize(finalValue + '...', 9) > maxValueWidth && finalValue.length > 0) {
        finalValue = finalValue.slice(0, -1);
      }
      finalValue += '...';
    }

    this.currentPage.drawText(finalValue, {
      x: this.margin + labelWidth + 5,
      y: this.currentY,
      size: 9,
      font: this.font,
      color: rgb(0.4, 0.4, 0.4),
    });

    this.currentY -= 15;
  }

  private drawTwoColumnRow(label1: string, value1: string, label2: string, value2: string): void {
    this.checkPageBreak(18);
    
    const leftX = this.margin;
    const rightX = this.pageWidth / 2 + 10;
    const columnWidth = (this.pageWidth / 2) - this.margin - 20;
    
    this.currentPage.drawText(label1, {
      x: leftX,
      y: this.currentY,
      size: 9,
      font: this.boldFont,
      color: this.textColor,
    });

    const label1Width = this.boldFont.widthOfTextAtSize(label1, 9);
    const maxValue1Width = columnWidth - label1Width - 5;
    let displayValue1 = value1 || 'N/A';
    if (this.font.widthOfTextAtSize(displayValue1, 9) > maxValue1Width) {
      while (this.font.widthOfTextAtSize(displayValue1 + '...', 9) > maxValue1Width && displayValue1.length > 0) {
        displayValue1 = displayValue1.slice(0, -1);
      }
      displayValue1 += '...';
    }

    this.currentPage.drawText(displayValue1, {
      x: leftX + label1Width + 5,
      y: this.currentY,
      size: 9,
      font: this.font,
      color: rgb(0.4, 0.4, 0.4),
    });

    this.currentPage.drawText(label2, {
      x: rightX,
      y: this.currentY,
      size: 9,
      font: this.boldFont,
      color: this.textColor,
    });

    const label2Width = this.boldFont.widthOfTextAtSize(label2, 9);
    const maxValue2Width = columnWidth - label2Width - 5;
    let displayValue2 = value2 || 'N/A';
    if (this.font.widthOfTextAtSize(displayValue2, 9) > maxValue2Width) {
      while (this.font.widthOfTextAtSize(displayValue2 + '...', 9) > maxValue2Width && displayValue2.length > 0) {
        displayValue2 = displayValue2.slice(0, -1);
      }
      displayValue2 += '...';
    }

    this.currentPage.drawText(displayValue2, {
      x: rightX + label2Width + 5,
      y: this.currentY,
      size: 9,
      font: this.font,
      color: rgb(0.4, 0.4, 0.4),
    });

    this.currentY -= 15;
  }

  private drawSkillsList(skills: { [key: string]: string | undefined }): void {
    const skillsPerRow = 2;
    const columnWidth = (this.pageWidth - 2 * this.margin) / skillsPerRow;
    let skillCount = 0;

    for (const [key, value] of Object.entries(skills)) {
      if (!value || value === '0' || value === '') continue;

      const column = skillCount % skillsPerRow;
      const x = this.margin + (column * columnWidth);
      
      if (column === 0 && skillCount > 0) {
        this.currentY -= 14;
      }
      
      this.checkPageBreak(18);

      this.currentPage.drawRectangle({
        x,
        y: this.currentY - 1,
        width: 7,
        height: 7,
        borderColor: this.primaryColor,
        borderWidth: 1,
      });

      this.currentPage.drawText('X', {
        x: x + 1.5,
        y: this.currentY,
        size: 6,
        font: this.boldFont,
        color: this.primaryColor,
      });

      const skillName = key.replace('skill', '').replace(/([A-Z])/g, ' $1').trim();
      
      // Map numeric value to experience level for display
      let experienceLevel = '';
      switch(value) {
        case '1': experienceLevel = 'Minimal'; break;
        case '2': experienceLevel = 'Some Experience'; break;
        case '3': experienceLevel = 'Moderate'; break;
        case '4': experienceLevel = 'Proficient'; break;
        case '5': experienceLevel = 'Expert'; break;
        default: experienceLevel = `Level ${value}`;
      }
      
      const displayText = `${skillName} (${value}/5 - ${experienceLevel})`;
      
      this.currentPage.drawText(displayText, {
        x: x + 11,
        y: this.currentY,
        size: 8,
        font: this.font,
        color: this.textColor,
      });

      skillCount++;
    }

    if (skillCount > 0) {
      this.currentY -= 18;
    }
  }

  private drawMultilineField(label: string, value: string): void {
    if (!value) return;
    
    this.checkPageBreak(20);
    
    this.currentPage.drawText(label, {
      x: this.margin,
      y: this.currentY,
      size: 9,
      font: this.boldFont,
      color: this.textColor,
    });
    
    this.currentY -= 12;
    
    const lines = this.wrapText(value, this.pageWidth - 2 * this.margin - 15);
    for (const line of lines) {
      this.checkPageBreak(14);
      this.currentPage.drawText(line, {
        x: this.margin + 10,
        y: this.currentY,
        size: 8,
        font: this.font,
        color: rgb(0.4, 0.4, 0.4),
      });
      this.currentY -= 12;
    }
    
    this.currentY -= 3;
  }

  async generateApplicationPDF(data: ApplicationData): Promise<Uint8Array> {
    this.drawHeader(data);

    this.drawSectionHeader('PERSONAL INFORMATION');
    this.drawTwoColumnRow('First Name:', data.firstName, 'Last Name:', data.lastName);
    if (data.maidenName) this.drawField('Maiden Name:', data.maidenName);
    if (data.aliases) this.drawField('Aliases/Other Names:', data.aliases);
    this.drawTwoColumnRow('Cell Phone:', data.cellPhone, 'Email:', data.email);
    if (data.homePhone) this.drawField('Home Phone:', data.homePhone);
    if (data.birthDate) this.drawField('Date of Birth:', data.birthDate);
    this.drawField('How Referred:', data.referralSource);
    if (data.gender) this.drawField('Gender:', data.gender);
    if (data.ethnicity) this.drawField('Ethnicity:', data.ethnicity);
    if (data.ssn) this.drawField('SSN:', data.ssn);
    this.currentY -= 8;

    this.drawSectionHeader('CURRENT ADDRESS');
    this.drawField('Street Address:', data.currentAddress1);
    if (data.currentAddress2) this.drawField('Address Line 2:', data.currentAddress2);
    this.drawTwoColumnRow('City:', data.currentCity, 'State:', data.currentState);
    this.drawField('Zip Code:', data.currentZip);
    if (data.livedInSC12Months) this.drawField('Lived in SC 12+ months:', data.livedInSC12Months);
    if (data.livedInNY) this.drawField('Lived in NY:', data.livedInNY);
    if (data.ownsVehicle) this.drawField('Owns Vehicle:', data.ownsVehicle);
    this.currentY -= 8;

    if (data.previousAddress1) {
      this.drawSectionHeader('PREVIOUS ADDRESS');
      this.drawField('Street Address:', data.previousAddress1);
      if (data.previousAddress2) this.drawField('Address Line 2:', data.previousAddress2);
      if (data.previousCity && data.previousState) {
        this.drawTwoColumnRow('City:', data.previousCity, 'State:', data.previousState);
      }
      if (data.previousZip) this.drawField('Zip Code:', data.previousZip);
      this.currentY -= 8;
    }

    if (data.emergencyFirstName) {
      this.drawSectionHeader('EMERGENCY CONTACT');
      this.drawTwoColumnRow('First Name:', data.emergencyFirstName, 'Last Name:', data.emergencyLastName || '');
      this.drawTwoColumnRow('Phone:', data.emergencyPhone || '', 'Relationship:', data.emergencyRelationship || '');
      this.currentY -= 8;
    }

    this.drawSectionHeader('EDUCATION & CERTIFICATIONS');
    if (data.lastYearSchool) this.drawField('Education Level:', data.lastYearSchool);
    if (data.yearsExperience) this.drawField('Years of Experience:', data.yearsExperience);
    if (data.specialTraining) this.drawField('Special Training:', data.specialTraining);
    
    if (data.cert1 && data.cert1 !== 'Please Select' && data.cert1 !== '') {
      this.drawTwoColumnRow('Certification 1:', data.cert1, 'State:', data.cert1State || '');
      if (data.cert1Active) this.drawField('Active:', data.cert1Active);
    }
    if (data.cert2 && data.cert2 !== 'Please Select' && data.cert2 !== '') {
      this.drawTwoColumnRow('Certification 2:', data.cert2, 'State:', data.cert2State || '');
      if (data.cert2Active) this.drawField('Active:', data.cert2Active);
    }
    if (data.cert3 && data.cert3 !== 'Please Select' && data.cert3 !== '') {
      this.drawTwoColumnRow('Certification 3:', data.cert3, 'State:', data.cert3State || '');
      if (data.cert3Active) this.drawField('Active:', data.cert3Active);
    }
    if (data.cert4 && data.cert4 !== 'Please Select' && data.cert4 !== '') {
      this.drawTwoColumnRow('Certification 4:', data.cert4, 'State:', data.cert4State || '');
      if (data.cert4Active) this.drawField('Active:', data.cert4Active);
    }
    this.currentY -= 8;

    const hasDocuments = data.resumeUrl || data.driversLicenseUrl || data.bankStatementsUrl || 
                        data.rentUtilitiesUrl || data.payStubsUrl || data.ssnCardUrl;
    if (hasDocuments) {
      this.drawSectionHeader('UPLOADED DOCUMENTS');
      if (data.resumeUrl) this.drawField('Resume:', 'Uploaded');
      if (data.driversLicenseUrl) this.drawField('Driver License:', 'Uploaded');
      if (data.ssnCardUrl) this.drawField('SSN Card:', 'Uploaded');
      if (data.bankStatementsUrl) this.drawField('Bank Statements:', 'Uploaded');
      if (data.rentUtilitiesUrl) this.drawField('Rent/Utilities:', 'Uploaded');
      if (data.payStubsUrl) this.drawField('Pay Stubs:', 'Uploaded');
      this.currentY -= 8;
    }

    this.drawSectionHeader('SKILLS & EXPERIENCE LEVELS');
    const skills = {
      skillAmbulation: data.skillAmbulation,
      skillBedBath: data.skillBedBath,
      skillShower: data.skillShower,
      skillTubBath: data.skillTubBath,
      skillDressing: data.skillDressing,
      skillIncontinenceCleaning: data.skillIncontinenceCleaning,
      skillChangeAdultBriefs: data.skillChangeAdultBriefs,
      skillFeeding: data.skillFeeding,
      skillCatheterCare: data.skillCatheterCare,
      skillMedicationReminders: data.skillMedicationReminders,
      skillOralHygiene: data.skillOralHygiene,
      skillDentures: data.skillDentures,
      skillOxygen: data.skillOxygen,
      skillRepositioning: data.skillRepositioning,
      skillBedBound: data.skillBedBound,
      skillToileting: data.skillToileting,
      skillTransferring: data.skillTransferring,
      skillGateBelt: data.skillGateBelt,
      skillHoyerLift: data.skillHoyerLift,
      skillTransferBoard: data.skillTransferBoard,
      skillDiabetes: data.skillDiabetes,
      skillStroke: data.skillStroke,
      skillCHF: data.skillCHF,
      skillParkinsons: data.skillParkinsons,
      skillEndOfLife: data.skillEndOfLife,
      skillVitalSigns: data.skillVitalSigns,
      skillFallPrecautions: data.skillFallPrecautions,
    };
    this.drawSkillsList(skills);
    this.currentY -= 8;

    if (data.lastCompany) {
      this.drawSectionHeader('MOST RECENT EMPLOYMENT');
      this.drawTwoColumnRow('Company:', data.lastCompany, 'Position:', data.lastPosition || '');
      if (data.lastStartDate || data.lastEndDate) {
        this.drawTwoColumnRow('Start Date:', data.lastStartDate || '', 'End Date:', data.lastEndDate || '');
      }
      if (data.lastStartingPay || data.lastEndingPay) {
        this.drawTwoColumnRow('Starting Pay:', data.lastStartingPay || '', 'Ending Pay:', data.lastEndingPay || '');
      }
      if (data.lastSupervisorName) this.drawField('Supervisor:', data.lastSupervisorName);
      if (data.lastSupervisorPhone) this.drawField('Supervisor Phone:', data.lastSupervisorPhone);
      if (data.lastSupervisorEmail) this.drawField('Supervisor Email:', data.lastSupervisorEmail);
      this.drawMultilineField('Job Duties:', data.lastJobDuties || '');
      this.drawMultilineField('Reason for Leaving:', data.lastLeaveReason || '');
      this.currentY -= 8;
    }

    if (data.prevCompany) {
      this.drawSectionHeader('PREVIOUS EMPLOYMENT');
      this.drawTwoColumnRow('Company:', data.prevCompany, 'Position:', data.prevPosition || '');
      if (data.prevStartDate || data.prevEndDate) {
        this.drawTwoColumnRow('Start Date:', data.prevStartDate || '', 'End Date:', data.prevEndDate || '');
      }
      if (data.prevStartingPay || data.prevEndingPay) {
        this.drawTwoColumnRow('Starting Pay:', data.prevStartingPay || '', 'Ending Pay:', data.prevEndingPay || '');
      }
      if (data.prevSupervisorName) this.drawField('Supervisor:', data.prevSupervisorName);
      if (data.prevSupervisorPhone) this.drawField('Supervisor Phone:', data.prevSupervisorPhone);
      if (data.prevSupervisorEmail) this.drawField('Supervisor Email:', data.prevSupervisorEmail);
      this.drawMultilineField('Job Duties:', data.prevJobDuties || '');
      this.drawMultilineField('Reason for Leaving:', data.prevLeaveReason || '');
      this.currentY -= 8;
    }

    this.drawSectionHeader('JOB PREFERENCES & AVAILABILITY');
    if (data.caregiverCategory) this.drawField('Position Type:', data.caregiverCategory);
    if (data.fullOrPartTime) this.drawField('Employment Type:', data.fullOrPartTime);
    if (data.daysOrNights) this.drawField('Shift Preference:', data.daysOrNights);
    if (data.availableWeekends) this.drawField('Weekend Availability:', data.availableWeekends);
    if (data.desiredHourlyPay) this.drawField('Desired Hourly Pay:', data.desiredHourlyPay);
    if (data.idealHoursPerWeek) this.drawField('Ideal Hours/Week:', data.idealHoursPerWeek);
    if (data.desiredStartDate) this.drawField('Available Start Date:', data.desiredStartDate);
    if (data.lightHousekeepingOk) this.drawField('Light Housekeeping OK:', data.lightHousekeepingOk);
    if (data.negativeTBTest) this.drawField('Negative TB Test:', data.negativeTBTest);
    this.drawMultilineField('Availability Details:', data.trueAvailability || '');
    this.drawMultilineField('Looking For in Team:', data.lookingForInTeam || '');
    if (data.doNotWorkWith) this.drawMultilineField('Do Not Work With:', data.doNotWorkWith);
    this.currentY -= 8;

    if (data.accommodationNeeded === 'Yes' && data.accommodationDetails) {
      this.drawSectionHeader('ACCOMMODATIONS');
      this.drawMultilineField('Details:', data.accommodationDetails);
      this.currentY -= 8;
    }

    this.drawSectionHeader('BACKGROUND INFORMATION');
    if (data.isUSCitizen) this.drawField('US Citizen:', data.isUSCitizen);
    if (data.hasCriminalRecord) this.drawField('Criminal Record:', data.hasCriminalRecord);
    if (data.hasCriminalRecord === 'Yes' && data.criminalExplanation) {
      this.drawMultilineField('Explanation:', data.criminalExplanation);
    }
    
    this.addPageNumber();
    
    const footerText = `Application ID: ${data.applicationId} | Generated: ${new Date().toLocaleDateString()}`;
    const footerWidth = this.font.widthOfTextAtSize(footerText, 8);
    this.currentPage.drawText(footerText, {
      x: (this.pageWidth - footerWidth) / 2,
      y: 12,
      size: 8,
      font: this.font,
      color: rgb(0.5, 0.5, 0.5),
    });

    return await this.doc.save();
  }

  private wrapText(text: string, maxWidth: number): string[] {
    const words = text.split(' ');
    const lines: string[] = [];
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const width = this.font.widthOfTextAtSize(testLine, 8);
      
      if (width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    
    if (currentLine) {
      lines.push(currentLine);
    }
    
    return lines;
  }
}
