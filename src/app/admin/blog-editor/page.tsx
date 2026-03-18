'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function BlogEditorPage() {
  const router = useRouter();

  useEffect(() => {
    // Blog editor is now inline on the blogs page
    router.replace('/blogs');
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-gray-400 text-sm">Redirecting to blogs...</p>
    </div>
  );
}
