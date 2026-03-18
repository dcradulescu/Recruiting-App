# Autonomous Candidate Intake System

## Overview
The candidate intake process is fully autonomous from scraping through to the interview stage. No manual intervention is required.

## Automated Workflow

### 1. Scheduled Scraping (Every 4 hours)
**File:** `src/worker/scheduled/mycnajobs-scraper.ts`

- Runs automatically via Cloudflare Workers cron schedule
- Scrapes MyCNAJobs search results
- Extracts candidate profiles from search pages
- Stores raw candidate data in `scraped_candidates` table
- Status: `new` or `pending`

### 2. Automatic Import & Quality Scoring
**File:** `src/worker/lib/auto-import-candidates.ts`

Immediately after scraping, the system automatically:

- **Quality Assessment**: Calculates quality score for each scraped candidate
  - Completeness: Contact info, certifications, experience
  - Recency: How recent the profile was updated
  - Engagement: Profile activity indicators
  - Overall score: 0-100

- **Quality Filtering**: 
  - Candidates with quality score < 30 are automatically rejected
  - Status marked as `rejected_low_quality`
  - Higher quality candidates proceed to import

- **Duplicate Detection**:
  - Checks for existing candidates by:
    - Exact email match (95% confidence)
    - Exact phone match (90% confidence)
    - Exact name with same email domain (85% confidence)
  - If duplicate found:
    - Compares quality scores
    - If new data is higher quality, updates existing record
    - Marks scraped candidate as `duplicate`
    - Skips creating new record

- **Auto-Import**:
  - Non-duplicate, high-quality candidates automatically imported
  - Created in `candidates` table with status `New`
  - Quality scores stored with candidate record
  - Scraped candidate marked as `imported`

### 3. Email Import (On-Demand)
**File:** `src/worker/routes/parse-email-candidates.ts`

When emails are submitted:

- **AI Parsing**: OpenAI extracts candidate information from email text
- **Field Mapping**: Applies healthcare field mappings automatically
- **Quality Scoring**: Same quality assessment as scraper
- **Duplicate Detection**: Checks for existing candidates
- **Auto-Import**: Valid candidates automatically added to database

### 4. Candidate Status Progression
**Automatic Status Updates:**

1. `New` - Just imported, awaiting initial review
2. `Contacted` - (Future: Auto-email sent via drip campaign)
3. `Interviewing` - (Future: Calendar link sent, interview scheduled)
4. `Hired` / `Rejected` - Final outcomes

## Manual Intervention Points

### Only Required For:
- **Interview Scheduling**: Review candidates marked `Interviewing`
- **Final Hiring Decision**: Approve/reject after interview
- **Special Cases**: Low-quality candidates flagged for review

### Optional Management:
- View duplicate detection results at `/admin/candidates/duplicates`
- Review auto-import statistics at `/api/auto-import-stats`
- Manually trigger import at `/api/trigger-auto-import`
- Adjust quality thresholds in scraper settings

## Configuration

### Quality Score Thresholds
**Location:** `src/worker/lib/auto-import-candidates.ts`

```typescript
const minQualityScore = 30; // Adjust as needed
```

### Scraping Schedule
**Location:** `src/worker/index.ts`

```typescript
// Current: Every 4 hours
// Cron: "0 */4 * * *"
```

## Database Tables

### scraped_candidates
- Temporary staging table for scraped data
- Status tracking: `new`, `pending`, `imported`, `duplicate`, `rejected_low_quality`, `error`

### candidates
- Main candidate repository
- All approved, deduplicated candidates
- Includes quality scores and ratings

### candidate_duplicates
- Duplicate detection records
- Links potential duplicates with confidence scores
- Tracks merge status

## Monitoring

### Activity Logs
All automated processes log to `activity_log` table:
- Scraping runs and results
- Auto-import statistics
- Duplicate detection events
- Quality score distributions

### API Endpoints for Monitoring
- `GET /api/auto-import-stats` - Import statistics and status counts
- `POST /api/trigger-auto-import` - Manual import trigger (testing)
- `GET /api/candidates` - View all candidates with quality filters
- `GET /api/candidate-duplicates` - View duplicate candidates

## Error Handling

### Automatic Recovery:
- Failed scrapes: Logged, next run continues
- Import errors: Candidate marked `error` with message
- Duplicate conflicts: Automatically resolved by quality score
- Low-quality candidates: Rejected, can be reviewed later

### Manual Review Available:
- Check scraped_candidates table for `error` status
- Review `rejected_low_quality` candidates if needed
- Adjust quality thresholds based on results

## Performance

### Expected Throughput:
- **Scraping**: 10-100 candidates per run (4 hours)
- **Import**: ~5-10 seconds per candidate
- **Quality Scoring**: Real-time calculation
- **Duplicate Detection**: < 1 second per candidate

### Optimization:
- Batch processing for large imports
- Indexed database queries for duplicate checks
- Quality scores cached on candidate records
- Minimal API calls (only OpenAI for email parsing)

## Future Enhancements

### Planned Automations:
1. Auto-send initial contact emails
2. Auto-schedule interview links
3. Auto-classify candidates by specialization
4. Predictive hiring success scoring
5. Automated reference checking
6. Background check triggers
7. Offer letter generation

### Already Autonomous:
✓ Candidate scraping
✓ Quality assessment
✓ Duplicate detection
✓ Data importing
✓ Field mapping
✓ Status tracking
