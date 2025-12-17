import type {
  CronExpression,
  ValidationResult,
  ValidationError,
  ValidationWarning,
} from '@/lib/types/cron.types';
import { CRON_BOUNDS, getDaysInMonth } from './constants';

/**
 * Validate a complete cron expression
 */
export function validateCronExpression(expression: CronExpression): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];

  // Validate each field
  validateField(expression.minute, 'minute', errors);
  validateField(expression.hour, 'hour', errors);
  validateField(expression.dayOfMonth, 'dayOfMonth', errors);
  validateField(expression.month, 'month', errors);
  validateField(expression.dayOfWeek, 'dayOfWeek', errors);

  if (expression.second) {
    validateField(expression.second, 'second', errors);
  }

  if (expression.year) {
    validateField(expression.year, 'year', errors);
  }

  // Check for day field conflicts
  checkDayFieldConflicts(expression, errors, warnings);

  // Check for invalid date combinations
  checkInvalidDates(expression, warnings);

  // Check for performance issues
  checkPerformance(expression, warnings);

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Validate a single cron field
 */
function validateField(
  field: { mode: string; value: string | number | number[]; step?: number; range?: { start: number; end: number } },
  fieldName: keyof typeof CRON_BOUNDS,
  errors: ValidationError[]
): void {
  const bounds = CRON_BOUNDS[fieldName];

  if (field.mode === 'specific') {
    const value = typeof field.value === 'number' ? field.value : parseInt(String(field.value), 10);
    if (isNaN(value) || value < bounds.min || value > bounds.max) {
      errors.push({
        field: fieldName as keyof CronExpression,
        message: `Value must be between ${bounds.min} and ${bounds.max}`,
        code: 'OUT_OF_BOUNDS',
      });
    }
  }

  if (field.mode === 'range' && field.range) {
    if (field.range.start < bounds.min || field.range.start > bounds.max) {
      errors.push({
        field: fieldName as keyof CronExpression,
        message: `Range start must be between ${bounds.min} and ${bounds.max}`,
        code: 'RANGE_START_OUT_OF_BOUNDS',
      });
    }
    if (field.range.end < bounds.min || field.range.end > bounds.max) {
      errors.push({
        field: fieldName as keyof CronExpression,
        message: `Range end must be between ${bounds.min} and ${bounds.max}`,
        code: 'RANGE_END_OUT_OF_BOUNDS',
      });
    }
    if (field.range.start > field.range.end) {
      errors.push({
        field: fieldName as keyof CronExpression,
        message: 'Range start cannot be greater than range end',
        code: 'INVALID_RANGE',
      });
    }
  }

  if (field.mode === 'interval') {
    if (!field.step || field.step <= 0) {
      errors.push({
        field: fieldName as keyof CronExpression,
        message: 'Step value must be greater than 0',
        code: 'INVALID_STEP',
      });
    }
  }

  if (field.mode === 'list' && Array.isArray(field.value)) {
    for (const val of field.value) {
      if (val < bounds.min || val > bounds.max) {
        errors.push({
          field: fieldName as keyof CronExpression,
          message: `List value ${val} must be between ${bounds.min} and ${bounds.max}`,
          code: 'LIST_VALUE_OUT_OF_BOUNDS',
        });
      }
    }
  }
}

/**
 * Check for conflicts between day of month and day of week
 */
function checkDayFieldConflicts(
  expression: CronExpression,
  _errors: ValidationError[],
  warnings: ValidationWarning[]
): void {
  const domIsSpecific = expression.dayOfMonth.mode !== 'every';
  const dowIsSpecific = expression.dayOfWeek.mode !== 'every';

  // Both day fields are specific - this might cause confusion
  if (domIsSpecific && dowIsSpecific) {
    warnings.push({
      field: 'dayOfMonth',
      message: 'Both day of month and day of week are specified. The cron will run when EITHER condition is met.',
      severity: 'medium',
    });
  }
}

