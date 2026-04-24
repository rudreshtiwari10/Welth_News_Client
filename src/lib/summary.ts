// Clean a blog summary for display. Custom-HTML blogs sometimes land in the
// DB with raw markup in `summary` (legacy posts, or truncation before the
// client sanitized), so naive rendering shows `<div style="...">...` verbatim.
// This strips tags, decodes entities, and also strips an unterminated trailing
// tag (e.g. `<h1 style="font-size:36px; margin-` with no closing `>`), which
// is the common shape that leaks through when the stored summary was cut
// mid-tag.
export function summaryToPlainText(raw: string | null | undefined, max = 220): string {
  if (!raw) return '';
  let s = String(raw);

  // Decode common entities first so entity-encoded tags (`&lt;h1&gt;`) also
  // get stripped by the tag pass below.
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

  s = s
    .replace(/<style\b[\s\S]*?<\/style>/gi, '')
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<!DOCTYPE[^>]*>/gi, '')
    .replace(/<\?xml[^>]*\?>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, ' ')
    // Drop an unterminated trailing tag: `<h1 style="..."` with no closing `>`.
    .replace(/<[^>]*$/, ' ');

  s = s.replace(/\s+/g, ' ').trim();

  if (s.length > max) {
    s = s.slice(0, max).replace(/\s+\S*$/, '') + '…';
  }
  return s;
}

// Display helper: prefer the stored summary, but fall back to a summary
// derived from the blog body when the stored one is empty or cleans to
// nothing (e.g. legacy records where `summary` was an unterminated tag that
// gets fully stripped). Keeps the detail-page pull-quote, blog cards, and
// meta descriptions populated for SEO even on broken legacy data.
export function resolveBlogSummary(
  summary: string | null | undefined,
  content: string | null | undefined,
  max = 220,
): string {
  return summaryToPlainText(summary, max) || summaryToPlainText(content, max);
}

