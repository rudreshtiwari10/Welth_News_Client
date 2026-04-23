'use client';

import { useEffect, useMemo, useState } from 'react';

interface Props {
  html: string;
}

/* ---------------------------------------------------------------------------
   Content enricher
   Blog authors often write content with newlines as separators and no HTML
   tags — which HTML collapses into a wall of text. This enricher splits on
   those newlines and promotes each line into a proper element based on
   heuristics (heading emojis, Why/How openers, bullet markers, callout
   emojis). Any already-well-structured HTML (3+ <p> tags) passes through
   untouched.
--------------------------------------------------------------------------- */

// Emojis commonly used to mark section headings
const HEADING_EMOJI_RE =
  /^(🎯|💡|📊|🔄|🚀|⚡|🆚|🧠|🎓|✨|📈|📉|💰|🔍|💼|🌟|⭐|🛡️|🏆|🎨|🔮|🌍|📝|🔑|⚖️|🧩|💎|📌|🎁|🏅|📖|📚|🔥|🧭|📣|🏦|💹|🕰️)/u;
// Callout / example markers
const CALLOUT_EMOJI_RE = /^(👉|➡️|💬|🗣️|📢|🎙️|💭)/u;
// Warning / caution markers
const WARNING_EMOJI_RE = /^(⚠️|❗|❌|🚫|🛑)/u;
// Success / positive markers
const SUCCESS_EMOJI_RE = /^(✅|✔️|☑️|💚)/u;

// Words that very often start a heading/subheading
const HEADING_STARTER_RE =
  /^(Why|How|What|When|Where|Who|The|Our|Key|Top|Best|Worst|Introduction|Conclusion|Summary|Overview|Takeaway|Pros|Cons)\b/i;

function stripInlineTags(s: string): string {
  return s.replace(/<[^>]+>/g, '').trim();
}

// Strip document-level wrappers that can leak as text or break rendering
// when authors paste a full HTML document into the custom HTML textarea.
function stripDocumentWrappers(s: string): string {
  return s
    .replace(/<!DOCTYPE[^>]*>/gi, '')
    .replace(/<\?xml[^>]*\?>/gi, '')
    .replace(/<\/?(html|body)[^>]*>/gi, '')
    .replace(/<head\b[\s\S]*?<\/head>/gi, '')
    .replace(/<title\b[\s\S]*?<\/title>/gi, '')
    .replace(/<meta\b[^>]*>/gi, '')
    .replace(/<link\b[^>]*>/gi, '')
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .trim();
}

function detectHeadingLevel(line: string): 0 | 2 | 3 {
  const plain = stripInlineTags(line);
  if (!plain || plain.length > 110) return 0;
  if (/[.?!,;:]$/.test(plain) && !HEADING_EMOJI_RE.test(plain)) return 0;

  if (HEADING_EMOJI_RE.test(plain)) {
    // Parenthetical sub-label like "(Traditional Approach)" -> h3
    return /\([^)]{3,40}\)/.test(plain) ? 3 : 2;
  }

  if (plain.length <= 80 && HEADING_STARTER_RE.test(plain)) {
    return 3;
  }

  // Short line with mostly capitalized words -> probable heading
  if (plain.length <= 70) {
    const words = plain.split(/\s+/).filter(Boolean);
    if (words.length >= 2 && words.length <= 10) {
      const caps = words.filter((w) => /^[A-Z]/.test(w)).length;
      if (caps / words.length >= 0.6) return 3;
    }
  }

  return 0;
}

function enrichContent(raw: string): string {
  const cleaned = stripDocumentWrappers((raw || '').trim());
  if (!cleaned) return '';

  // If the content contains ANY block-level HTML tag, treat as author-written
  // HTML and pass through untouched. Enrichment only exists to rescue pure
  // plain-text content that would otherwise render as a wall of text.
  const hasBlockHtml =
    /<(p|h[1-6]|div|section|article|main|header|footer|ul|ol|li|blockquote|pre|table|hr|figure|figcaption|img|iframe|video|picture)[\s>/]/i.test(
      cleaned,
    );
  if (hasBlockHtml) return cleaned;

  const trimmed = cleaned;

  // Normalize block-level tags into newlines, preserve inline tags
  const normalized = trimmed
    .replace(/\r\n/g, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>\s*<p[^>]*>/gi, '\n\n')
    .replace(/<\/?(p|div|section|article|main|header|footer)[^>]*>/gi, '\n')
    .replace(/<\/(h[1-6]|blockquote|ul|ol|li|pre)>/gi, '\n')
    .replace(/<(h[1-6]|li|blockquote|ul|ol|pre)[^>]*>/gi, '\n');

  const lines = normalized
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) return '';

  const parts: string[] = [];
  let ul: string[] = [];
  let ol: string[] = [];

  const flushUl = () => {
    if (ul.length) {
      parts.push(`<ul>${ul.map((i) => `<li>${i}</li>`).join('')}</ul>`);
      ul = [];
    }
  };
  const flushOl = () => {
    if (ol.length) {
      parts.push(`<ol>${ol.map((i) => `<li>${i}</li>`).join('')}</ol>`);
      ol = [];
    }
  };
  const flushLists = () => {
    flushUl();
    flushOl();
  };

  for (const line of lines) {
    // Explicit bullet markers
    if (/^[-•*]\s+/.test(line)) {
      flushOl();
      ul.push(line.replace(/^[-•*]\s+/, ''));
      continue;
    }

    // Explicit numbered list
    if (/^\d+[.)]\s+/.test(line)) {
      flushUl();
      ol.push(line.replace(/^\d+[.)]\s+/, ''));
      continue;
    }

    flushLists();

    // Callouts based on emoji prefix
    if (CALLOUT_EMOJI_RE.test(line)) {
      parts.push(`<blockquote data-callout="note"><p>${line}</p></blockquote>`);
      continue;
    }
    if (WARNING_EMOJI_RE.test(line)) {
      parts.push(`<blockquote data-callout="warning"><p>${line}</p></blockquote>`);
      continue;
    }
    if (SUCCESS_EMOJI_RE.test(line)) {
      parts.push(`<blockquote data-callout="success"><p>${line}</p></blockquote>`);
      continue;
    }

    const level = detectHeadingLevel(line);
    if (level === 2) {
      parts.push(`<h2>${line}</h2>`);
      continue;
    }
    if (level === 3) {
      parts.push(`<h3>${line}</h3>`);
      continue;
    }

    parts.push(`<p>${line}</p>`);
  }

  flushLists();
  return parts.join('\n');
}

export default function BlogContent({ html }: Props) {
  const [progress, setProgress] = useState(0);

  const enriched = useMemo(() => enrichContent(html), [html]);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      const pct =
        total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0;
      setProgress(pct);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {/* Reading progress bar */}
      <div
        className="fixed top-0 left-0 right-0 h-[2px] z-50 bg-transparent pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="h-full bg-secondary-500 dark:bg-secondary-400 transition-[width] duration-150 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div
        className="blog-rich max-w-none"
        dangerouslySetInnerHTML={{ __html: enriched }}
      />
    </>
  );
}
