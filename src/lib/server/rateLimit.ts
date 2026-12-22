/** In-memory fixed-window counter with a bounded number of keys. */
export function createLimiter(max: number, windowMs: number, maxKeys = 5000) {
  const hits = new Map<string, { count: number; start: number }>();

  const current = (key: string) => {
    const hit = hits.get(key);
    if (hit && Date.now() - hit.start >= windowMs) {
      hits.delete(key);
      return undefined;
    }
    return hit;
  };

  const prune = () => {
    for (const key of hits.keys()) current(key);
    // Still full: drop the oldest insertions.
    for (const key of hits.keys()) {
      if (hits.size < maxKeys) break;
      hits.delete(key);
    }
  };

  const isLimited = (key: string) => (current(key)?.count ?? 0) >= max;

  const hit = (key: string) => {
    const existing = current(key);
    if (existing) {
      existing.count++;
      return;
    }
    if (hits.size >= maxKeys) prune();
    hits.set(key, { count: 1, start: Date.now() });
  };

  return {
    isLimited,
    hit,
    /** Counts the attempt and returns true, unless the key is at its limit. */
    take(key: string): boolean {
      if (isLimited(key)) return false;
      hit(key);
      return true;
    },
    clear(key: string) {
      hits.delete(key);
    },
  };
}
