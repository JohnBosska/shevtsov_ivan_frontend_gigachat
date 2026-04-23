export type ClassValue = string | number | null | false | undefined | Record<string, boolean | undefined | null>;

export function cn(...values: ClassValue[]): string {
  const out: string[] = [];
  for (const v of values) {
    if (!v) continue;
    if (typeof v === 'string' || typeof v === 'number') {
      out.push(String(v));
    } else {
      for (const k in v) if (v[k]) out.push(k);
    }
  }
  return out.join(' ');
}
