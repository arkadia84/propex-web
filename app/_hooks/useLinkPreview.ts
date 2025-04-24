// hooks/useLinkPreview.ts
import { useState, useEffect } from 'react';

interface LinkPreview {
  title: string;
  description?: string;
  image?: string;
  siteName?: string;
  isLoading: boolean;
  error?: string;
}

export function useLinkPreview(url: string): LinkPreview {
  const [preview, setPreview] = useState<LinkPreview>({
    title: '',
    isLoading: true
  });

  useEffect(() => {
    async function fetchLinkPreview() {
      if (!url) return;
      
      try {
        const response = await fetch(`/api/link-preview?url=${encodeURIComponent(url)}`);
        if (!response.ok) throw new Error('Failed to fetch preview');
        
        const data = await response.json();
        setPreview({
          ...data,
          isLoading: false
        });
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (error) {
        setPreview({
          title: url,
          isLoading: false,
          error: 'Failed to load preview'
        });
      }
    }

    fetchLinkPreview();
  }, [url]);

  return preview;
}
