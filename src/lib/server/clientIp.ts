/** Cloudflare's header first, else the hop appended by the closest proxy. */
export function clientIp(req: Request): string {
  const cloudflare = req.headers.get('cf-connecting-ip')?.trim();
  const lastHop = req.headers.get('x-forwarded-for')?.split(',').pop()?.trim();
  return (cloudflare || lastHop || '127.0.0.1').slice(0, 64);
}
