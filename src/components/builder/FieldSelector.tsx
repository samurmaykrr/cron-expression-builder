import { useState } from 'react';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { generateField } from '@/lib/cron/generator';
import type { CronField } from '@/lib/types/cron.types';

export type FieldPatternType = 'every' | 'specific' | 'range' | 'interval' | 'list';

export interface FieldSelectorProps {
  label: string;
  fieldName: string;
  value: CronField;
  onChange: (value: CronField) => void;
  min: number;
  max: number;
  options?: Array<{ value: string; label: string }>;
  description?: string;
}

/**
 * Reusable component for selecting cron field values
 * Supports: every (*), specific values, ranges (1-5), intervals (star/2), and lists (1,2,3)
 */
export function FieldSelector({
  label,
  fieldName,
  value,
  onChange,
  min,
  max,
  options,
  description,
}: FieldSelectorProps) {
  // Determine current pattern type from value
  const getCurrentPattern = (): FieldPatternType => {
    if (value.mode === 'every') return 'every';
    if (value.mode === 'range') return 'range';
    if (value.mode === 'interval') return 'interval';
    if (value.mode === 'list') return 'list';
    return 'specific';
  };

  // Get string representation of the current field value
  const valueString = generateField(value);

  const [pattern, setPattern] = useState<FieldPatternType>(getCurrentPattern());
  const [specificValue, setSpecificValue] = useState<string>(
    pattern === 'specific' ? String(value.value) : String(min)
  );
  const [rangeStart, setRangeStart] = useState<string>(
    value.range ? String(value.range.start) : String(min)
  );
  const [rangeEnd, setRangeEnd] = useState<string>(
    value.range ? String(value.range.end) : String(max)
  );
  const [intervalBase, setIntervalBase] = useState<string>('*');
  const [intervalStep, setIntervalStep] = useState<string>(
    value.step ? String(value.step) : '2'
  );
  const [listValues, setListValues] = useState<string>('');

  const handlePatternChange = (newPattern: FieldPatternType) => {
    setPattern(newPattern);

    switch (newPattern) {
      case 'every':
        onChange({ mode: 'every', value: '*' });
        break;
      case 'specific':
        onChange({ mode: 'specific', value: parseInt(specificValue, 10) || min });
        break;
      case 'range':
        onChange({
          mode: 'range',
          value: `${rangeStart}-${rangeEnd}`,
          range: { start: parseInt(rangeStart, 10) || min, end: parseInt(rangeEnd, 10) || max }
        });
        break;
      case 'interval':
        onChange({
          mode: 'interval',
          value: intervalBase,
          step: parseInt(intervalStep, 10) || 2
        });
        break;
      case 'list':
        onChange({ mode: 'list', value: listValues || String(min) });
        break;
    }
  };

  const handleSpecificChange = (val: string) => {
    setSpecificValue(val);
    onChange({ mode: 'specific', value: parseInt(val, 10) || min });
  };

  const handleRangeChange = (start: string, end: string) => {
    setRangeStart(start);
    setRangeEnd(end);
    onChange({
      mode: 'range',
      value: `${start}-${end}`,
      range: { start: parseInt(start, 10) || min, end: parseInt(end, 10) || max }
    });
  };

  const handleIntervalChange = (base: string, step: string) => {
    setIntervalBase(base);
    setIntervalStep(step);
    onChange({
      mode: 'interval',
      value: base,
      step: parseInt(step, 10) || 2
    });
  };

  const handleListChange = (val: string) => {
    setListValues(val);
    onChange({ mode: 'list', value: val });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-[200px_1fr_auto] gap-4 md:gap-8 items-start py-5">
      {/* Field Label & Description */}
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary/60" />
          <Label className="text-sm font-semibold uppercase tracking-wider text-foreground">{label}</Label>
        </div>
        {description && (
          <p className="text-xs text-muted-foreground pl-4">{description}</p>
        )}
      </div>

      {/* Pattern Selection */}
      <div className="space-y-3">
        <RadioGroup 
          value={pattern} 
          onValueChange={(val) => handlePatternChange(val as FieldPatternType)}
          className="flex flex-wrap gap-x-6 gap-y-2"
        >
          {/* Every */}
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="every" id={`${fieldName}-every`} className="border-muted-foreground/40" />
            <Label htmlFor={`${fieldName}-every`} className="text-sm font-normal cursor-pointer text-muted-foreground hover:text-foreground transition-colors">
              Every
            </Label>
          </div>

          {/* Specific */}
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="specific" id={`${fieldName}-specific`} className="border-muted-foreground/40" />
            <Label htmlFor={`${fieldName}-specific`} className="text-sm font-normal cursor-pointer text-muted-foreground hover:text-foreground transition-colors">
              Specific
            </Label>
          </div>

          {/* Range */}
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="range" id={`${fieldName}-range`} className="border-muted-foreground/40" />
            <Label htmlFor={`${fieldName}-range`} className="text-sm font-normal cursor-pointer text-muted-foreground hover:text-foreground transition-colors">
              Range
            </Label>
          </div>

          {/* Interval */}
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="interval" id={`${fieldName}-interval`} className="border-muted-foreground/40" />
            <Label htmlFor={`${fieldName}-interval`} className="text-sm font-normal cursor-pointer text-muted-foreground hover:text-foreground transition-colors">
              Interval
            </Label>
          </div>

          {/* List */}
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="list" id={`${fieldName}-list`} className="border-muted-foreground/40" />
            <Label htmlFor={`${fieldName}-list`} className="text-sm font-normal cursor-pointer text-muted-foreground hover:text-foreground transition-colors">
              List
            </Label>
          </div>
        </RadioGroup>

        {/* Conditional inputs based on pattern */}
        <div className="min-h-[40px]">
          {pattern === 'specific' && (
            <div className="flex items-center gap-2">
              {options ? (
                <Select value={specificValue} onValueChange={handleSpecificChange}>
                  <SelectTrigger className="w-48 h-9 bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {options.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  type="number"
                  min={min}
                  max={max}
                  value={specificValue}
                  onChange={(e) => handleSpecificChange(e.target.value)}
                  placeholder={`${min}-${max}`}
                  className="w-24 h-9 font-mono bg-background"
                />
              )}
            </div>
          )}

          {pattern === 'range' && (
            <div className="flex items-center gap-2">
              {options ? (
                <>
                  <Select value={rangeStart} onValueChange={(val) => handleRangeChange(val, rangeEnd)}>
                    <SelectTrigger className="w-32 h-9 bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {options.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <span className="text-sm text-muted-foreground">to</span>
                  <Select value={rangeEnd} onValueChange={(val) => handleRangeChange(rangeStart, val)}>
                    <SelectTrigger className="w-32 h-9 bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {options.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </>
              ) : (
                <>
                  <Input
                    type="number"
                    min={min}
                    max={max}
                    value={rangeStart}
                    onChange={(e) => handleRangeChange(e.target.value, rangeEnd)}
                    placeholder="Start"
                    className="w-20 h-9 font-mono bg-background"
                  />
                  <span className="text-sm text-muted-foreground">to</span>
                  <Input
                    type="number"
                    min={min}
                    max={max}
                    value={rangeEnd}
                    onChange={(e) => handleRangeChange(rangeStart, e.target.value)}
                    placeholder="End"
                    className="w-20 h-9 font-mono bg-background"
                  />
                </>
              )}
            </div>
          )}

          {pattern === 'interval' && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Every</span>
              <Input
                type="number"
                min={1}
                max={max - min}
                value={intervalStep}
                onChange={(e) => handleIntervalChange(intervalBase, e.target.value)}
                className="w-16 h-9 font-mono bg-background"
              />
              {options && (
                <>
                  <span className="text-sm text-muted-foreground">from</span>
                  <Select value={intervalBase} onValueChange={(val) => handleIntervalChange(val, intervalStep)}>
                    <SelectTrigger className="w-28 h-9 bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="*">Any</SelectItem>
                      {options.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </>
              )}
            </div>
          )}

          {pattern === 'list' && (
            <div className="space-y-1">
              <Input
                type="text"
                value={listValues}
                onChange={(e) => handleListChange(e.target.value)}
                placeholder={`e.g., ${min},${min + 1},${min + 2}`}
                className="w-48 h-9 font-mono bg-background"
              />
              <p className="text-xs text-muted-foreground">
                Comma-separated values
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Current Value Display */}
      <div className="flex items-center justify-end md:justify-start">
        <code className="inline-flex items-center justify-center min-w-[3rem] px-3 py-1.5 text-sm font-mono font-semibold bg-primary/10 text-primary border border-primary/20 rounded">
          {valueString}
        </code>
      </div>
    </div>
  );
}
