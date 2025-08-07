import { useCallback, useEffect, useRef } from 'react';

export function useScrollToBottom() {
  const containerRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    if (endRef.current) {
      endRef.current.scrollIntoView({ 
        behavior: 'smooth',
        block: 'end' 
      });
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  });

  return [containerRef, endRef, scrollToBottom] as const;
}
