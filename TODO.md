# Pending Tasks - Database Recovery

## Current Status
The database is corrupted due to the `employment_applications` table having 107 columns, which exceeds D1's 100-column limit. This prevents any migrations from running and blocks all database operations.

**Support has been contacted to manually reset the database.**

## Tasks to Complete After Database Recovery

### 1. Refactor Employment Applications Table
- [ ] Review the `employment_applications` table schema
- [ ] Identify which columns can be combined, removed, or moved to separate tables
- [ ] Create a migration to restructure the table to under 100 columns
- [ ] Consider normalizing data into related tables if needed

### 2. Complete MyCNAJobs Scraper Implementation
Once the database is functional, complete the scraper with the following features:

#### Authentication Setup
- [x] Create MYCNAJOBS_EMAIL secret
- [x] Create MYCNAJOBS_PASSWORD secret  
- [x] Implement automatic login flow using Firecrawl actions
- [x] Add test endpoint to verify scraping without database

#### Backend Implementation
- [ ] Create `scraped_candidates` table migration
- [ ] Create `candidate_communications` table migration
- [ ] Implement search results page scraping
- [ ] Implement individual profile page scraping
- [ ] Add duplicate detection (using email or profile URL as unique identifier)
- [ ] Add import functionality to transfer scraped candidates to main candidates table

#### Features to Implement
- Search results scraping workflow:
  1. Scrape search results page to get list of candidate URLs
  2. For each URL, scrape the detailed profile page
  3. Extract all relevant information:
     - Name, location, email, phone
     - Years of experience
     - Last employer
     - Specializations (Handicapped Patients, Childcare, Hospital, etc.)
     - Availability (hours, time, days)
     - Languages
     - Work preferences
     - Certifications
     - Profile statements
  4. Check for duplicates before importing
  5. Store in scraped_candidates table

#### Frontend Implementation
- [ ] Test the MyCNAJobs admin interface
- [ ] Verify scraping functionality works end-to-end
- [ ] Add error handling and status feedback
- [ ] Test import process and duplicate detection

### 3. Testing
- [ ] Verify all migrations run successfully
- [ ] Test the full scraping workflow
- [ ] Ensure duplicate detection works correctly
- [ ] Verify imported candidates appear in the main candidates list

## Notes
- The scraper UI is already built at `/admin/mycnajobs`
- Backend scraping logic is partially implemented in `src/worker/routes/scrape-mycnajobs.ts`
- Frontend component is at `src/react-app/pages/MyCNAJobsScraper.tsx`
- Authentication is configured: the scraper will automatically log in to MyCNAJobs.com using credentials stored in secrets
- Test endpoint available at POST `/api/test-mycnajobs-scraper/test` - tests scraping without saving to database
- Login flow uses Firecrawl actions to:
  1. Navigate to login page
  2. Fill email and password fields
  3. Click submit button
  4. Wait for login to complete
  5. Navigate to target URL
  6. Scrape content
