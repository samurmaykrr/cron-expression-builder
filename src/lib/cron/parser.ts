import type { CronExpression, CronField } from '@/lib/types/cron.types';
import { MONTH_NAME_MAP, WEEKDAY_NAME_MAP, CRON_BOUNDS } from './constants';

/**
 * Parse a cron expression string into a CronExpression object
 * Supports standard 5-field cron format: minute hour day month weekday
 * Also supports extended 6-field (with seconds) and 7-field (with year) formats
 */
export function parseCronExpression(expression: string): CronExpression | null {
  const trimmed = expression.trim();
  if (!trimmed) {
    return null;
  }

  const fields = trimmed.split(/\s+/);
  
  // Standard cron: minute hour day month weekday (5 fields)
  // Extended: second minute hour day month weekday (6 fields)
  // Quartz: second minute hour day month weekday year (7 fields)
  
  if (fields.length < 5 || fields.length > 7) {
    return null;
  }

  try {
    if (fields.length === 5) {
      // Standard format
      return {
        minute: parseField(fields[0] as string, 'minute'),
        hour: parseField(fields[1] as string, 'hour'),
        dayOfMonth: parseField(fields[2] as string, 'dayOfMonth'),
        month: parseField(fields[3] as string, 'month'),
        dayOfWeek: parseField(fields[4] as string, 'dayOfWeek'),
      };
    } else if (fields.length === 6) {
      // Extended format with seconds
      return {
        second: parseField(fields[0] as string, 'second'),
        minute: parseField(fields[1] as string, 'minute'),
        hour: parseField(fields[2] as string, 'hour'),
        dayOfMonth: parseField(fields[3] as string, 'dayOfMonth'),
        month: parseField(fields[4] as string, 'month'),
        dayOfWeek: parseField(fields[5] as string, 'dayOfWeek'),
      };
    } else {
      // Quartz format with year
      return {
        second: parseField(fields[0] as string, 'second'),
        minute: parseField(fields[1] as string, 'minute'),
        hour: parseField(fields[2] as string, 'hour'),
        dayOfMonth: parseField(fields[3] as string, 'dayOfMonth'),
        month: parseField(fields[4] as string, 'month'),
        dayOfWeek: parseField(fields[5] as string, 'dayOfWeek'),
        year: parseField(fields[6] as string, 'year'),
      };
    }
  } catch {
    return null;
  }
}

/**
 * Parse a single cron field into a CronField object
 */
export function parseField(
  value: string,
  fieldName: keyof typeof CRON_BOUNDS
): CronField {
  const trimmed = value.trim();

  // Any value (*)
  if (trimmed === '*') {
    return { mode: 'every', value: '*' };
  }

  // No specific value (?) - only valid for day fields
  if (trimmed === '?') {
    return { mode: 'every', value: '?' };
  }

  // Step values (*/5 or 10-20/2)
  if (trimmed.includes('/')) {
    return parseStepField(trimmed, fieldName);
  }

  // Range (10-20)
  if (trimmed.includes('-') && !trimmed.includes(',')) {
    return parseRangeField(trimmed, fieldName);
  }

  // List (1,5,10,15)
  if (trimmed.includes(',')) {
    return parseListField(trimmed, fieldName);
  }

  // Special characters (L, W, #)
  if (trimmed.includes('L') || trimmed.includes('W') || trimmed.includes('#')) {
    return { mode: 'complex', value: trimmed };
  }

  // Specific value
  const numValue = parseValue(trimmed, fieldName);
  return { mode: 'specific', value: numValue };
}

/**
 * Parse step values like star/5 or 10-20/2
 */
function parseStepField(value: string, fieldName: keyof typeof CRON_BOUNDS): CronField {
  const [range, stepStr] = value.split('/');
  const step = parseInt(stepStr as string, 10);

  if (isNaN(step) || step <= 0) {
    throw new Error(`Invalid step value: ${stepStr}`);
  }

  if (range === '*') {
    return { mode: 'interval', value: '*', step };
  }

  // Range with step (10-20/2)
  if (range?.includes('-')) {
    const [startStr, endStr] = range.split('-');
    const start = parseValue(startStr as string, fieldName);
    const end = parseValue(endStr as string, fieldName);
    return { mode: 'interval', value: `${start}-${end}`, step, range: { start, end } };
  }

  throw new Error(`Invalid step field: ${value}`);
}

/**
 * Parse range values like 10-20
 */
function parseRangeField(value: string, fieldName: keyof typeof CRON_BOUNDS): CronField {
  const [startStr, endStr] = value.split('-');
  const start = parseValue(startStr as string, fieldName);
  const end = parseValue(endStr as string, fieldName);

  if (start > end) {
    throw new Error(`Invalid range: start ${start} is greater than end ${end}`);
  }

  return { mode: 'range', value: `${start}-${end}`, range: { start, end } };
}

/**
 * Parse list values like 1,5,10,15
 */
function parseListField(value: string, fieldName: keyof typeof CRON_BOUNDS): CronField {
  const values = value.split(',').map(v => parseValue(v.trim(), fieldName));
  return { mode: 'list', value: values };
}

/**
 * Parse a single value (numeric or named)
 */
function parseValue(value: string, fieldName: keyof typeof CRON_BOUNDS): number {
  // Try to parse as number first
  const num = parseInt(value, 10);
  if (!isNaN(num)) {
    validateValue(num, fieldName);
    return num;
  }

  // Try named values (month names, weekday names)
  const upper = value.toUpperCase();
  
  if (fieldName === 'month' && upper in MONTH_NAME_MAP) {
    return MONTH_NAME_MAP[upper as keyof typeof MONTH_NAME_MAP] as number;
  }

  if (fieldName === 'dayOfWeek' && upper in WEEKDAY_NAME_MAP) {
    return WEEKDAY_NAME_MAP[upper as keyof typeof WEEKDAY_NAME_MAP] as number;
  }

  throw new Error(`Invalid value for ${fieldName}: ${value}`);
}

/**
 * Validate that a value is within bounds for its field
 */
function validateValue(value: number, fieldName: keyof typeof CRON_BOUNDS): void {
  const bounds = CRON_BOUNDS[fieldName];
  if (value < bounds.min || value > bounds.max) {
    throw new Error(
      `Value ${value} out of bounds for ${fieldName} (${bounds.min}-${bounds.max})`
    );
  }
}

/**
 * Convert a CronExpression back to a cron string
 */
export function expressionToString(expression: CronExpression): string {
  const fields: string[] = [];

  if (expression.second) {
    fields.push(fieldToString(expression.second));
  }
  
  fields.push(fieldToString(expression.minute));
  fields.push(fieldToString(expression.hour));
  fields.push(fieldToString(expression.dayOfMonth));
  fields.push(fieldToString(expression.month));
  fields.push(fieldToString(expression.dayOfWeek));

  if (expression.year) {
    fields.push(fieldToString(expression.year));
  }

  return fields.join(' ');
}

/**
 * Convert a CronField back to a string
 */
function fieldToString(field: CronField): string {
  if (field.mode === 'every') {
    return typeof field.value === 'string' ? field.value : '*';
  }

  if (field.mode === 'specific') {
    return String(field.value);
  }

  if (field.mode === 'range' && field.range) {
    return `${field.range.start}-${field.range.end}`;
  }

  if (field.mode === 'interval') {
    return `${field.value}/${field.step}`;
  }

  if (field.mode === 'list' && Array.isArray(field.value)) {
    return field.value.join(',');
  }

  if (field.mode === 'complex') {
    return String(field.value);
  }

  return '*';
}
