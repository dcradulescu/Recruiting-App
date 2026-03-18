
DELETE FROM accounting_settings;

DROP INDEX idx_payroll_exports_dates;
DROP INDEX idx_time_entries_caregiver;
DROP INDEX idx_time_entries_shift;
DROP INDEX idx_caregiver_pay_rates_caregiver;

DROP TABLE payroll_exports;
DROP TABLE time_entries;
DROP TABLE caregiver_pay_rates;
DROP TABLE accounting_settings;

ALTER TABLE caregivers DROP COLUMN hourly_rate;
ALTER TABLE caregivers DROP COLUMN employee_id;

ALTER TABLE shifts DROP COLUMN hourly_rate;
ALTER TABLE shifts DROP COLUMN payroll_exported_at;
ALTER TABLE shifts DROP COLUMN payroll_export_id;
ALTER TABLE shifts DROP COLUMN travel_time_minutes;
ALTER TABLE shifts DROP COLUMN is_couple_care;
ALTER TABLE shifts DROP COLUMN is_weekend;
ALTER TABLE shifts DROP COLUMN is_overtime;
ALTER TABLE shifts DROP COLUMN errand_miles;
ALTER TABLE shifts DROP COLUMN travel_miles;
ALTER TABLE shifts DROP COLUMN bill_rate_override;
ALTER TABLE shifts DROP COLUMN pay_rate_override;
ALTER TABLE shifts DROP COLUMN billed_hours_override;
ALTER TABLE shifts DROP COLUMN paid_hours_override;
ALTER TABLE shifts DROP COLUMN end_time;
ALTER TABLE shifts DROP COLUMN start_time;
