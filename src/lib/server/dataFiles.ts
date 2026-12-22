import { randomUUID } from 'crypto';
import fs from 'fs/promises';
import path from 'path';

export const DATA_DIR = path.join(process.cwd(), 'data');

const globalLock = globalThis as typeof globalThis & {
  __dataLock?: Promise<unknown>;
};

/** Runs tasks that modify files in DATA_DIR one at a time. Do not nest. */
export function withDataLock<T>(task: () => Promise<T>): Promise<T> {
  const run = (globalLock.__dataLock ?? Promise.resolve()).then(task);
  globalLock.__dataLock = run.catch(() => {});
  return run;
}

async function renameWithRetry(from: string, to: string) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fs.rename(from, to);
    } catch (error) {
      // Windows refuses to replace a file that a reader still has open.
      const code = (error as NodeJS.ErrnoException).code ?? '';
      if (attempt >= 5 || !['EPERM', 'EACCES', 'EBUSY'].includes(code)) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, attempt * 20));
    }
  }
}

export async function writeJsonAtomic(fileName: string, data: unknown) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const target = path.join(DATA_DIR, fileName);
  const temp = `${target}.tmp-${randomUUID()}`;
  try {
    await fs.writeFile(temp, JSON.stringify(data, null, 2), 'utf8');
    await renameWithRetry(temp, target);
  } catch (error) {
    await fs.unlink(temp).catch(() => {});
    throw error;
  }
}

/** Parsed content, or undefined when the file is missing or unreadable. */
export async function readJson(fileName: string): Promise<unknown> {
  try {
    return JSON.parse(await fs.readFile(path.join(DATA_DIR, fileName), 'utf8'));
  } catch {
    return undefined;
  }
}
