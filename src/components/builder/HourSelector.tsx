import { FieldSelector } from './FieldSelector';
import { HOUR_MIN, HOUR_MAX } from '@/lib/cron/constants';
import type { CronField } from '@/lib/types/cron.types';

interface HourSelectorProps {
  value: CronField;
  onChange: (value: CronField) => void;
}

/**
 * Hour field selector (0-23)
 */
export function HourSelector({ value, onChange }: HourSelectorProps) {
  // Generate hour options with 12-hour format labels
  const hourOptions = Array.from({ length: 24 }, (_, i) => {
    const hour12 = i === 0 ? 12 : i > 12 ? i - 12 : i;
    const period = i < 12 ? 'AM' : 'PM';
    return {
      value: String(i),
      label: `${i} (${hour12} ${period})`,
    };
  });

  return (
    <FieldSelector
      label="Hour"
      fieldName="hour"
      value={value}
      onChange={onChange}
      min={HOUR_MIN}
      max={HOUR_MAX}
      options={hourOptions}
      description="Choose which hour(s) of the day to run (24-hour format)"
    />
  );
}
