import { NextRequest, NextResponse } from 'next/server';
import dns from 'dns/promises';
import { clientIp } from '@/lib/server/clientIp';
import { getMailer, reserveAutoReply } from '@/lib/server/mail';
import { createLimiter } from '@/lib/server/rateLimit';
import { escapeHtml, isObject, stripNewlines } from '@/lib/server/text';

const HOUR = 60 * 60 * 1000;
const sendLimit = createLimiter(5, HOUR);
// Separate, generous cap on requests that get as far as a DNS lookup.
const lookupLimit = createLimiter(30, HOUR);

const EMAIL_PATTERN = /^[^\s@,;:<>()"\[\]\\]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

async function domainHasMX(email: string) {
  try {
    const records = await dns.resolveMx(email.split('@')[1]);
    return records.length > 0;
  } catch {
    return false;
  }
}

const fail = (message: string, status: number) =>
  NextResponse.json({ message }, { status });

const tooMany = () => fail('Too many messages. Try again later.', 429);

function parseForm(body: Record<string, unknown>) {
  const { name, email, message } = body;
  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof message !== 'string'
  ) {
    return null;
  }
  const form = {
    name: name.trim(),
    email: email.trim(),
    message: message.trim(),
  };
  const valid =
    form.name.length >= 2 &&
    form.name.length <= 100 &&
    form.message.length >= 10 &&
    form.message.length <= 5000 &&
    form.email.length <= 254 &&
    EMAIL_PATTERN.test(form.email);
  return valid ? form : null;
}

export async function POST(req: NextRequest) {
  try {
    const body: unknown = await req.json().catch(() => null);
    if (!isObject(body)) return fail('Invalid input data', 400);

    // Honeypot: a hidden field that only bots fill in.
    if (body._honeypot) return fail('Bot detected', 400);

    const form = parseForm(body);
    if (!form) return fail('Invalid input data', 400);
    const { name, email, message } = form;

    const ip = clientIp(req);
    if (sendLimit.isLimited(ip) || !lookupLimit.take(ip)) return tooMany();
    if (!(await domainHasMX(email))) {
      return fail('Email domain is unreachable', 400);
    }
    if (!sendLimit.take(ip)) return tooMany();

    const mailer = getMailer();
    if (!mailer) throw new Error('Mail credentials are not configured');
    const from = `"Nikolas Portfolio Website" <${mailer.user}>`;
    // An address object is never re-parsed into several recipients.
    const sender = { name: '', address: email };

    await mailer.transporter.sendMail({
      from,
      to: mailer.user,
      replyTo: sender,
      subject: stripNewlines(
        `Nikolas Portfolio Website: New message from ${name}`,
      ),
      text: `${message}\n\nFrom: ${name} (${email})`,
      html: `
        <p>${escapeHtml(message).replace(/\r\n|\r|\n/g, '<br/>')}</p>
        <p><strong>From:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p>
      `,
    });

    // The auto-reply goes to an unverified address, so it carries no user input.
    try {
      if (await reserveAutoReply(email)) {
        await mailer.transporter.sendMail({
          from,
          to: sender,
          subject: 'Thank you for reaching out!',
          text: 'Hi,\n\nThank you for your message! I’ll get back to you soon.\n\nBest regards,\nNikolas Iliopoulos',
          html: `
            <p>Hi,</p>
            <p>Thank you for your message! I’ll get back to you soon.</p>
            <br/>
            <p>Best regards,<br/>Nikolas Iliopoulos</p>
          `,
        });
      }
    } catch (error) {
      console.warn('Auto-reply to guest failed:', error);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('API Error:', err);
    return fail('Server error.', 500);
  }
}
