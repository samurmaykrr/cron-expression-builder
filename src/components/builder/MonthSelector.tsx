import { FieldSelector } from './FieldSelector';
import { MONTH_MIN, MONTH_MAX, FULL_MONTH_NAMES } from '@/lib/cron/constants';
import type { CronField } from '@/lib/types/cron.types';

interface MonthSelectorProps {
  value: CronField;
  onChange: (value: CronField) => void;
}

/**
 * Month field selector (1-12)
 */
export function MonthSelector({ value, onChange }: MonthSelectorProps) {
  const monthOptions = Array.from({ length: 12 }, (_, i) => {
    const monthNumber = i + 1;
    return {
      value: String(monthNumber),
      label: `${monthNumber} - ${FULL_MONTH_NAMES[i] ?? 'Unknown'}`,
    };
  });

  return (
    <FieldSelector
      label="Month"
      fieldName="month"
      value={value}
      onChange={onChange}
      min={MONTH_MIN}
      max={MONTH_MAX}
      options={monthOptions}
      description="Choose which month(s) to run"
    />
  );
}
