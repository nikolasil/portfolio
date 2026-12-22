import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/server/adminAuth';
import { isObject } from '@/lib/server/text';
import { parseWallFields } from '@/lib/server/wallFields';
import {
  deleteEntry,
  deleteWallFile,
  isWallFileName,
  readWall,
  updateEntry,
} from '@/lib/server/wallStore';

const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

const serverError = (error: unknown) => {
  console.error(error);
  return fail('Server Error', 500);
};

const readBody = async (req: Request): Promise<Record<string, unknown>> => {
  const body: unknown = await req.json().catch(() => null);
  return isObject(body) ? body : {};
};

/** Integer query parameter clamped to a range; the fallback covers NaN. */
const intParam = (
  value: string | null,
  fallback: number,
  max: number,
): number => {
  const parsed = parseInt(value ?? '', 10);
  return Number.isNaN(parsed) ? fallback : Math.min(Math.max(parsed, 1), max);
};

export async function GET(req: Request) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const { searchParams } = new URL(req.url);
    const page = intParam(
      searchParams.get('page'),
      1,
      Number.MAX_SAFE_INTEGER,
    );
    const limit = intParam(searchParams.get('limit'), 50, 100);
    const skip = (page - 1) * limit;

    const { entries, files } = await readWall();
    const totalBytes = files.reduce((sum, file) => sum + file.bytes, 0);

    return NextResponse.json({
      entries: entries.slice(skip, skip + limit),
      stats: {
        totalEntries: entries.length,
        fileCount: files.length,
        totalStorageKB: (totalBytes / 1024).toFixed(2),
        avgMessageLength: entries.length
          ? Math.round(
              entries.reduce((sum, e) => sum + e.message.length, 0) /
                entries.length,
            )
          : 0,
        uniqueIPs: new Set(entries.map((e) => e.ip)).size,
        rawFiles: files.map((file) => ({
          name: file.name,
          size: (file.bytes / 1024).toFixed(2), // KB
        })),
      },
      pagination: {
        total: entries.length,
        page,
        limit,
        totalPages: Math.ceil(entries.length / limit),
      },
    });
  } catch (error) {
    return serverError(error);
  }
}

export async function DELETE(req: Request) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const { id, fileName } = await readBody(req);

    if (fileName !== undefined) {
      if (typeof fileName !== 'string' || !isWallFileName(fileName)) {
        return fail('Invalid file name', 400);
      }
      return (await deleteWallFile(fileName))
        ? NextResponse.json({ success: true, message: 'File deleted' })
        : fail('File not found', 404);
    }

    if (typeof id !== 'string' || !id) {
      return fail('Missing ID or FileName', 400);
    }
    return (await deleteEntry(id))
      ? NextResponse.json({ success: true })
      : fail('Entry not found', 404);
  } catch (error) {
    return serverError(error);
  }
}

export async function PATCH(req: Request) {
  const denied = requireAdmin(req);
  if (denied) return denied;

  try {
    const body = await readBody(req);
    if (typeof body.id !== 'string' || !body.id) {
      return fail('ID required', 400);
    }
    const fields = parseWallFields(body);
    if (!fields) return fail('Invalid input', 400);

    return (await updateEntry(body.id, fields))
      ? NextResponse.json({ success: true })
      : fail('Entry not found', 404);
  } catch (error) {
    return serverError(error);
  }
}
