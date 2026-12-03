import { useRef, type PointerEvent, type ReactNode } from 'react';

/**
 * Botão "magnético": o conteúdo é puxado de leve na direção do mouse e volta ao sair.
 * Só reage a mouse; no toque fica parado. Com "reduzir movimento", o CSS desliga.
 */
export default function Magnetic({
  children,
  className = 'inline-flex', // precisa de um display de caixa: transform não age em inline
  strength = 0.28,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  function move(e: PointerEvent<HTMLSpanElement>) {
    const el = ref.current;
    if (!el || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * strength;
    const y = (e.clientY - (r.top + r.height / 2)) * strength;
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  }

  function leave() {
    if (ref.current) ref.current.style.transform = '';
  }

  return (
    <span ref={ref} onPointerMove={move} onPointerLeave={leave} className={`magnetic ${className}`}>
      {children}
    </span>
  );
}
