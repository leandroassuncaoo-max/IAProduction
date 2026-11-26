import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/**
 * Toca o vídeo (mudo, em loop) só enquanto ele está na tela e pausa quando sai.
 * Com "reduzir movimento" ligado no sistema, nada toca sozinho.
 */
export function useInViewVideo<T extends HTMLVideoElement>(threshold = 0.35) {
  const ref = useRef<T>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const video = ref.current;
    if (!video || reduced || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {
            /* O navegador pode bloquear; o vídeo fica parado no primeiro quadro. */
          });
        } else {
          video.pause();
        }
      },
      { threshold }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [reduced, threshold]);

  return ref;
}
