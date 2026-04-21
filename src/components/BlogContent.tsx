'use client';

import { useEffect, useState } from 'react';

interface Props {
  html: string;
}

export default function BlogContent({ html }: Props) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      const pct = total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0;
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
        className="fixed top-0 left-0 right-0 h-[3px] z-50 bg-transparent pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="h-full transition-[width] duration-150 ease-out"
          style={{
            width: `${progress}%`,
            background:
              'linear-gradient(90deg, #8b5cf6 0%, #ec4899 50%, #8b5cf6 100%)',
            boxShadow: '0 0 10px rgba(168, 85, 247, 0.7)',
          }}
        />
      </div>

      <div
        className="blog-rich max-w-none"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </>
  );
}
