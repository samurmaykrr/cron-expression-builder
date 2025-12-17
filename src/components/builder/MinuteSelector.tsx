import { FieldSelector } from './FieldSelector';
import { MINUTE_MIN, MINUTE_MAX } from '@/lib/cron/constants';
import type { CronField } from '@/lib/types/cron.types';

interface MinuteSelectorProps {
  value: CronField;
  onChange: (value: CronField) => void;
}

/**
 * Minute field selector (0-59)
 */
export function MinuteSelector({ value, onChange }: MinuteSelectorProps) {
  return (
    <FieldSelector
      label="Minute"
      fieldName="minute"
      value={value}
      onChange={onChange}
      min={MINUTE_MIN}
      max={MINUTE_MAX}
      description="Choose which minute(s) of the hour to run"
    />
  );
}
