import type { CronExpression, CronField } from '@/lib/types/cron.types';

/**
 * Generate a cron expression string from a CronExpression object
 */
export function generateCronExpression(expression: CronExpression): string {
  const fields: string[] = [];

  // Add seconds if present (extended format)
  if (expression.second) {
    fields.push(generateField(expression.second));
  }

  // Standard fields
  fields.push(generateField(expression.minute));
  fields.push(generateField(expression.hour));
  fields.push(generateField(expression.dayOfMonth));
  fields.push(generateField(expression.month));
  fields.push(generateField(expression.dayOfWeek));

  // Add year if present (Quartz format)
  if (expression.year) {
    fields.push(generateField(expression.year));
  }

  return fields.join(' ');
}

/**
 * Generate a cron field string from a CronField object
 */
export function generateField(field: CronField): string {
  switch (field.mode) {
    case 'every':
      return typeof field.value === 'string' ? field.value : '*';

    case 'specific':
      return String(field.value);

    case 'range':
      if (field.range) {
        return `${field.range.start}-${field.range.end}`;
      }
      return String(field.value);

    case 'interval':
      if (field.step) {
        return `${field.value}/${field.step}`;
      }
      return String(field.value);

    case 'list':
      if (Array.isArray(field.value)) {
        return field.value.join(',');
      }
      return String(field.value);

    case 'complex':
      return String(field.value);

    default:
      return '*';
  }
}

/**
 * Create a default CronExpression (every minute)
 */
export function createDefaultExpression(): CronExpression {
  return {
    minute: { mode: 'every', value: '*' },
    hour: { mode: 'every', value: '*' },
    dayOfMonth: { mode: 'every', value: '*' },
    month: { mode: 'every', value: '*' },
    dayOfWeek: { mode: 'every', value: '*' },
  };
}

/**
 * Create a cron expression from preset values
 */
export function createExpressionFromPreset(
  minute: number | string,
  hour: number | string,
  dayOfMonth: number | string,
  month: number | string,
  dayOfWeek: number | string
): CronExpression {
  return {
    minute: createFieldFromValue(minute),
    hour: createFieldFromValue(hour),
    dayOfMonth: createFieldFromValue(dayOfMonth),
    month: createFieldFromValue(month),
    dayOfWeek: createFieldFromValue(dayOfWeek),
  };
}

/**
 * Create a CronField from a simple value
 */
function createFieldFromValue(value: number | string): CronField {
  if (value === '*' || value === '?') {
    return { mode: 'every', value: String(value) };
  }

  if (typeof value === 'string') {
    // Check for range
    if (value.includes('-') && !value.includes(',')) {
      const [startStr, endStr] = value.split('-');
      const start = startStr ? parseInt(startStr, 10) : 0;
      const end = endStr ? parseInt(endStr, 10) : 0;
      return { mode: 'range', value, range: { start, end } };
    }

    // Check for step
    if (value.includes('/')) {
      const [range, step] = value.split('/');
      return { mode: 'interval', value: range as string, step: parseInt(step as string, 10) };
    }

    // Check for list
    if (value.includes(',')) {
      const values = value.split(',').map(v => parseInt(v.trim(), 10));
      return { mode: 'list', value: values };
    }

    // Complex or specific
    const num = parseInt(value, 10);
    if (!isNaN(num)) {
      return { mode: 'specific', value: num };
    }
    return { mode: 'complex', value };
  }

  return { mode: 'specific', value };
}

/**
 * Update a single field in a cron expression
 */
export function updateExpressionField(
  expression: CronExpression,
  fieldName: keyof CronExpression,
  field: CronField
): CronExpression {
  return {
    ...expression,
    [fieldName]: field,
  };
}

/**
 * Clone a cron expression
 */
export function cloneExpression(expression: CronExpression): CronExpression {
  return {
    minute: { ...expression.minute },
    hour: { ...expression.hour },
    dayOfMonth: { ...expression.dayOfMonth },
    month: { ...expression.month },
    dayOfWeek: { ...expression.dayOfWeek },
    ...(expression.second && { second: { ...expression.second } }),
    ...(expression.year && { year: { ...expression.year } }),
  };
}