/**
 * Check for invalid date combinations (e.g., February 31st)
 */
function checkInvalidDates(
  expression: CronExpression,
  warnings: ValidationWarning[]
): void {
  // If both month and day are specific values
  if (expression.month.mode === 'specific' && expression.dayOfMonth.mode === 'specific') {
    const month = typeof expression.month.value === 'number' ? expression.month.value : parseInt(String(expression.month.value), 10);
    const day = typeof expression.dayOfMonth.value === 'number' ? expression.dayOfMonth.value : parseInt(String(expression.dayOfMonth.value), 10);

    if (!isNaN(month) && !isNaN(day)) {
      // Check against non-leap year (worst case)
      const maxDays = getDaysInMonth(month, 2023);
      if (day > maxDays) {
        warnings.push({
          field: 'dayOfMonth',
          message: `Day ${day} does not exist in month ${month}. This expression will never execute.`,
          severity: 'high',
        });
      }
    }
  }

  // Check for February 29-31
  if (expression.dayOfMonth.mode === 'specific') {
    const day = typeof expression.dayOfMonth.value === 'number' ? expression.dayOfMonth.value : parseInt(String(expression.dayOfMonth.value), 10);
    
    if (!isNaN(day) && day >= 29 && day <= 31) {
      if (expression.month.mode === 'every' || 
          (expression.month.mode === 'list' && Array.isArray(expression.month.value) && expression.month.value.includes(2))) {
        warnings.push({
          field: 'dayOfMonth',
          message: `Day ${day} may not exist in all months (especially February). This could cause missed executions.`,
          severity: 'medium',
        });
      }
    }
  }
}

/**
 * Check for performance issues (expressions that run too frequently)
 */
function checkPerformance(
  expression: CronExpression,
  warnings: ValidationWarning[]
): void {
  // Estimate executions per day
  let executionsPerDay = 1;

  // Minute field
  if (expression.minute.mode === 'every') {
    executionsPerDay *= 60;
  } else if (expression.minute.mode === 'interval' && expression.minute.step) {
    executionsPerDay *= Math.floor(60 / expression.minute.step);
  } else if (expression.minute.mode === 'list' && Array.isArray(expression.minute.value)) {
    executionsPerDay *= expression.minute.value.length;
  }

  // Hour field
  if (expression.hour.mode === 'every') {
    executionsPerDay *= 24;
  } else if (expression.hour.mode === 'interval' && expression.hour.step) {
    executionsPerDay *= Math.floor(24 / expression.hour.step);
  } else if (expression.hour.mode === 'list' && Array.isArray(expression.hour.value)) {
    executionsPerDay *= expression.hour.value.length;
  }

  // Warn if running very frequently
  if (executionsPerDay > 1000) {
    warnings.push({
      message: `This expression will execute approximately ${executionsPerDay} times per day. This may impact system performance.`,
      severity: 'high',
    });
  } else if (executionsPerDay > 100) {
    warnings.push({
      message: `This expression will execute approximately ${executionsPerDay} times per day.`,
      severity: 'low',
    });
  }
}

/**
 * Validate a raw cron expression string
 */
export function validateCronString(expression: string): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationWarning[] = [];

  const trimmed = expression.trim();
  
  if (!trimmed) {
    errors.push({
      field: 'minute',
      message: 'Expression cannot be empty',
      code: 'EMPTY_EXPRESSION',
    });
    return { isValid: false, errors, warnings };
  }

  const fields = trimmed.split(/\s+/);
  
  if (fields.length < 5 || fields.length > 7) {
    errors.push({
      field: 'minute',
      message: `Invalid number of fields. Expected 5-7, got ${fields.length}`,
      code: 'INVALID_FIELD_COUNT',
    });
    return { isValid: false, errors, warnings };
  }

  return { isValid: errors.length === 0, errors, warnings };
}
