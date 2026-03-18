# File Storage Policy - CRITICAL PROJECT RULE

## Universal Policy: ALL Files to Dropbox + Zapier

**Every file related to an applicant/candidate MUST:**
1. ✅ Be uploaded to Dropbox in the candidate's folder
2. ✅ Have the Dropbox URL included in the Zapier webhook payload
3. ✅ Use normalized naming: `{Lastname}-{Firstname}_DocumentType.extension`

This is a non-negotiable architectural requirement for the entire project.

---

## File Types Covered

### User-Uploaded Documents
- Resume (PDF, DOC, DOCX)
- Driver's License (JPG, PNG, PDF)
- SSN Card (JPG, PNG, PDF)
- Bank Statements (PDF)
- Rent/Utilities (PDF)
- Pay Stubs (PDF)

### System-Generated Files
- Application PDF summaries
- JSON data exports

### Audio Files
- Phone interview recordings (.mp3)
- Phone interview transcripts (.txt)

### Video Files
- Avatar interview recordings (.webm)

### Any Future File Type
- ANY file associated with a candidate/applicant must follow this policy

---

## Folder Structure

```
/Shared/Caregivers/{Firstname}-{Lastname}/
├── {Firstname}-{Lastname}_Application_{MM-DD-YYYY}.pdf
├── {Firstname}-{Lastname}_Resume_{MM-DD-YYYY}.pdf
├── {Firstname}-{Lastname}_DriversLicense_{MM-DD-YYYY}.jpg
├── {Firstname}-{Lastname}_SSNCard_{MM-DD-YYYY}.jpg
├── {Firstname}-{Lastname}_BankStatements_{MM-DD-YYYY}.pdf
├── {Firstname}-{Lastname}_RentUtilities_{MM-DD-YYYY}.pdf
├── {Firstname}-{Lastname}_PayStubs_{MM-DD-YYYY}.pdf
├── {Firstname}-{Lastname}_PhoneInterview_{MM-DD-YYYY}.mp3
├── {Firstname}-{Lastname}_PhoneInterview_Transcript_{MM-DD-YYYY}.txt
├── {Firstname}-{Lastname}_AvatarInterview_{MM-DD-YYYY}.webm
└── {Firstname}-{Lastname}_Application_{MM-DD-YYYY}.json
```

---

## File Naming Convention

**Format:** `{Firstname}-{Lastname}_{DocumentType}_{MM-DD-YYYY}.extension`

**Document Type Names:**
- `Application` - Generated PDF summary
- `Resume` - User-uploaded resume
- `DriversLicense` - Driver's license scan
- `SSNCard` - Social Security card
- `BankStatements` - Bank statements
- `RentUtilities` - Rent or utility bills
- `PayStubs` - Pay stubs
- `PhoneInterview` - Phone interview audio
- `PhoneInterview_Transcript` - Phone interview text
- `AvatarInterview` - Avatar video interview

**Name Sanitization:**
- Remove all non-alphanumeric characters from first/last names
- Use only A-Z, a-z, 0-9 in sanitized names
- Example: "O'Brien" → "OBrien"

**Date Stamp:**
- Format: MM-DD-YYYY (e.g., 01-15-2024)
- Represents the date the file was uploaded/generated
- Always uses 2 digits for month and day, 4 digits for year

---

## Implementation Requirements

### For All File Upload Endpoints

