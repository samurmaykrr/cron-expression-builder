import type { CronExpression, CronFormat } from './cron.types';

/** Builder UI mode */
export type BuilderMode = 'simple' | 'advanced' | 'raw';

/** Builder state */
export interface BuilderState {
  mode: BuilderMode;
  expression: CronExpression;
  rawExpression: string;
  format: CronFormat;
  timezone: string;
}

/** Preset configuration */
export interface CronPreset {
  id: string;
  name: string;
  description: string;
  expression: string;
  category: PresetCategory;
  tags: string[];
}

export type PresetCategory = 
  | 'common'
  | 'business'
  | 'development'
  | 'maintenance'
  | 'custom';

/** Saved expression */
export interface SavedExpression {
  id: string;
  name: string;
  expression: string;
  description?: string;
  createdAt: number;
  lastUsed: number;
  useCount: number;
  tags: string[];
}

/** History entry */
export interface HistoryEntry {
  expression: string;
  timestamp: number;
}
