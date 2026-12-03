import { useRef, type PointerEvent } from 'react';

const NEAR = 60; // px fora do card em que a borda já começa a acender

/**
 * Borda que acende no lado mais perto do mouse, em todos os `.glow-card` dentro do container.
 * Cada card recebe --angle (graus, 0 = topo, sentido horário) e --glow (0 ou 1).
 */
export function useGlowBorders<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const frame = useRef(0);
  const last = useRef({ x: 0, y: 0 });

  const paint = () => {
    frame.current = 0;
    const root = ref.current;
    if (!root) return;
    const { x, y } = last.current;
    root.querySelectorAll<HTMLElement>('.glow-card').forEach((card) => {
      const r = card.getBoundingClientRect();
      const near = x > r.left - NEAR && x < r.right + NEAR && y > r.top - NEAR && y < r.bottom + NEAR;
      card.style.setProperty('--glow', near ? '1' : '0');
      if (near) {
        const angle = (Math.atan2(y - (r.top + r.height / 2), x - (r.left + r.width / 2)) * 180) / Math.PI + 90;
        card.style.setProperty('--angle', angle.toFixed(1));
      }
    });
  };

  return {
    ref,
    onPointerMove(e: PointerEvent<T>) {
      if (e.pointerType !== 'mouse') return;
      last.current = { x: e.clientX, y: e.clientY };
      if (!frame.current) frame.current = requestAnimationFrame(paint);
    },
    onPointerLeave() {
      ref.current?.querySelectorAll<HTMLElement>('.glow-card').forEach((c) => c.style.setProperty('--glow', '0'));
    },
  };
}
