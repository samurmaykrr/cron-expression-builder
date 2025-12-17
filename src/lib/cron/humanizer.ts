import type { CronExpression, CronField } from '@/lib/types/cron.types';
import { FULL_MONTH_NAMES, FULL_WEEKDAY_NAMES } from './constants';

/**
 * Convert a cron expression to human-readable text
 */
export function humanizeCronExpression(expression: CronExpression): string {
  const parts: string[] = [];

  // Get time part (hour:minute)
  const timePart = getTimePart(expression.minute, expression.hour);
  if (timePart) {
    parts.push(timePart);
  }

  // Get day part
  const dayPart = getDayPart(expression.dayOfMonth, expression.dayOfWeek);
  if (dayPart) {
    parts.push(dayPart);
  }

  // Get month part
  const monthPart = getMonthPart(expression.month);
  if (monthPart) {
    parts.push(monthPart);
  }

  if (parts.length === 0) {
    return 'Every minute';
  }

  return parts.join(', ');
}

/**
 * Get the time description (e.g., "At 3:00 PM", "Every 5 minutes")
 */
function getTimePart(minute: CronField, hour: CronField): string {
  // Every minute of every hour
  if (minute.mode === 'every' && hour.mode === 'every') {
    return 'Every minute';
  }

  // Specific time (e.g., "At 3:15 PM")
  if (minute.mode === 'specific' && hour.mode === 'specific') {
    const m = typeof minute.value === 'number' ? minute.value : 0;
    const h = typeof hour.value === 'number' ? hour.value : 0;
    return `At ${formatTime(h, m)}`;
  }

  // Every X minutes
  if (minute.mode === 'interval' && minute.step && hour.mode === 'every') {
    return `Every ${minute.step} minute${minute.step !== 1 ? 's' : ''}`;
  }

  // Specific minutes past every hour
  if (minute.mode === 'specific' && hour.mode === 'every') {
    const m = typeof minute.value === 'number' ? minute.value : 0;
    return `At ${m} minute${m !== 1 ? 's' : ''} past every hour`;
  }

  // Every hour at specific minute
  if (minute.mode === 'every' && hour.mode === 'specific') {
    const h = typeof hour.value === 'number' ? hour.value : 0;
    return `Every minute between ${formatHour(h)}:00 and ${formatHour(h)}:59`;
  }

  // Every X hours
  if (hour.mode === 'interval' && hour.step && minute.mode === 'specific') {
    const m = typeof minute.value === 'number' ? minute.value : 0;
    return `Every ${hour.step} hour${hour.step !== 1 ? 's' : ''} at ${m} minute${m !== 1 ? 's' : ''} past the hour`;
  }

  // Hour range
  if (hour.mode === 'range' && hour.range && minute.mode === 'specific') {
    const m = typeof minute.value === 'number' ? minute.value : 0;
    return `At ${m} minute${m !== 1 ? 's' : ''} past every hour between ${formatHour(hour.range.start)} and ${formatHour(hour.range.end)}`;
  }

  // List of hours
  if (hour.mode === 'list' && Array.isArray(hour.value) && minute.mode === 'specific') {
    const m = typeof minute.value === 'number' ? minute.value : 0;
    const hours = hour.value.map(formatHour).join(', ');
    return `At ${m} minute${m !== 1 ? 's' : ''} past the hour at ${hours}`;
  }

  return 'At a specific time';
}

/**
 * Get the day description (e.g., "on Monday", "on the 15th")
 */
