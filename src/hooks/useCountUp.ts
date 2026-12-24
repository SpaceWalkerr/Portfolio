import { useState, useEffect, useCallback } from 'react';
import { flushSync } from 'react-dom';

/**
 * Counts up to `end` once, as the element scrolls into view.
 * At rest it holds the real number, so a page printed early never says zero.
 * `ref` is a callback ref, so it also works for elements that mount later
 * (e.g. inside a collapsed section that opens after first render).
 */
const useCountUp = (end: number, duration: number = 2000) => {
  const [progress, setProgress] = useState(1);
  const [el, setEl] = useState<HTMLElement | null>(null);
  const ref = useCallback((node: HTMLElement | null) => setEl(node), []);

  useEffect(() => {
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      let start: number | null = null;
      const tick = (now: number) => {
        start ??= now;
        const done = Math.min((now - start) / duration, 1);
        setProgress(done);
        if (done < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    observer.observe(el);

    // Printing in the middle of the count: jump to the end before the page is laid out
    const finish = () => {
      cancelAnimationFrame(raf);
      flushSync(() => setProgress(1));
    };
    window.addEventListener('beforeprint', finish);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('beforeprint', finish);
    };
  }, [el, duration]);

  // Ease out cubic
  return { count: Math.floor((1 - Math.pow(1 - progress, 3)) * end), ref };
};

export default useCountUp;
