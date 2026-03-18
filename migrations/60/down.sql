
-- Remove migrated scraping sources
DELETE FROM scraping_sources WHERE name IN ('MyCNAJobs ATS', 'MyCNAJobs Daily Marketplace');
