/** Cron field boundaries */
export const CRON_BOUNDS = {
  minute: { min: 0, max: 59 },
  hour: { min: 0, max: 23 },
  dayOfMonth: { min: 1, max: 31 },
  month: { min: 1, max: 12 },
  dayOfWeek: { min: 0, max: 7 }, // 0 and 7 both represent Sunday
  second: { min: 0, max: 59 },
  year: { min: 1970, max: 2099 },
} as const;

/** Individual field boundaries for convenience */
export const MINUTE_MIN = CRON_BOUNDS.minute.min;
export const MINUTE_MAX = CRON_BOUNDS.minute.max;
export const HOUR_MIN = CRON_BOUNDS.hour.min;
export const HOUR_MAX = CRON_BOUNDS.hour.max;
export const DAY_MIN = CRON_BOUNDS.dayOfMonth.min;
export const DAY_MAX = CRON_BOUNDS.dayOfMonth.max;
export const MONTH_MIN = CRON_BOUNDS.month.min;
export const MONTH_MAX = CRON_BOUNDS.month.max;
export const WEEKDAY_MIN = CRON_BOUNDS.dayOfWeek.min;
export const WEEKDAY_MAX = CRON_BOUNDS.dayOfWeek.max;

/** Month names for human-readable display and parsing */
export const MONTH_NAMES = [
  'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',
  'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'
] as const;

export const MONTH_NAME_MAP: Record<string, number> = {
  JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6,
  JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12,
};

/** Day of week names for human-readable display and parsing */
export const WEEKDAY_NAMES = [
  'SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'
] as const;

export const WEEKDAY_NAME_MAP: Record<string, number> = {
  SUN: 0, MON: 1, TUE: 2, WED: 3, THU: 4, FRI: 5, SAT: 6,
};

/** Full month names for display */
export const FULL_MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
] as const;

/** Full weekday names for display */
export const FULL_WEEKDAY_NAMES = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
] as const;

/** Special characters used in cron expressions */
export const SPECIAL_CHARS = {
  ANY: '*',          // any value
  RANGE: '-',        // range of values
  LIST: ',',         // value list separator
  STEP: '/',         // step values
  NO_SPECIFIC: '?',  // no specific value
  LAST: 'L',         // last day of month/week
  WEEKDAY: 'W',      // nearest weekday
  HASH: '#',         // nth occurrence
} as const;

/** Field names for error messages and labels */
export const FIELD_NAMES = {
  minute: 'Minute',
  hour: 'Hour',
  dayOfMonth: 'Day of Month',
  month: 'Month',
  dayOfWeek: 'Day of Week',
  second: 'Second',
  year: 'Year',
} as const;

/** Days in each month (non-leap year) */
export const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;

/** Check if a year is a leap year */
export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/** Get the number of days in a specific month and year */
export function getDaysInMonth(month: number, year: number): number {
  if (month < 1 || month > 12) {
    throw new Error(`Invalid month: ${month}`);
  }
  if (month === 2 && isLeapYear(year)) {
    return 29;
  }
  return DAYS_IN_MONTH[month - 1] as number;
}
