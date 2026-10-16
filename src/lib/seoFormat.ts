import { SITE_URL } from '@/lib/site';

// The Flask API serialises dates inconsistently: blogs come back in HTTP-date
// form ("Wed, 18 Mar 2026 08:07:33 GMT") and articles as naive ISO without a
// timezone ("2026-05-07T07:32:45.838000"). Structured data and OpenGraph need
// ISO 8601 with an offset, so normalise here. Mongo stores UTC, so a
// timezone-less string is treated as UTC rather than the runtime's local time.
export function toIsoDate(value?: string | null): string | undefined {
  if (!value) return undefined;
  const hasZone = /([zZ]|[+-]\d{2}:?\d{2}|GMT|UTC)\s*$/.test(value);
  const naiveIso = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(value);
  const d = new Date(naiveIso && !hasZone ? `${value.replace(' ', 'T')}Z` : value);
  return isNaN(d.getTime()) ? undefined : d.toISOString();
}

// Several blogs are bylined "WelthWest Admin" / "WelthWest AI", and some
// "Kunal  Kumar" (double space). Marking a brand or an AI as a schema.org
// Person is a false trust signal on finance (YMYL) content, so those become
// the Organization instead.
export function authorLd(name?: string | null) {
  const clean = (name || '').replace(/\s+/g, ' ').trim();
  if (!clean || /welthwest/i.test(clean)) {
    return { '@type': 'Organization', name: 'WelthWest', url: SITE_URL };
  }
  return { '@type': 'Person', name: clean };
}

export function authorName(name?: string | null): string {
  const clean = (name || '').replace(/\s+/g, ' ').trim();
  return !clean || /welthwest/i.test(clean) ? 'WelthWest' : clean;
}
