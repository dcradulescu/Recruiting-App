import Firecrawl from "@mendable/firecrawl-js";
import { applyFieldMappings, transformDataTypes, extractAdditionalData, getDefaultHealthcareMappings, validateCriticalFields } from "./field-mapper";
import { calculateQualityScore, getQualityRating } from "./quality-scorer";
import { findDuplicates } from "./duplicate-detector";
import { safeScrape, batchScrapeWithRateLimit } from "./firecrawl-error-handler";

interface JobBoardConfig {
  id: number;
  name: string;
  loginUrl: string;
  searchUrl: string;
  profileUrlPattern: string;
  email: string;
  password: string;
  maxPagesPerScrape: number;
  fieldMappings?: string | null;
  scraperTemplate?: string | null;
}

interface ScraperResult {
  success: boolean;
  pagesScraped: number;
  totalProfiles: number;
  created: number;
  existing: number;
  failed: number;
  candidateIds: number[];
  error?: string;
}

/**
 * Build URL with page parameter
 */
function buildPageUrl(baseUrl: string, pageNumber: number): string {
  const url = new URL(baseUrl);
  url.searchParams.set('page', pageNumber.toString());
  
  if (!url.searchParams.has('listings_per_page')) {
    url.searchParams.set('listings_per_page', '100');
  }
  
  return url.toString();
}

/**
 * Scrape a single search results page
 */
async function scrapeSearchPage(
  firecrawl: Firecrawl,
  pageUrl: string,
  config: JobBoardConfig
): Promise<string[]> {
  const scrapeOptions: any = {
    formats: [
      "markdown",
      "links",
      {
        type: "json",
        prompt: `Extract all candidate profile URLs from this search results page.`,
        schema: {
          type: "object",
          properties: {
            profileUrls: {
              type: "array",
              items: { type: "string" }
            }
          }
        }
      }
    ],
    onlyMainContent: true,
    waitFor: 3000
  };

  if (config.email && config.password) {
    scrapeOptions.actions = [
      { type: "wait", milliseconds: 2000 }
    ];
  }

  const searchResult = await safeScrape(firecrawl, pageUrl, scrapeOptions);
  const searchData = searchResult.json as any;
  
  let profileUrls: string[] = [];
  
  if (searchData?.profileUrls && Array.isArray(searchData.profileUrls)) {
    profileUrls = searchData.profileUrls;
  }
  
  if (profileUrls.length === 0 && searchResult.links && Array.isArray(searchResult.links)) {
    profileUrls = searchResult.links.filter((link: string) => 
      link.includes('/resume/') || 
      link.includes('/profile/') || 
      link.includes('/candidate/') ||
      link.includes('/display-resume/')
    );
  }

  return [...new Set(profileUrls)];
}

/**
 * Get extraction prompt from template or use default
 */
function getExtractionPrompt(config: JobBoardConfig): string {
  if (config.scraperTemplate) {
    try {
      const template = JSON.parse(config.scraperTemplate);
      if (template.extraction_prompts?.profile) {
        return template.extraction_prompts.profile;
      }
    } catch (e) {
      console.error("Error parsing scraper template:", e);
    }
  }
  
  return `Extract CNA/caregiver profile including: full name, contact info (email, phone), location (city, state, zip), certifications (CNA license #, state, CPR, BLS, First Aid, TB test), years of experience, pay expectations, shift availability, and any special skills or qualifications.`;
}



/**
 * Main scraper function that uses job board config from database
 */
