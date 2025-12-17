import type { CronPreset } from '@/lib/types/builder.types';

/**
 * Common cron expression presets
 */
export const CRON_PRESETS: CronPreset[] = [
  // Common patterns
  {
    id: 'every-minute',
    name: 'Every Minute',
    description: 'Runs every minute',
    expression: '* * * * *',
    category: 'common',
    tags: ['frequent', 'testing'],
  },
  {
    id: 'every-5-minutes',
    name: 'Every 5 Minutes',
    description: 'Runs every 5 minutes',
    expression: '*/5 * * * *',
    category: 'common',
    tags: ['frequent'],
  },
  {
    id: 'every-15-minutes',
    name: 'Every 15 Minutes',
    description: 'Runs every 15 minutes',
    expression: '*/15 * * * *',
    category: 'common',
    tags: ['frequent'],
  },
  {
    id: 'every-30-minutes',
    name: 'Every 30 Minutes',
    description: 'Runs every 30 minutes',
    expression: '*/30 * * * *',
    category: 'common',
    tags: ['frequent'],
  },
  {
    id: 'every-hour',
    name: 'Every Hour',
    description: 'Runs at the start of every hour',
    expression: '0 * * * *',
    category: 'common',
    tags: ['hourly'],
  },
  {
    id: 'every-2-hours',
    name: 'Every 2 Hours',
    description: 'Runs every 2 hours',
    expression: '0 */2 * * *',
    category: 'common',
    tags: ['hourly'],
  },
  {
    id: 'daily-midnight',
    name: 'Daily at Midnight',
    description: 'Runs every day at 12:00 AM',
    expression: '0 0 * * *',
    category: 'common',
    tags: ['daily', 'midnight'],
  },
  {
    id: 'daily-noon',
    name: 'Daily at Noon',
    description: 'Runs every day at 12:00 PM',
    expression: '0 12 * * *',
    category: 'common',
    tags: ['daily'],
  },
  {
    id: 'daily-morning',
    name: 'Daily at 6 AM',
    description: 'Runs every day at 6:00 AM',
    expression: '0 6 * * *',
    category: 'common',
    tags: ['daily', 'morning'],
  },
  {
    id: 'daily-evening',
    name: 'Daily at 6 PM',
    description: 'Runs every day at 6:00 PM',
    expression: '0 18 * * *',
    category: 'common',
    tags: ['daily', 'evening'],
  },

  // Business hours
  {
    id: 'weekday-morning',
    name: 'Weekdays at 9 AM',
    description: 'Runs Monday through Friday at 9:00 AM',
    expression: '0 9 * * 1-5',
    category: 'business',
    tags: ['weekday', 'morning'],
  },
  {
    id: 'weekday-evening',
    name: 'Weekdays at 5 PM',
    description: 'Runs Monday through Friday at 5:00 PM',
    expression: '0 17 * * 1-5',
    category: 'business',
    tags: ['weekday', 'evening'],
  },
  {
    id: 'business-hours-start',
    name: 'Business Hours Start',
    description: 'Runs every hour from 9 AM to 5 PM on weekdays',
    expression: '0 9-17 * * 1-5',
    category: 'business',
    tags: ['weekday', 'business-hours'],
  },

  // Weekly patterns
  {
    id: 'weekly-monday',
    name: 'Every Monday',
    description: 'Runs every Monday at 9:00 AM',
    expression: '0 9 * * 1',
    category: 'common',
    tags: ['weekly', 'monday'],
  },
  {
    id: 'weekly-friday',
    name: 'Every Friday',
    description: 'Runs every Friday at 5:00 PM',
    expression: '0 17 * * 5',
    category: 'common',
    tags: ['weekly', 'friday'],
  },
  {
    id: 'weekly-sunday',
    name: 'Every Sunday',
    description: 'Runs every Sunday at midnight',
    expression: '0 0 * * 0',
    category: 'common',
    tags: ['weekly', 'sunday'],
  },

  // Monthly patterns
  {
    id: 'monthly-first',
    name: 'First Day of Month',
    description: 'Runs on the 1st of every month at midnight',
    expression: '0 0 1 * *',
    category: 'common',
    tags: ['monthly'],
  },
  {
    id: 'monthly-last',
    name: 'Last Day of Month',
    description: 'Runs on the last day of every month',
    expression: '0 0 L * *',
    category: 'common',
    tags: ['monthly'],
  },
  {
    id: 'monthly-mid',
    name: 'Mid-Month (15th)',
    description: 'Runs on the 15th of every month at noon',
    expression: '0 12 15 * *',
    category: 'common',
    tags: ['monthly'],
  },

  // Development & Maintenance
  {
    id: 'backup-daily',
    name: 'Daily Backup',
    description: 'Runs every day at 2:00 AM for backups',
    expression: '0 2 * * *',
    category: 'maintenance',
    tags: ['backup', 'daily'],
  },
  {
    id: 'backup-weekly',
    name: 'Weekly Backup',
    description: 'Runs every Sunday at 3:00 AM for weekly backups',
    expression: '0 3 * * 0',
    category: 'maintenance',
    tags: ['backup', 'weekly'],
  },
  {
    id: 'cleanup-daily',
    name: 'Daily Cleanup',
    description: 'Runs every day at 1:00 AM for cleanup tasks',
    expression: '0 1 * * *',
    category: 'maintenance',
    tags: ['cleanup', 'daily'],
  },
  {
    id: 'report-weekly',
    name: 'Weekly Report',
    description: 'Generates weekly report every Monday at 8:00 AM',
    expression: '0 8 * * 1',
    category: 'business',
    tags: ['report', 'weekly'],
  },
  {
    id: 'report-monthly',
    name: 'Monthly Report',
    description: 'Generates monthly report on the 1st at 9:00 AM',
    expression: '0 9 1 * *',
    category: 'business',
    tags: ['report', 'monthly'],
  },

  // Data sync
  {
    id: 'sync-frequent',
    name: 'Frequent Sync (10 min)',
    description: 'Syncs data every 10 minutes',
    expression: '*/10 * * * *',
    category: 'development',
    tags: ['sync', 'frequent'],
  },
  {
    id: 'sync-hourly',
    name: 'Hourly Sync',
    description: 'Syncs data every hour at 5 minutes past',
    expression: '5 * * * *',
    category: 'development',
    tags: ['sync', 'hourly'],
  },

  // Quarterly & Annual
  {
    id: 'quarterly',
    name: 'Quarterly',
    description: 'Runs on the 1st of Jan, Apr, Jul, Oct at 9:00 AM',
    expression: '0 9 1 1,4,7,10 *',
    category: 'business',
    tags: ['quarterly'],
  },
  {
    id: 'annually',
    name: 'Annually',
    description: 'Runs once a year on January 1st at midnight',
    expression: '0 0 1 1 *',
    category: 'common',
    tags: ['yearly', 'annual'],
  },

  // Special patterns
  {
    id: 'twice-daily',
    name: 'Twice Daily',
    description: 'Runs at 9:00 AM and 9:00 PM every day',
    expression: '0 9,21 * * *',
    category: 'common',
    tags: ['daily'],
  },
  {
    id: 'weekend',
    name: 'Weekends Only',
    description: 'Runs on Saturday and Sunday at 10:00 AM',
    expression: '0 10 * * 6,0',
    category: 'common',
    tags: ['weekend'],
  },
];

/**
 * Get presets by category
 */
export function getPresetsByCategory(category: string): CronPreset[] {
  return CRON_PRESETS.filter(preset => preset.category === category);
}

/**
 * Get preset by ID
 */
export function getPresetById(id: string): CronPreset | undefined {
  return CRON_PRESETS.find(preset => preset.id === id);
}

/**
 * Search presets by name or tags
 */
export function searchPresets(query: string): CronPreset[] {
  const lowerQuery = query.toLowerCase();
  return CRON_PRESETS.filter(
    preset =>
      preset.name.toLowerCase().includes(lowerQuery) ||
      preset.description.toLowerCase().includes(lowerQuery) ||
      preset.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
  );
}
