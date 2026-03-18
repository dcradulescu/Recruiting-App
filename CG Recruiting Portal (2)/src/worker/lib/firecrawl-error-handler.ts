import Firecrawl from "@mendable/firecrawl-js";

interface RetryConfig {
  maxRetries: number;
  initialDelayMs: number;
  maxDelayMs: number;
  backoffMultiplier: number;
}

const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxRetries: 5,
  initialDelayMs: 1000,
  maxDelayMs: 60000,
  backoffMultiplier: 2
};

/**
 * Sleep for a specified number of milliseconds
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Calculate delay for exponential backoff
 */
function calculateBackoff(attempt: number, config: RetryConfig): number {
  const delay = config.initialDelayMs * Math.pow(config.backoffMultiplier, attempt - 1);
  return Math.min(delay, config.maxDelayMs);
}

/**
 * Check if an error is retryable
 */
function isRetryableError(error: any): boolean {
  const statusCode = error?.statusCode || error?.status;
  
  // Retry on rate limits and server errors
  if (statusCode === 429 || statusCode === 500 || statusCode === 502 || statusCode === 503) {
    return true;
  }
  
  // Retry on network errors
  if (error?.code === 'ECONNRESET' || error?.code === 'ETIMEDOUT') {
    return true;
  }
  
  return false;
}

/**
 * Get user-friendly error message based on error type
 */
function getErrorMessage(error: any): string {
  const statusCode = error?.statusCode || error?.status;
  
  switch (statusCode) {
    case 401:
      return 'Invalid Firecrawl API key. Please check your API key configuration.';
    case 402:
      return 'Insufficient Firecrawl credits. Please add credits to your account.';
    case 429:
      return 'Firecrawl rate limit exceeded. The scraper will automatically retry with backoff.';
    case 500:
    case 502:
    case 503:
      return 'Firecrawl server error. The scraper will automatically retry.';
    default:
      return error?.message || 'Unknown Firecrawl error';
  }
}

/**
 * Execute a Firecrawl operation with automatic retry and exponential backoff
 */
export async function withRetry<T>(
  operation: () => Promise<T>,
  operationName: string,
  config: Partial<RetryConfig> = {}
): Promise<T> {
  const retryConfig = { ...DEFAULT_RETRY_CONFIG, ...config };
  let lastError: any;
  
  for (let attempt = 1; attempt <= retryConfig.maxRetries; attempt++) {
    try {
      console.log(`[Firecrawl] ${operationName} - Attempt ${attempt}/${retryConfig.maxRetries}`);
      const result = await operation();
      
      if (attempt > 1) {
        console.log(`[Firecrawl] ${operationName} - Succeeded after ${attempt} attempts`);
      }
      
      return result;
      
    } catch (error: any) {
      lastError = error;
      const statusCode = error?.statusCode || error?.status;
      const errorMessage = getErrorMessage(error);
      
      console.error(`[Firecrawl] ${operationName} - Attempt ${attempt} failed:`, errorMessage);
      console.error(`[Firecrawl] Status code: ${statusCode}, Error:`, error.message);
      
      // Don't retry on non-retryable errors
      if (!isRetryableError(error)) {
        console.error(`[Firecrawl] ${operationName} - Non-retryable error, aborting`);
        throw new Error(errorMessage);
      }
      
      // If this was the last attempt, throw the error
      if (attempt === retryConfig.maxRetries) {
        console.error(`[Firecrawl] ${operationName} - Max retries exceeded`);
        throw new Error(`${errorMessage} (Failed after ${retryConfig.maxRetries} attempts)`);
      }
      
      // Calculate backoff delay
      const delayMs = calculateBackoff(attempt, retryConfig);
      console.log(`[Firecrawl] ${operationName} - Retrying in ${delayMs}ms...`);
      
      // Add jitter (randomize delay ±20%) to prevent thundering herd
      const jitter = delayMs * 0.2 * (Math.random() - 0.5);
      const delayWithJitter = Math.floor(delayMs + jitter);
      
      await sleep(delayWithJitter);
    }
  }
  
  // This should never happen, but TypeScript needs it
  throw lastError;
}

/**
 * Wrapper for Firecrawl scrape with error handling
 */
export async function safeScrape(
  firecrawl: Firecrawl,
  url: string,
  options: any,
  retryConfig?: Partial<RetryConfig>
): Promise<any> {
  return withRetry(
    () => firecrawl.scrape(url, options),
    `Scraping ${url}`,
    retryConfig
  );
}

/**
 * Wrapper for Firecrawl crawl with error handling
 */
export async function safeCrawl(
  firecrawl: Firecrawl,
  url: string,
  options: any,
  retryConfig?: Partial<RetryConfig>
): Promise<any> {
  return withRetry(
    () => firecrawl.crawl(url, options),
    `Crawling ${url}`,
    retryConfig
  );
}

/**
 * Wrapper for Firecrawl map with error handling
 */
export async function safeMap(
  firecrawl: Firecrawl,
  url: string,
  options: any,
  retryConfig?: Partial<RetryConfig>
): Promise<any> {
  return withRetry(
    () => firecrawl.map(url, options),
    `Mapping ${url}`,
    retryConfig
  );
}

/**
 * Batch scrape with rate limiting and error handling
 * Processes URLs sequentially with delays to avoid rate limits
 */
export async function batchScrapeWithRateLimit(
  firecrawl: Firecrawl,
  urls: string[],
  options: any,
  delayBetweenRequests: number = 2000,
  retryConfig?: Partial<RetryConfig>
): Promise<Array<{ url: string; result?: any; error?: string }>> {
  const results: Array<{ url: string; result?: any; error?: string }> = [];
  
  for (let i = 0; i < urls.length; i++) {
    const url = urls[i];
    console.log(`[Firecrawl] Batch scraping ${i + 1}/${urls.length}: ${url}`);
    
    try {
      const result = await safeScrape(firecrawl, url, options, retryConfig);
      results.push({ url, result });
    } catch (error: any) {
      console.error(`[Firecrawl] Failed to scrape ${url}:`, error.message);
      results.push({ url, error: error.message });
    }
    
    // Add delay between requests to avoid rate limits (except after last request)
    if (i < urls.length - 1) {
      await sleep(delayBetweenRequests);
    }
  }
  
  return results;
}
