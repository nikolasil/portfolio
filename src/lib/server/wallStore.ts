import fs from 'fs/promises';
import path from 'path';
import { DATA_DIR, readJson, withDataLock, writeJsonAtomic } from './dataFiles';
import { isObject } from './text';
import {
  DEFAULT_COLOR,
  DEFAULT_EMOJI,
  isValidColor,
  isValidEmoji,
} from './wallFields';

export interface WallEntry {
  id: string;
  name: string;
  message: string;
  emoji: string;
  color: string;
  timestamp: number;
  ip: string;
}

export interface StoredEntry extends WallEntry {
  fileName: string;
}

const MAX_RECORDS_PER_FILE = 50;
const COOLDOWN_MS = 10 * 60 * 1000;
const RATE_LIMIT_FILE = 'rate-limit.json';

const WALL_FILE = /^wall_(\d+)\.json$/;
// Orphans left behind by the previous writer. Read, never chosen for new posts.
const LEGACY_FILE = /^wall_(\d+)\.tmp\.json$/;

export const isWallFileName = (name: string) =>
  WALL_FILE.test(name) || LEGACY_FILE.test(name);

const fileTime = (name: string) => Number(/\d+/.exec(name)?.[0] ?? 0);

/** Regular files before legacy ones, newest first within each group. */
async function listWallFiles(): Promise<string[]> {
  let names: string[];
  try {
    names = await fs.readdir(DATA_DIR);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw error;
  }
  return names
    .filter(isWallFileName)
    .sort(
      (a, b) =>
        Number(LEGACY_FILE.test(a)) - Number(LEGACY_FILE.test(b)) ||
        fileTime(b) - fileTime(a),
    );
}

/** Raw array as stored, or null when the file is corrupt or unreadable. */
async function readRaw(fileName: string): Promise<unknown[] | null> {
  const data = await readJson(fileName);
  return Array.isArray(data) ? data : null;
}

const str = (value: unknown, fallback: string) =>
  typeof value === 'string' ? value : fallback;

function normalise(raw: Record<string, unknown>): WallEntry {
  const timestamp = Number(raw.timestamp);
  return {
    id: str(raw.id, ''),
    name: str(raw.name, 'Anonymous'),
    message: str(raw.message, ''),
    emoji: isValidEmoji(raw.emoji) ? raw.emoji : DEFAULT_EMOJI,
    color: isValidColor(raw.color) ? raw.color : DEFAULT_COLOR,
    timestamp: Number.isFinite(timestamp) ? timestamp : 0,
    ip: str(raw.ip, ''),
  };
}

/** Every entry (deduplicated by id, newest first) plus the files on disk. */
export async function readWall() {
  const entries: StoredEntry[] = [];
  const files: { name: string; bytes: number }[] = [];
  const seen = new Set<string>();

  for (const fileName of await listWallFiles()) {
    try {
      const { size } = await fs.stat(path.join(DATA_DIR, fileName));
      files.push({ name: fileName, bytes: size });
    } catch {
      continue;
    }

    const raw = await readRaw(fileName);
    if (!raw) {
      console.error(`Skipping unreadable wall file: ${fileName}`);
      continue;
    }

    for (const item of raw) {
      if (!isObject(item)) continue;
      const entry = normalise(item);
      if (entry.id) {
        if (seen.has(entry.id)) continue;
        seen.add(entry.id);
      }
      entries.push({ ...entry, fileName });
    }
  }

  entries.sort((a, b) => b.timestamp - a.timestamp);
  return { entries, files };
}

async function freeFileName(from: number): Promise<string> {
  const taken = new Set(await listWallFiles());
  let time = from;
  while (taken.has(`wall_${time}.json`)) time++;
  return `wall_${time}.json`;
}

async function writeWallFile(fileName: string, entries: unknown[]) {
  if (!WALL_FILE.test(fileName)) {
    throw new Error(`Refusing to write ${fileName}`);
  }
  await writeJsonAtomic(fileName, entries);
}

