import { db } from './database';
import type { Settings } from '../types';

const SETTINGS_ID = 'singleton' as const;

const DEFAULT_SETTINGS: Settings = {
  id: SETTINGS_ID,
  syncIntervalMin: 30,
};

export async function getSettings(): Promise<Settings> {
  const existing = await db.settings.get(SETTINGS_ID);
  if (existing) return existing;
  await db.settings.put(DEFAULT_SETTINGS);
  return { ...DEFAULT_SETTINGS };
}

export async function saveSettings(
  patch: Partial<Omit<Settings, 'id'>>,
): Promise<Settings> {
  const current = await getSettings();
  const next: Settings = { ...current, ...patch, id: SETTINGS_ID };
  await db.settings.put(next);
  return next;
}
