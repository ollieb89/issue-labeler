import * as fs from 'fs';
import { LabelRule } from './matcher';

export function loadConfig(configPath: string): LabelRule[] {
  if (!fs.existsSync(configPath)) {
    throw new Error(`Config file not found: ${configPath}`);
  }
  const raw = fs.readFileSync(configPath, 'utf-8');
  return JSON.parse(raw) as LabelRule[];
}
