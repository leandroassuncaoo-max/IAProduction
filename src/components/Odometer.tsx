import { useEffect, useRef, type CSSProperties } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

const parse = (value: string) => value.match(/^(\D*)(\d+)(.*)$/);
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

/**
 * Contador mecânico (ref.: Mechanical Odometer, 21st.dev): cada algarismo é um tambor numerado.
 * Quando o número aparece na tela, o tambor das unidades gira e os outros "carregam" um a um,
 * como num contador de verdade: "+200" passa por 000, 001… até 200, e o "+" fica parado.
 * Leitores de tela recebem o valor final. Com "reduzir movimento", mostra o número direto.
 */
export default function Odometer({ value, delay = 0 }: { value: string; delay?: number }) {
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const m = parse(value);

  useEffect(() => {
    const el = ref.current;
    const parts = parse(value);
    if (!parts || !el || reduced) return;
    const target = Number(parts[2]);
    const drums = [...el.querySelectorAll<HTMLElement>('[data-drum]')].reverse(); // unidades primeiro
    const place = (v: number) => {
      drums.forEach((drum, k) => {
        const unit = 10 ** k;
        let pos: number;
        if (k === 0) pos = v % 10;
        else {
          // O tambor só gira quando todos os de baixo estão passando do 9 para o 0.
          const below = v % unit;
          pos = (Math.floor(v / unit) % 10) + Math.min(1, Math.max(0, below - (unit - 1)));
        }
        drum.style.transform = `translateY(${(-pos * 100) / DIGITS.length}%)`;
      });
    };
    place(0);
    if (typeof IntersectionObserver === 'undefined') {
      place(target);
      return;
    }

    let frame = 0;
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        timer = window.setTimeout(() => {
          const start = performance.now();
          const duration = 1600 + Math.min(String(target).length, 3) * 250;
          const tick = (now: number) => {
            const t = Math.min(1, (now - start) / duration);
            place(target * (1 - Math.pow(1 - t, 4))); // desacelera no fim, como o contador parando
            if (t < 1) frame = requestAnimationFrame(tick);
          };
          frame = requestAnimationFrame(tick);
        }, delay);
      },
      { threshold: 0.6 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [value, delay, reduced]);

  if (!m || reduced) return <span className="tabular-nums">{value}</span>;

  const [, prefix, number, suffix] = m;
  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden="true" className="inline-flex items-center tabular-nums">
        {prefix && <span className="mr-[0.04em]">{prefix}</span>}
        <span className="odometer relative inline-flex gap-[0.05em] rounded-[0.16em] bg-ink-950 p-[0.06em] ring-1 ring-white/10">
          {number.split('').map((_, i) => (
            <span key={i} className="odometer-drum relative block h-[1em] overflow-hidden rounded-[0.1em] px-[0.05em]">
              <span data-drum className="block will-change-transform" style={{ transform: 'translateY(0%)' } as CSSProperties}>
                {DIGITS.map((d, k) => (
                  <span key={k} className="block h-[1em] leading-[1em]">
                    {d}
                  </span>
                ))}
              </span>
            </span>
          ))}
          {/* Marcadores do visor do contador, na altura da leitura. */}
          <span className="pointer-events-none absolute -left-[0.08em] top-1/2 h-[0.12em] w-[0.06em] -translate-y-1/2 rounded-full bg-rec-500" />
          <span className="pointer-events-none absolute -right-[0.08em] top-1/2 h-[0.12em] w-[0.06em] -translate-y-1/2 rounded-full bg-rec-500" />
        </span>
        {suffix && <span className="ml-[0.04em]">{suffix}</span>}
      </span>
    </>
  );
}