async function prepend(entry: WallEntry) {
  const latest = (await listWallFiles()).find((name) => WALL_FILE.test(name));
  const current = latest ? await readRaw(latest) : null;

  if (latest && current && current.length < MAX_RECORDS_PER_FILE) {
    await writeWallFile(latest, [entry, ...current]);
    return;
  }
  // No file yet, the latest is full, or it is corrupt and must not be touched.
  const after = latest ? fileTime(latest) + 1 : 0;
  await writeWallFile(await freeFileName(Math.max(Date.now(), after)), [entry]);
}

/**
 * Saves a post unless the IP is still cooling down. The cooldown is only
 * recorded after the entry is on disk.
 */
export function addEntry(
  entry: WallEntry,
): Promise<{ ok: true } | { ok: false; remaining: number }> {
  return withDataLock(async () => {
    const stored = await readJson(RATE_LIMIT_FILE);
    const now = Date.now();
    const limits = new Map(
      Object.entries(isObject(stored) ? stored : {}).filter(
        (pair): pair is [string, number] =>
          typeof pair[1] === 'number' && now - pair[1] < COOLDOWN_MS,
      ),
    );

    const lastPost = limits.get(entry.ip);
    if (lastPost !== undefined) {
      return {
        ok: false,
        remaining: Math.ceil((COOLDOWN_MS - (now - lastPost)) / 1000),
      };
    }

    await prepend(entry);

    limits.set(entry.ip, now);
    try {
      await writeJsonAtomic(RATE_LIMIT_FILE, Object.fromEntries(limits));
    } catch (error) {
      console.error('Could not record the cooldown:', error);
    }
    return { ok: true };
  });
}

/**
 * A legacy file is never written back: its remaining entries are merged into
 * the matching regular file and the orphan is removed.
 */
async function retireLegacyFile(fileName: string, remaining: unknown[]) {
  if (remaining.length > 0) {
    let target = fileName.replace('.tmp.json', '.json');
    let existing: unknown[] = [];
    if ((await listWallFiles()).includes(target)) {
      const raw = await readRaw(target);
      if (raw) existing = raw;
      else target = await freeFileName(fileTime(target));
    }

    const key = (item: unknown) =>
      isObject(item) && typeof item.id === 'string' && item.id
        ? item.id
        : JSON.stringify(item);
    const known = new Set(existing.map(key));
    const extra = remaining.filter((item) => !known.has(key(item)));
    if (extra.length > 0) {
      await writeWallFile(target, [...existing, ...extra]);
    }
  }
  await fs.unlink(path.join(DATA_DIR, fileName));
}

/**
 * Applies a change to the entry in every file that holds it; returning null
 * deletes it. Resolves to false when the id is nowhere to be found.
 */
function changeById(
  id: string,
  change: (entry: Record<string, unknown>) => Record<string, unknown> | null,
): Promise<boolean> {
  return withDataLock(async () => {
    let found = false;

    for (const fileName of await listWallFiles()) {
      const raw = await readRaw(fileName);
      if (!raw?.some((item) => isObject(item) && item.id === id)) continue;
      found = true;

      const next = raw.flatMap((item): unknown[] => {
        if (!isObject(item) || item.id !== id) return [item];
        const changed = change(item);
        return changed ? [changed] : [];
      });

      if (LEGACY_FILE.test(fileName)) await retireLegacyFile(fileName, next);
      else if (next.length === 0) {
        await fs.unlink(path.join(DATA_DIR, fileName));
      } else await writeWallFile(fileName, next);
    }

    return found;
  });
}

export const deleteEntry = (id: string) => changeById(id, () => null);

export const updateEntry = (
  id: string,
  patch: Partial<Pick<WallEntry, 'name' | 'message' | 'emoji' | 'color'>>,
) => changeById(id, (entry) => ({ ...entry, ...patch }));

/** Resolves to false when the file does not exist. */
export function deleteWallFile(fileName: string): Promise<boolean> {
  if (!isWallFileName(fileName)) {
    return Promise.reject(new Error(`Refusing to delete ${fileName}`));
  }
  return withDataLock(async () => {
    try {
      await fs.unlink(path.join(DATA_DIR, fileName));
      return true;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false;
      throw error;
    }
  });
}
