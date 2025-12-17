import { useState, useEffect, useCallback } from 'react';
import { Copy, Check } from '@phosphor-icons/react';
import { Section, SectionHeader } from '@/components/ui/section';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { createDefaultExpression, generateCronExpression } from '@/lib/cron/generator';
import { validateCronExpression } from '@/lib/cron/validator';
import { humanizeCronExpression } from '@/lib/cron/humanizer';
import { getNextExecutions } from '@/lib/cron/executor';
import { parseCronExpression } from '@/lib/cron/parser';
import { CRON_PRESETS } from '@/data/presets';
import { MinuteSelector } from './MinuteSelector';
import { HourSelector } from './HourSelector';
import { DaySelector } from './DaySelector';
import { MonthSelector } from './MonthSelector';
import { WeekdaySelector } from './WeekdaySelector';
import type { CronExpression, ExecutionTime } from '@/lib/types/cron.types';

export function CronBuilder() {
  const [mode, setMode] = useState<'simple' | 'advanced' | 'raw'>('simple');
  const [expression, setExpression] = useState<CronExpression>(createDefaultExpression());
  const [rawExpression, setRawExpression] = useState<string>('* * * * *');
  const [humanReadable, setHumanReadable] = useState<string>('Every minute');
  const [nextExecutions, setNextExecutions] = useState<ExecutionTime[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [isValidRaw, setIsValidRaw] = useState<boolean>(true);
  const [copied, setCopied] = useState(false);

  // Update derived values when expression changes
  const updateDerivedValues = useCallback((expr: CronExpression, cronString?: string) => {
    const generatedString = cronString || generateCronExpression(expr);
    const validation = validateCronExpression(expr);
    
    if (!validation.isValid) {
      setErrors(validation.errors.map(e => e.message));
      setHumanReadable('Invalid expression');
      setNextExecutions([]);
      setIsValidRaw(false);
      return;
    }

    setErrors([]);
    setIsValidRaw(true);
    setHumanReadable(humanizeCronExpression(expr));
    
    try {
      const executions = getNextExecutions(generatedString, 5);
      setNextExecutions(executions);
    } catch {
      setNextExecutions([]);
    }
  }, []);

  // Update raw expression when expression object changes (for non-raw modes)
  useEffect(() => {
    if (mode !== 'raw') {
      const generated = generateCronExpression(expression);
      setRawExpression(generated);
    }
  }, [expression, mode]);

  // Update derived values when expression changes
  useEffect(() => {
    updateDerivedValues(expression);
  }, [expression, updateDerivedValues]);

  const handlePresetSelect = (presetId: string) => {
    const preset = CRON_PRESETS.find(p => p.id === presetId);
    if (preset) {
      const parsed = parseCronExpression(preset.expression);
      if (parsed) {
        setExpression(parsed);
        setRawExpression(preset.expression);
      }
    }
  };

  const handleRawExpressionChange = (value: string) => {
    setRawExpression(value);
    const parsed = parseCronExpression(value);
    
    if (parsed) {
      setExpression(parsed);
      updateDerivedValues(parsed, value);
    } else {
      // Invalid expression - show error state
      setErrors(['Invalid cron expression format']);
      setHumanReadable('Invalid expression');
      setNextExecutions([]);
      setIsValidRaw(false);
    }
  };

  const handleCopyExpression = async () => {
    await navigator.clipboard.writeText(rawExpression);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Split the expression for visual display - always show 5 parts
  const rawParts = rawExpression.split(' ').filter(p => p.length > 0);
  const expressionParts = Array.from({ length: 5 }, (_, i) => rawParts[i] || '');
  const partLabels = ['MIN', 'HOUR', 'DAY', 'MON', 'DOW'];

  return (
    <div className="space-y-0">
      {/* Expression Output - Hero Section */}
      <Section 
        borderBottom 
        crosshairs={['bl', 'br']}
        className="py-10"
      >
        <div className="text-center space-y-6">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-[0.2em]">
            Your Cron Expression
          </p>
          
          {/* Expression parts visualization */}
          <div className="flex flex-col items-center gap-4">
            <div className="flex items-center justify-center gap-2 md:gap-3">
              {expressionParts.map((part, i) => (
                <div key={i} className="flex flex-col items-center gap-1.5">
                  <code className={`
                    text-2xl md:text-4xl font-mono font-semibold px-3 md:px-4 py-2 rounded-lg min-w-[3.5rem] md:min-w-[4.5rem] text-center
                    ${!part 
                      ? 'text-muted-foreground bg-muted border border-dashed border-muted'
                      : isValidRaw 
                        ? 'text-primary bg-card border border-border' 
                        : 'text-destructive bg-card border border-destructive'
                    }
                  `}>
                    {part || '?'}
                  </code>
                  <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                    {partLabels[i]}
                  </span>
                </div>
              ))}
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={handleCopyExpression}
              className="transition-all duration-200"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 mr-1.5" weight="bold" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-1.5" weight="regular" />
                  Copy
                </>
              )}
            </Button>
          </div>

          {/* Human readable text */}
          <p className={`text-lg font-medium ${isValidRaw ? 'text-foreground' : 'text-destructive'}`}>
            {humanReadable}
          </p>
          
          {errors.length > 0 && (
            <div className="space-y-1">
              {errors.map((error, i) => (
                <p key={i} className="text-sm text-destructive">{error}</p>
              ))}
            </div>
          )}
        </div>
      </Section>

      {/* Mode Selector & Builder */}
      <Section 
        borderBottom 
        crosshairs={['bl', 'br']}
        className="py-8"
      >
        <SectionHeader 
          title="Build Expression" 
          description="Choose your preferred method to create a cron schedule"
        />
        
        <Tabs value={mode} onValueChange={(v) => setMode(v as typeof mode)}>
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="simple">Presets</TabsTrigger>
            <TabsTrigger value="advanced">Advanced</TabsTrigger>
            <TabsTrigger value="raw">Raw Input</TabsTrigger>
          </TabsList>

          {/* Simple Mode - Presets */}
          <TabsContent value="simple" className="mt-0" forceMount>
            <div className="space-y-3">
              <Label htmlFor="preset" className="text-sm text-muted-foreground">Choose a preset</Label>
              <Select onValueChange={handlePresetSelect}>
                <SelectTrigger id="preset" className="bg-background">
                  <SelectValue placeholder="Select a common pattern" />
                </SelectTrigger>
                <SelectContent>
                  {CRON_PRESETS.slice(0, 15).map((preset) => (
                    <SelectItem key={preset.id} value={preset.id}>
                      {preset.name} - {preset.description}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </TabsContent>

          {/* Advanced Mode - Field Selectors */}
          <TabsContent value="advanced" className="mt-0" forceMount>
            <div className="border border-dashed border-[hsl(var(--grid-color-strong))] rounded-lg overflow-hidden">
              {/* Header row */}
              <div className="hidden md:grid grid-cols-[200px_1fr_auto] gap-8 px-6 py-3 bg-muted/30 border-b border-dashed border-[hsl(var(--grid-color-strong))]">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Field</span>
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Configuration</span>
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Value</span>
              </div>
              
              {/* Field selectors */}
              <div className="divide-y divide-dashed divide-[hsl(var(--grid-color-strong))]">
                <div className="px-4 md:px-6">
                  <MinuteSelector
                    value={expression.minute}
                    onChange={(value) => setExpression({ ...expression, minute: value })}
                  />
                </div>
                
                <div className="px-4 md:px-6">
                  <HourSelector
                    value={expression.hour}
                    onChange={(value) => setExpression({ ...expression, hour: value })}
                  />
                </div>
                
                <div className="px-4 md:px-6">
                  <DaySelector
                    value={expression.dayOfMonth}
                    onChange={(value) => setExpression({ ...expression, dayOfMonth: value })}
                  />
                </div>
                
                <div className="px-4 md:px-6">
                  <MonthSelector
                    value={expression.month}
                    onChange={(value) => setExpression({ ...expression, month: value })}
                  />
                </div>
                
                <div className="px-4 md:px-6">
                  <WeekdaySelector
                    value={expression.dayOfWeek}
                    onChange={(value) => setExpression({ ...expression, dayOfWeek: value })}
                  />
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Raw Mode - Direct Input */}
          <TabsContent value="raw" className="mt-0" forceMount>
            <div className="space-y-4">
              <Label htmlFor="raw-expression" className="text-sm text-muted-foreground">
                Enter cron expression directly
              </Label>
              <Input
                id="raw-expression"
                value={rawExpression}
                onChange={(e) => handleRawExpressionChange(e.target.value)}
                placeholder="* * * * *"
                className={`font-mono text-xl h-14 bg-background text-center tracking-widest ${
                  !isValidRaw ? 'border-destructive focus-visible:ring-destructive' : ''
                }`}
              />
              <div className="flex items-center justify-center gap-8 text-xs text-muted-foreground font-mono">
                <span>minute</span>
                <span>hour</span>
                <span>day</span>
                <span>month</span>
                <span>weekday</span>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </Section>

      {/* Next Executions */}
      <Section className="py-8">
        <SectionHeader 
          title="Next Executions" 
          description="Upcoming scheduled runs based on your expression"
        />
        
        {nextExecutions.length > 0 ? (
          <div className="border border-dashed border-[hsl(var(--grid-color-strong))] rounded-lg overflow-hidden">
            <div className="divide-y divide-dashed divide-[hsl(var(--grid-color-strong))]">
              {nextExecutions.map((execution, i) => (
                <div 
                  key={i} 
                  className="flex items-center justify-between py-4 px-4 md:px-6 hover:bg-muted/30 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <span className="flex items-center justify-center w-6 h-6 text-xs font-mono text-muted-foreground bg-muted rounded">
                      {i + 1}
                    </span>
                    <div>
                      <div className="font-medium font-mono text-sm">{execution.formatted}</div>
                      <div className="text-xs text-muted-foreground">{execution.relativeTime}</div>
                    </div>
                  </div>
                  <Badge 
                    variant="secondary" 
                    className={`font-mono text-xs ${
                      i === 0 ? 'bg-primary/10 text-primary border-primary/20' : ''
                    }`}
                  >
                    {i === 0 ? 'Next' : 'Scheduled'}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-12 border border-dashed border-[hsl(var(--grid-color-strong))] rounded-lg">
            <p className="text-sm text-muted-foreground">No upcoming executions</p>
          </div>
        )}
      </Section>
    </div>
  );
}
