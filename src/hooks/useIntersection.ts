import { useState, useEffect, useRef } from 'react';

/**
 * Fires once when the element enters the viewport + rootMargin.
 * Matches the design token: lazy-load-threshold = 200px
 */
export function useIntersection(rootMargin = '200px') {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || isVisible) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(el);
        }
      },
      { rootMargin, threshold: 0 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin, isVisible]);

  return [ref, isVisible] as const;
}
