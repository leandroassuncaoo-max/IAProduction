import { useCallback, useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

// Abre, segura um instante, bate e dá um pequeno repique.
const CLAP: Keyframe[] = [
  { transform: 'rotate(0deg)', offset: 0 },
  { transform: 'rotate(-7deg)', offset: 0.3, easing: 'ease-out' },
  { transform: 'rotate(-7deg)', offset: 0.55, easing: 'cubic-bezier(0.7, 0, 1, 1)' },
  { transform: 'rotate(0deg)', offset: 0.7 },
  { transform: 'rotate(-1.2deg)', offset: 0.8 },
  { transform: 'rotate(0deg)', offset: 0.9 },
];

/** Claquete: bate uma vez quando o card aparece e de novo a cada passada do mouse. */
export function useClapper<C extends HTMLElement, S extends HTMLElement>(delay = 0) {
  const cardRef = useRef<C>(null);
  const stickRef = useRef<S>(null);
  const reduced = usePrefersReducedMotion();

  const clap = useCallback(
    (wait = 0) => {
      const stick = stickRef.current;
      if (!stick || reduced || typeof stick.animate !== 'function') return;
      stick.getAnimations().forEach((a) => a.cancel());
      stick.animate(CLAP, { duration: 900, delay: wait });
    },
    [reduced]
  );

  useEffect(() => {
    const card = cardRef.current;
    if (!card || reduced || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        clap(500 + delay);
      },
      { threshold: 0.5 }
    );
    observer.observe(card);
    return () => observer.disconnect();
  }, [clap, delay, reduced]);

  return { cardRef, stickRef, clap: () => clap() };
}