export async function runJobBoardScraper(
  config: JobBoardConfig,
  db: D1Database,
  firecrawlApiKey: string
): Promise<ScraperResult> {
  const firecrawl = new Firecrawl({ apiKey: firecrawlApiKey });

  console.log(`Starting scraper for ${config.name}`);
  console.log(`Search URL: ${config.searchUrl}`);
  console.log(`Max pages: ${config.maxPagesPerScrape}`);

  // Step 1: Scrape search results pages
  let allProfileUrls: string[] = [];
  let currentPage = 1;
  let pagesScraped = 0;

  while (currentPage <= config.maxPagesPerScrape) {
    const pageUrl = buildPageUrl(config.searchUrl, currentPage);
    console.log(`Scraping page ${currentPage}: ${pageUrl}`);

    try {
      const profileUrls = await scrapeSearchPage(firecrawl, pageUrl, config);
      
      console.log(`Found ${profileUrls.length} profiles on page ${currentPage}`);
      
      if (profileUrls.length === 0) {
        console.log(`No more results at page ${currentPage}. Stopping.`);
        break;
      }

      allProfileUrls.push(...profileUrls);
      pagesScraped++;
      currentPage++;

    } catch (error: any) {
      console.error(`Error scraping page ${currentPage}:`, error);
      currentPage++;
    }
  }

  allProfileUrls = [...new Set(allProfileUrls)];
  console.log(`Total unique profiles: ${allProfileUrls.length}`);

  if (allProfileUrls.length === 0) {
    return {
      success: false,
      pagesScraped,
      totalProfiles: 0,
      created: 0,
      existing: 0,
      failed: 0,
      candidateIds: [],
      error: "No candidate profiles found"
    };
  }

  // Get field mappings
  const fieldMappings = config.fieldMappings 
    ? JSON.parse(config.fieldMappings) 
    : getDefaultHealthcareMappings();

  // Step 2: Scrape individual profiles with rate limiting
  let created = 0;
  let existing = 0;
  let failed = 0;
  const candidateIds: number[] = [];

  console.log(`Starting batch scrape of ${allProfileUrls.length} profiles with rate limiting...`);

  // Determine scrape options for batch operation
  const scrapeOptions: any = {
    formats: [
      "markdown",
      {
        type: "json",
        prompt: getExtractionPrompt(config),
        schema: {
          type: "object",
          properties: {
            firstName: { type: "string" },
            lastName: { type: "string" },
            fullName: { type: "string" },
            email: { type: "string" },
            phone: { type: "string" },
            phoneMobile: { type: "string" },
            city: { type: "string" },
            state: { type: "string" },
            zipCode: { type: "string" },
            certifications: {
              type: "array",
              items: { type: "string" }
            },
            yearsExperience: { type: "number" },
            isCNA: { type: "boolean" },
            cnaLicense: { type: "string" },
            cnaState: { type: "string" },
            cprCertified: { type: "boolean" },
            blsCertified: { type: "boolean" },
            firstAidCertified: { type: "boolean" },
            desiredHourlyRate: { type: "number" },
            availableShifts: { type: "string" },
            availability: { type: "string" },
            skills: {
              type: "array",
              items: { type: "string" }
            }
          }
        }
      }
    ],
    onlyMainContent: true,
    waitFor: 3000
  };

  if (config.email && config.password) {
    scrapeOptions.actions = [
      { type: "wait", milliseconds: 2000 }
    ];
  }

  // Batch scrape with automatic rate limiting and error handling
  const batchResults = await batchScrapeWithRateLimit(
    firecrawl,
    allProfileUrls,
    scrapeOptions,
    2000, // 2 second delay between requests
    { maxRetries: 3 } // Retry failed requests up to 3 times
  );

  // Process batch results
  for (let i = 0; i < batchResults.length; i++) {
    const { url: profileUrl, result, error } = batchResults[i];
    console.log(`Processing profile ${i + 1}/${batchResults.length}`);

    if (error) {
      console.error(`Failed to scrape profile ${profileUrl}: ${error}`);
      failed++;
      continue;
    }

    try {
      const rawData = result?.json;

      if (!rawData) {
        console.log(`Skipping - no data returned`);
        failed++;
        continue;
      }

      // Apply field mappings
      const mappedData = applyFieldMappings(rawData, fieldMappings);
      const transformedData = transformDataTypes(mappedData);

      // Validate critical fields
      if (!validateCriticalFields(transformedData)) {
        console.log(`Skipping - no contact info`);
        failed++;
        continue;
      }

      // Generate candidate_id
      const timestamp = Date.now();
      const namePart = transformedData.first_name 
        ? transformedData.first_name.toUpperCase() 
        : 'UNKNOWN';
      const candidate_id = `${config.name.toUpperCase().replace(/\s+/g, '')}-${namePart}-${timestamp}`;

      // Prepare candidate object
      const candidateRecord = {
        candidate_id,
        source_platform: config.name,
        profile_url: profileUrl,
        ...transformedData,
        full_name: transformedData.full_name || 
          [transformedData.first_name, transformedData.last_name].filter(Boolean).join(' '),
      };

      // Check for duplicates using advanced detection
      const duplicates = await findDuplicates(candidateRecord as any, db);
      
      if (duplicates.length > 0) {
        const primaryDuplicate = duplicates[0];
        existing++;
        candidateIds.push(primaryDuplicate.candidateId);
        
        // Mark as duplicate
        console.log(`Found duplicate - marking as duplicate of candidate ${primaryDuplicate.candidateId}`);
        continue;
      }

      // Calculate quality score
      const qualityScore = calculateQualityScore(candidateRecord);
      const qualityRating = getQualityRating(qualityScore.overall);

      // Extract additional data not in mappings
      const additionalData = extractAdditionalData(rawData, fieldMappings);

      // Build insert query
      const fields = Object.keys(candidateRecord).filter(
        k => candidateRecord[k as keyof typeof candidateRecord] !== null && 
             candidateRecord[k as keyof typeof candidateRecord] !== undefined
      );
      
      fields.push('quality_score', 'completeness_score', 'source_quality_rating', 'additional_data', 'last_quality_check_at');
      
      const placeholders = fields.map(() => '?').join(', ');
      const values = fields.slice(0, -5).map(k => candidateRecord[k as keyof typeof candidateRecord]);
      values.push(
        qualityScore.overall,
        qualityScore.completeness,
        qualityRating,
        JSON.stringify(additionalData),
        new Date().toISOString()
      );

      const insertQuery = `
        INSERT INTO candidates (${fields.join(', ')}, created_at, updated_at)
        VALUES (${placeholders}, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      `;

      const insertResult = await db.prepare(insertQuery).bind(...values).run();

      created++;
      candidateIds.push(insertResult.meta.last_row_id as number);

      console.log(`Created candidate ${insertResult.meta.last_row_id} (quality: ${qualityScore.overall})`);

    } catch (error: any) {
      console.error(`Error scraping profile:`, error);
      failed++;
    }
  }

  return {
    success: true,
    pagesScraped,
    totalProfiles: allProfileUrls.length,
    created,
    existing,
    failed,
    candidateIds
  };
}
