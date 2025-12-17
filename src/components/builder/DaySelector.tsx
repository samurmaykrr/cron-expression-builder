import { FieldSelector } from './FieldSelector';
import { DAY_MIN, DAY_MAX } from '@/lib/cron/constants';
import type { CronField } from '@/lib/types/cron.types';

interface DaySelectorProps {
  value: CronField;
  onChange: (value: CronField) => void;
}

/**
 * Day of month field selector (1-31)
 */
export function DaySelector({ value, onChange }: DaySelectorProps) {
  // Generate day options with ordinal suffixes
  const getDayLabel = (day: number): string => {
    const suffixes = ['th', 'st', 'nd', 'rd'];
    const relevantDigits = day % 100;
    const suffix = suffixes[(relevantDigits - 20) % 10] ?? suffixes[relevantDigits] ?? suffixes[0];
    return `${day}${suffix}`;
  };

  const dayOptions = Array.from({ length: 31 }, (_, i) => {
    const day = i + 1;
    return {
      value: String(day),
      label: getDayLabel(day),
    };
  });

  return (
    <FieldSelector
      label="Day of Month"
      fieldName="day"
      value={value}
      onChange={onChange}
      min={DAY_MIN}
      max={DAY_MAX}
      options={dayOptions}
      description="Choose which day(s) of the month to run"
    />
  );
}
