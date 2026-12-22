import { createHash } from 'crypto';
import nodemailer from 'nodemailer';
import { readJson, withDataLock, writeJsonAtomic } from './dataFiles';
import { isObject } from './text';

const NOTIFICATIONS_PER_DAY = 10;
const AUTO_REPLIES_PER_DAY = 20;

/** Null when mail credentials are not configured. */
export function getMailer() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) return null;
  return {
    user,
    transporter: nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    }),
  };
}

const today = () => new Date().toISOString().split('T')[0];

/** Consumes one of the day's wall notifications, if any are left. */
export function reserveNotification(): Promise<boolean> {
  return withDataLock(async () => {
    const saved = await readJson('email-limit.json');
    const date = today();
    const count =
      isObject(saved) && saved.date === date ? Number(saved.count) || 0 : 0;
    if (count >= NOTIFICATIONS_PER_DAY) return false;
    await writeJsonAtomic('email-limit.json', { date, count: count + 1 });
    return true;
  });
}

/** Allows one auto-reply per address per day, up to a global daily cap. */
export function reserveAutoReply(address: string): Promise<boolean> {
  return withDataLock(async () => {
    const saved = await readJson('auto-reply-limit.json');
    const date = today();
    const sent: unknown[] =
      isObject(saved) && saved.date === date && Array.isArray(saved.sent)
        ? saved.sent
        : [];
    const hash = createHash('sha256')
      .update(address.toLowerCase())
      .digest('hex');
    if (sent.length >= AUTO_REPLIES_PER_DAY || sent.includes(hash)) {
      return false;
    }
    await writeJsonAtomic('auto-reply-limit.json', {
      date,
      sent: [...sent, hash],
    });
    return true;
  });
}
