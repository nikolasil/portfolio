import { NextResponse } from 'next/server';
import { clientIp } from '@/lib/server/clientIp';
import { getMailer, reserveNotification } from '@/lib/server/mail';
import { escapeHtml, isObject, stripNewlines } from '@/lib/server/text';
import {
  DEFAULT_COLOR,
  DEFAULT_EMOJI,
  parseWallFields,
} from '@/lib/server/wallFields';
import { addEntry, readWall, type WallEntry } from '@/lib/server/wallStore';

export const dynamic = 'force-dynamic';

const RETURN_MAX = 40;

/** Strips server-only data (ip, file name) before anything leaves. */
const toPublic = ({
  id,
  name,
  message,
  emoji,
  color,
  timestamp,
}: WallEntry) => ({ id, name, message, emoji, color, timestamp });

async function notifyOwner(entry: WallEntry) {
  const mailer = getMailer();
  if (!mailer || !(await reserveNotification())) return;

  const color = escapeHtml(entry.color);
  await mailer.transporter.sendMail({
    from: `"Wall of Fame Alerts" <${mailer.user}>`,
    to: mailer.user,
    subject: stripNewlines(`New Post: ${entry.name}`),
    text: `${entry.emoji} New Message\nFrom: ${entry.name}\nMessage: ${entry.message}`,
    html: `
      <div style="font-family: sans-serif; border: 1px solid ${color}; padding: 20px; border-radius: 10px;">
        <h2 style="color: ${color};">${escapeHtml(entry.emoji)} New Message</h2>
        <p><strong>From:</strong> ${escapeHtml(entry.name)}</p>
        <p><strong>Message:</strong> <span style="white-space: pre-wrap;">${escapeHtml(entry.message)}</span></p>
      </div>
    `,
  });
}

export async function POST(req: Request) {
  try {
    const body: unknown = await req.json().catch(() => null);
    const fields = isObject(body) ? parseWallFields(body) : null;
    if (!fields?.name || !fields.message) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }

    const entry: WallEntry = {
      id: crypto.randomUUID(),
      name: fields.name,
      message: fields.message,
      emoji: fields.emoji ?? DEFAULT_EMOJI,
      color: fields.color ?? DEFAULT_COLOR,
      timestamp: Date.now(),
      ip: clientIp(req),
    };

    const result = await addEntry(entry);
    if (!result.ok) {
      return NextResponse.json(
        { error: `Slow down! Wait ${result.remaining}s before posting again.` },
        { status: 429 },
      );
    }

    // Not awaited, so mail does not slow down the response.
    notifyOwner(entry).catch((err) => console.error('Email failed:', err));

    return NextResponse.json(toPublic(entry), { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const { entries } = await readWall();
    return NextResponse.json(entries.slice(0, RETURN_MAX).map(toPublic));
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Read error' }, { status: 500 });
  }
}
