import { useEffect, useRef } from 'react';

/**
 * Mede o quanto um elemento já passou pela tela, de 0 a 1, a cada quadro de scroll.
 * `compute` recebe a posição do elemento e a altura da janela e devolve o progresso;
 * `onProgress` recebe o valor já limitado entre 0 e 1 e o próprio elemento.
 * Nada roda quando `enabled` é falso (por exemplo, com "reduzir movimento" ligado).
 */
export function useScrollProgress<T extends HTMLElement>(
  compute: (rect: DOMRect, viewportHeight: number) => number,
  onProgress: (progress: number, el: T) => void,
  enabled = true
) {
  const ref = useRef<T>(null);
  const fns = useRef({ compute, onProgress });
  fns.current = { compute, onProgress };

  useEffect(() => {
    if (!enabled) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const raw = fns.current.compute(el.getBoundingClientRect(), window.innerHeight);
      fns.current.onProgress(Math.min(1, Math.max(0, Number.isFinite(raw) ? raw : 0)), el);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [enabled]);

  return ref;
}
