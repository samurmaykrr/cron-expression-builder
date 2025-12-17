import { Cron } from 'croner';
import { formatDistanceToNow, format } from 'date-fns';
import type { ExecutionTime } from '@/lib/types/cron.types';

/**
 * Calculate the next N execution times for a cron expression
 */
export function getNextExecutions(
  expression: string,
  count: number = 10,
  timezone?: string
): ExecutionTime[] {
  try {
    const options = timezone ? { timezone } : undefined;
    const job = new Cron(expression, options);
    const executions: ExecutionTime[] = [];
    
    let current = new Date();
    
    for (let i = 0; i < count; i++) {
      const next = job.nextRun(current);
      if (!next) break;
      
      executions.push({
        date: next,
        timestamp: next.getTime(),
        formatted: format(next, 'PPpp'), // e.g., "Apr 29, 2023, 9:30:00 AM"
        relativeTime: formatDistanceToNow(next, { addSuffix: true }),
      });
      
      current = new Date(next.getTime() + 1000); // Add 1 second to get next occurrence
    }
    
    job.stop();
    return executions;
  } catch (error) {
    console.error('Error calculating next executions:', error);
    return [];
  }
}

/**
 * Get executions within a specific date range
 */
export function getExecutionsInRange(
  expression: string,
  startDate: Date,
  endDate: Date,
  timezone?: string
): ExecutionTime[] {
  try {
    const options = timezone ? { timezone } : undefined;
    const job = new Cron(expression, options);
    const executions: ExecutionTime[] = [];
    
    let current = startDate;
    const maxIterations = 10000; // Safety limit
    let iterations = 0;
    
    while (current < endDate && iterations < maxIterations) {
      const next = job.nextRun(current);
      if (!next || next > endDate) break;
      
      executions.push({
        date: next,
        timestamp: next.getTime(),
        formatted: format(next, 'PPpp'),
        relativeTime: formatDistanceToNow(next, { addSuffix: true }),
      });
      
      current = new Date(next.getTime() + 1000);
      iterations++;
    }
    
    job.stop();
    return executions;
  } catch (error) {
    console.error('Error calculating executions in range:', error);
    return [];
  }
}

/**
 * Check if a cron expression is valid
 */
export function isValidCronExpression(expression: string): boolean {
  try {
    const job = new Cron(expression, { paused: true });
    job.stop();
    return true;
  } catch {
    return false;
  }
}

/**
 * Get the previous execution time
 */
export function getPreviousExecution(
  expression: string,
  fromDate: Date = new Date(),
  timezone?: string
): ExecutionTime | null {
  try {
    const options = timezone ? { timezone } : undefined;
    const job = new Cron(expression, options);
    
    // Calculate previous by going back and finding the last run
    const testDate = new Date(fromDate.getTime() - 365 * 24 * 60 * 60 * 1000); // 1 year back
    let prev: Date | null = null;
    let current = testDate;
    
    for (let i = 0; i < 1000; i++) {
      const next = job.nextRun(current);
      if (!next || next >= fromDate) break;
      prev = next;
      current = new Date(next.getTime() + 1000);
    }
    
    job.stop();
    
    if (!prev) return null;
    
    return {
      date: prev,
      timestamp: prev.getTime(),
      formatted: format(prev, 'PPpp'),
      relativeTime: formatDistanceToNow(prev, { addSuffix: true }),
    };
  } catch (error) {
    console.error('Error calculating previous execution:', error);
    return null;
  }
}

/**
 * Estimate how many times a cron will execute in a given period
 */
export function estimateExecutionCount(
  expression: string,
  days: number = 1,
  timezone?: string
): number {
  const startDate = new Date();
  const endDate = new Date(startDate.getTime() + days * 24 * 60 * 60 * 1000);
  const executions = getExecutionsInRange(expression, startDate, endDate, timezone);
  return executions.length;
}

/**
 * Format execution time for display
 */
export function formatExecutionTime(execution: ExecutionTime, includeRelative: boolean = true): string {
  if (includeRelative) {
    return `${execution.formatted} (${execution.relativeTime})`;
  }
  return execution.formatted;
}

/**
 * Get time until next execution
 */
export function getTimeUntilNext(expression: string, timezone?: string): string {
  try {
    const options = timezone ? { timezone } : undefined;
    const job = new Cron(expression, options);
    const next = job.nextRun();
    job.stop();
    
    if (!next) return 'Never';
    
    return formatDistanceToNow(next, { addSuffix: true });
  } catch {
    return 'Invalid expression';
  }
}
