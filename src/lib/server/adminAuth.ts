import { createHash, timingSafeEqual } from 'crypto';
import { NextResponse } from 'next/server';
import { clientIp } from './clientIp';
import { createLimiter } from './rateLimit';

const failures = createLimiter(10, 15 * 60 * 1000);

const digest = (value: string) => createHash('sha256').update(value).digest();

/** Returns the error response to send, or null when the request is allowed. */
export function requireAdmin(req: Request): NextResponse | null {
  const secret = process.env.ADMIN_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: 'Admin access is not configured' },
      { status: 503 },
    );
  }

  const ip = clientIp(req);
  if (failures.isLimited(ip)) {
    return NextResponse.json(
      { error: 'Too many failed attempts. Try again later.' },
      { status: 429 },
    );
  }

  const given = req.headers.get('x-admin-secret') ?? '';
  if (!timingSafeEqual(digest(given), digest(secret))) {
    failures.hit(ip);
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  failures.clear(ip);
  return null;
}
