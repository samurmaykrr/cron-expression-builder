/** Strict cron field value types */
export type MinuteValue = number; // 0-59
export type HourValue = number; // 0-23
export type DayValue = number; // 1-31
export type MonthValue = number; // 1-12
export type WeekdayValue = number; // 0-7

/** Field selection modes */
export type FieldMode = 
  | 'every'      // * (any value)
  | 'specific'   // single value
  | 'range'      // range (e.g., 1-5)
  | 'interval'   // step (e.g., */5)
  | 'list'       // comma-separated (e.g., 1,15,30)
  | 'complex';   // mixed/advanced

/** Individual field configuration */
export interface CronField {
  mode: FieldMode;
  value: string | number | number[];
  step?: number;
  range?: { start: number; end: number };
}

/** Complete cron expression state */
export interface CronExpression {
  minute: CronField;
  hour: CronField;
  dayOfMonth: CronField;
  month: CronField;
  dayOfWeek: CronField;
  second?: CronField; // Optional for extended format
  year?: CronField;   // Optional for Quartz format
}

/** Validation result */
export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
}

export interface ValidationError {
  field: keyof CronExpression;
  message: string;
  code: string;
}

export interface ValidationWarning {
  field?: keyof CronExpression;
  message: string;
  severity: 'low' | 'medium' | 'high';
}

/** Execution time prediction */
export interface ExecutionTime {
  date: Date;
  timestamp: number;
  formatted: string;
  relativeTime: string;
}

/** Cron format types */
export type CronFormat = 'standard' | 'quartz' | 'extended';