```typescript
// 1. Import Dropbox service
import { uploadToDropbox, uploadTextToDropbox } from '../services/dropbox-service';

// 2. Get candidate name and sanitize
const sanitizedFirstName = (firstName || 'Unknown').replace(/[^a-zA-Z0-9]/g, '');
const sanitizedLastName = (lastName || 'Candidate').replace(/[^a-zA-Z0-9]/g, '');
const candidateFolder = `/Shared/Caregivers/${sanitizedFirstName}-${sanitizedLastName}`;

// 3. Generate date stamp in MM-DD-YYYY format
const now = new Date();
const dateStamp = `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}-${now.getFullYear()}`;

// 4. Upload to Dropbox (binary files)
if (c.env.DROPBOX_ACCESS_TOKEN) {
  const normalizedFileName = `${sanitizedFirstName}-${sanitizedLastName}_DocumentType_${dateStamp}.ext`;
  const dropboxResult = await uploadToDropbox(
    c.env,
    fileBuffer, // ArrayBuffer
    normalizedFileName,
    candidateFolder
  );
  dropboxUrl = dropboxResult.url;
}

// 5. Upload to Dropbox (text files like JSON/transcripts)
if (c.env.DROPBOX_ACCESS_TOKEN) {
  const jsonFileName = `${sanitizedFirstName}-${sanitizedLastName}_Application_${dateStamp}.json`;
  const jsonContent = JSON.stringify(data, null, 2);
  const dropboxResult = await uploadTextToDropbox(
    c.env,
    jsonContent,
    jsonFileName,
    candidateFolder
  );
  dropboxJsonUrl = dropboxResult.url;
}

// 6. Include ALL Dropbox URLs in Zapier webhook
const webhookPayload = {
  ...otherData,
  dropboxPdfUrl,
  dropboxJsonUrl,
  dropboxDocuments: {
    resume: dropboxResumeUrl,
    driversLicense: dropboxDriversLicenseUrl,
    // ... all document URLs
  }
};
await triggerWebhook(c.env, 'event_name', webhookPayload);
```

---

## Current Implementation Status

### ✅ FULLY COMPLIANT

#### submit-application.ts (Standard Form Applications)
- Uploads 7 files to Dropbox:
  - Application PDF
  - Resume
  - Driver's License
  - SSN Card
  - Bank Statements
  - Rent/Utilities
  - Pay Stubs
  - JSON data export
- All Dropbox URLs in `application_submitted` webhook
- Normalized naming: ✓
- Folder structure: ✓

#### ai-avatar-recording.ts (Avatar Interviews)
- Uploads 2 files to Dropbox:
  - Avatar interview video (.webm)
  - JSON data export
- All Dropbox URLs in `avatar_interview_completed` webhook
- Normalized naming: ✓
- Folder structure: ✓

#### recording-callback.ts (Phone Interviews)
- Uploads 3 files to Dropbox:
  - Phone interview audio (.mp3)
  - Phone interview transcript (.txt)
  - JSON data export
- All Dropbox URLs in `phone_interview_completed` and `phone_interview_transcript_ready` webhooks
- Normalized naming: ✓
- Folder structure: ✓

#### document-upload.ts (Post-Interview Document Upload)
- Uploads 6 files to Dropbox:
  - Resume, Driver's License, SSN Card, Bank Statements, Rent/Utilities, Pay Stubs
- All Dropbox URLs in `documents_uploaded` webhook
- Normalized naming: ✓
- Folder structure: ✓

---

## Files NOT Subject to This Policy

The following file uploads are for system/admin use and NOT related to individual candidates:

### uploads.ts (General System Images)
- Used for: Admin images, marketing assets, system graphics
- Category-based organization (not candidate-specific)
- R2 storage only is acceptable

### generate-pdf.ts (Template-Based PDF Generator)
- Used for: Admin PDF templates
- Not candidate-specific (used for customizable templates)
- R2 storage only is acceptable

---

## Enforcement Checklist

Before creating or modifying any file upload endpoint:

- [ ] Is this file related to a specific candidate/applicant?
  - If YES → MUST follow Dropbox + Zapier policy
  - If NO → R2 storage only is acceptable

- [ ] Does the endpoint upload files to Dropbox?
- [ ] Are Dropbox URLs included in webhook payloads?
- [ ] Are file names normalized using `{Lastname}-{Firstname}_DocumentType.ext`?
- [ ] Are files organized in `/Shared/Caregivers/{Lastname}-{Firstname}/` folders?
- [ ] Are names sanitized (alphanumeric only)?

---

