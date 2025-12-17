import { FieldSelector } from './FieldSelector';
import { WEEKDAY_MIN, WEEKDAY_MAX, FULL_WEEKDAY_NAMES } from '@/lib/cron/constants';
import type { CronField } from '@/lib/types/cron.types';

interface WeekdaySelectorProps {
  value: CronField;
  onChange: (value: CronField) => void;
}

/**
 * Day of week field selector (0-7, where 0 and 7 are Sunday)
 */
export function WeekdaySelector({ value, onChange }: WeekdaySelectorProps) {
  const weekdayOptions = Array.from({ length: 7 }, (_, i) => {
    return {
      value: String(i),
      label: `${i} - ${FULL_WEEKDAY_NAMES[i] ?? 'Unknown'}`,
    };
  });

  return (
    <FieldSelector
      label="Day of Week"
      fieldName="weekday"
      value={value}
      onChange={onChange}
      min={WEEKDAY_MIN}
      max={WEEKDAY_MAX}
      options={weekdayOptions}
      description="Choose which day(s) of the week to run (0 = Sunday)"
    />
  );
}
