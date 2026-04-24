// Clean a blog summary for display. Custom-HTML blogs store raw HTML in
// `summary` (the server auto-derives it from content when the admin form
// doesn't send one), so any render site that treats it as text ends up
// showing `<div style="...">...` literally. This strips tags, decodes
// common entities, and collapses whitespace so the summary reads as prose.
export function summaryToPlainText(raw: string | null | undefined, max = 220): string {
  if (!raw) return '';
  let s = String(raw);

  s = s
    .replace(/<style\b[\s\S]*?<\/style>/gi, '')
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<!DOCTYPE[^>]*>/gi, '')
    .replace(/<\?xml[^>]*\?>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, ' ');

  s = s
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, n) => {
      const code = parseInt(n, 10);
      return Number.isFinite(code) ? String.fromCharCode(code) : '';
    });

  s = s.replace(/\s+/g, ' ').trim();

  if (s.length > max) {
    s = s.slice(0, max).replace(/\s+\S*$/, '') + '…';
  }
  return s;
}