## Dropbox Service Integration

### Required Environment Variable
```typescript
DROPBOX_ACCESS_TOKEN: string;
```

### Service Functions

#### uploadToDropbox(env, fileBuffer, fileName, folderPath)
**Purpose:** Upload binary files (PDF, images, video, audio)

**Parameters:**
- `env` - Worker environment with DROPBOX_ACCESS_TOKEN
- `fileBuffer` - ArrayBuffer of file content
- `fileName` - Normalized file name
- `folderPath` - `/Shared/Caregivers/{Lastname}-{Firstname}`

**Returns:** `{ url: string, path: string }`

#### uploadTextToDropbox(env, textContent, fileName, folderPath)
**Purpose:** Upload text files (JSON, transcripts, plain text)

**Parameters:**
- `env` - Worker environment with DROPBOX_ACCESS_TOKEN
- `textContent` - String content
- `fileName` - Normalized file name
- `folderPath` - `/Shared/Caregivers/{Lastname}-{Firstname}`

**Returns:** `{ url: string, path: string }`

---

## R2 Bucket Usage

**Current Role:** Temporary/intermediate storage

**Notes:**
- R2 may still be used for initial file uploads
- Files MUST also be uploaded to Dropbox
- Dropbox URLs are the authoritative source
- R2 URLs may be included in webhooks but are secondary

**Future Consideration:** R2 could be phased out entirely for candidate files if all access patterns support Dropbox-only storage.

---

## Webhook Integration

### All Candidate/Applicant Webhooks MUST Include:

```json
{
  "dropboxPdfUrl": "https://www.dropbox.com/...",
  "dropboxJsonUrl": "https://www.dropbox.com/...",
  "dropboxDocuments": {
    "resume": "https://www.dropbox.com/...",
    "driversLicense": "https://www.dropbox.com/...",
    "ssnCard": "https://www.dropbox.com/...",
    "bankStatements": "https://www.dropbox.com/...",
    "rentUtilities": "https://www.dropbox.com/...",
    "payStubs": "https://www.dropbox.com/..."
  },
  "dropboxRecordingUrl": "https://www.dropbox.com/...",
  "dropboxTranscriptUrl": "https://www.dropbox.com/..."
}
```

### Webhook Events Using This Policy:
- `application_submitted` - Standard form submissions
- `phone_interview_completed` - Phone interviews (immediate)
- `phone_interview_transcript_ready` - Phone transcripts (delayed)
- `avatar_interview_completed` - Avatar video interviews
- `documents_uploaded` - Post-interview document uploads

---

## Testing Checklist

When testing file uploads:

1. ✅ File appears in correct Dropbox folder
2. ✅ File name matches normalized format
3. ✅ Dropbox URL is accessible
4. ✅ Webhook payload includes Dropbox URL
5. ✅ Zapier receives webhook with all URLs
6. ✅ No files are "lost" in R2-only storage

---

## Why This Policy Exists

### Business Requirements
- **Team Access:** Recruiting team needs direct access to files via Dropbox
- **Permanent Archive:** Dropbox provides long-term storage and version history
- **Integration:** Zapier workflows need file URLs to route to other systems
- **Audit Trail:** Dropbox maintains complete file history

### Technical Benefits
- **Single Source of Truth:** Dropbox URLs are canonical
- **Reliability:** Dropbox has enterprise-grade availability
- **Simplicity:** One storage location, not split between R2 and Dropbox
- **Consistency:** All files follow same pattern

---

## Future Development

When adding new features that involve candidate files:

1. **Plan Dropbox upload FIRST** - Don't add R2-only as an afterthought
2. **Update this document** - Add new file types to the list
3. **Test Zapier integration** - Verify URLs are received
4. **Document in architecture** - Update system-architecture.md

---

## Summary

**REMEMBER:** If a file is related to a candidate/applicant, it MUST go to Dropbox and its URL MUST be in the Zapier webhook. No exceptions.

This is not optional. This is core system architecture.