function getDayPart(dayOfMonth: CronField, dayOfWeek: CronField): string {
  const domParts: string[] = [];
  const dowParts: string[] = [];

  // Day of month
  if (dayOfMonth.mode === 'specific') {
    const day = typeof dayOfMonth.value === 'number' ? dayOfMonth.value : 0;
    domParts.push(`on the ${formatOrdinal(day)}`);
  } else if (dayOfMonth.mode === 'list' && Array.isArray(dayOfMonth.value)) {
    const days = dayOfMonth.value.map(formatOrdinal).join(', ');
    domParts.push(`on the ${days}`);
  } else if (dayOfMonth.mode === 'range' && dayOfMonth.range) {
    domParts.push(`from the ${formatOrdinal(dayOfMonth.range.start)} through the ${formatOrdinal(dayOfMonth.range.end)}`);
  } else if (dayOfMonth.mode === 'interval' && dayOfMonth.step) {
    domParts.push(`every ${dayOfMonth.step} day${dayOfMonth.step !== 1 ? 's' : ''}`);
  }

  // Day of week
  if (dayOfWeek.mode === 'specific') {
    const day = typeof dayOfWeek.value === 'number' ? dayOfWeek.value : 0;
    const weekdayName = FULL_WEEKDAY_NAMES[day === 7 ? 0 : day];
    dowParts.push(`on ${weekdayName}`);
  } else if (dayOfWeek.mode === 'list' && Array.isArray(dayOfWeek.value)) {
    const days = dayOfWeek.value.map(d => FULL_WEEKDAY_NAMES[d === 7 ? 0 : d]).join(', ');
    dowParts.push(`on ${days}`);
  } else if (dayOfWeek.mode === 'range' && dayOfWeek.range) {
    const start = FULL_WEEKDAY_NAMES[dayOfWeek.range.start];
    const end = FULL_WEEKDAY_NAMES[dayOfWeek.range.end === 7 ? 0 : dayOfWeek.range.end];
    dowParts.push(`${start} through ${end}`);
  }

  // Combine day of month and day of week
  if (domParts.length > 0 && dowParts.length > 0) {
    return `${domParts.join(' and ')} and ${dowParts.join(' and ')}`;
  } else if (domParts.length > 0) {
    return domParts.join(' and ');
  } else if (dowParts.length > 0) {
    return dowParts.join(' and ');
  }

  return '';
}

/**
 * Get the month description (e.g., "in January", "in January and February")
 */
function getMonthPart(month: CronField): string {
  if (month.mode === 'every') {
    return '';
  }

  if (month.mode === 'specific') {
    const m = typeof month.value === 'number' ? month.value : 1;
    const monthName = FULL_MONTH_NAMES[m - 1];
    return `in ${monthName}`;
  }

  if (month.mode === 'list' && Array.isArray(month.value)) {
    const months = month.value.map(m => FULL_MONTH_NAMES[m - 1]).join(', ');
    return `in ${months}`;
  }

  if (month.mode === 'range' && month.range) {
    const start = FULL_MONTH_NAMES[month.range.start - 1];
    const end = FULL_MONTH_NAMES[month.range.end - 1];
    return `from ${start} through ${end}`;
  }

  return '';
}

/**
 * Format time as 12-hour with AM/PM
 */
function formatTime(hour: number, minute: number): string {
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  const minuteStr = minute.toString().padStart(2, '0');
  return `${hour12}:${minuteStr} ${period}`;
}

/**
 * Format hour as 12-hour with AM/PM
 */
function formatHour(hour: number): string {
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${hour12} ${period}`;
}

/**
 * Format number as ordinal (1st, 2nd, 3rd, etc.)
 */
function formatOrdinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  const suffix = s[(v - 20) % 10] || s[v] || s[0];
  return n + (suffix ?? 'th');
}

/**
 * Get a short description (one sentence)
 */
export function getShortDescription(expression: CronExpression): string {
  const full = humanizeCronExpression(expression);
  
  // Common patterns with simplified descriptions
  if (full === 'Every minute') {
    return 'Runs every minute';
  }
  
  if (full.startsWith('At') && full.includes('every hour')) {
    return 'Runs hourly';
  }
  
  if (full.includes('Every day') || full.includes('on Monday through Sunday')) {
    return 'Runs daily';
  }
  
  if (full.includes('on Monday through Friday')) {
    return 'Runs on weekdays';
  }
  
  if (full.includes('on Saturday') && full.includes('on Sunday')) {
    return 'Runs on weekends';
  }
  
  return full;
}
