export interface Env {
  DB: D1Database;
  R2_BUCKET: R2Bucket;
  MOCHA_USERS_SERVICE_API_URL: string;
  MOCHA_USERS_SERVICE_API_KEY: string;
  CRON_API_KEY?: string;
  [key: string]: any; // Allow additional secrets
}
