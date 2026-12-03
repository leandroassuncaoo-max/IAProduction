import { useState, type CSSProperties } from 'react';
import { STEPS } from '@/lib/constants';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { useScrollProgress } from '@/hooks/useScrollProgress';

const DESKTOP = '(min-width: 1024px)';

/**
 * Os quatro takes do processo. Conforme a pessoa rola, a linha se preenche
 * (metade "gente" em papel, metade "IA" em vermelho) e cada take acende ao ser alcançado.
 * No desktop a linha é horizontal; no celular, vertical à esquerda.
 */
export default function Timeline() {
  const reduced = usePrefersReducedMotion();
  const [reached, setReached] = useState(reduced ? STEPS.length : 0);

  const ref = useScrollProgress<HTMLOListElement>(
    (rect, vh) =>
      window.matchMedia(DESKTOP).matches
        ? (vh * 0.85 - rect.top) / (vh * 0.5) // horizontal: enche enquanto a linha sobe pela tela
        : (vh * 0.6 - rect.top) / rect.height, // vertical: a ponta acompanha 60% da altura da tela
    (p, el) => {
      el.style.setProperty('--tp', p.toFixed(4));
      setReached(p <= 0 ? 0 : Math.min(STEPS.length, Math.floor(p * STEPS.length + 0.05) + 1));
    },
    !reduced
  );

  return (
    <ol
      ref={ref}
      className="timeline relative mt-20 grid gap-12 pl-10 lg:grid-cols-4 lg:gap-6 lg:pl-0"
      style={{ '--tp': reduced ? 1 : 0 } as CSSProperties}
    >
      {/* Trilho apagado + trilho preenchido + cabeça de leitura. */}
      <span className="pointer-events-none absolute bottom-2 left-[7px] top-2 w-px bg-white/10 lg:hidden" aria-hidden="true" />
      <span className="timeline-fill-y pointer-events-none absolute bottom-2 left-[6.5px] top-2 w-[2px] lg:hidden" aria-hidden="true" />
      <span className="pointer-events-none absolute left-0 right-0 top-[7px] hidden h-px bg-white/10 lg:block" aria-hidden="true" />
      <span className="timeline-fill-x pointer-events-none absolute left-0 right-0 top-[6.5px] hidden h-[2px] lg:block" aria-hidden="true" />
      <span className="timeline-head pointer-events-none absolute z-20 h-2.5 w-2.5 rounded-full bg-rec-500" aria-hidden="true" />

      {STEPS.map((step, i) => {
        const human = step.by === 'Gente';
        const on = i < reached;
        return (
          <li key={step.number} className="reveal relative" style={{ transitionDelay: `${i * 90}ms` }}>
            <span
              className={`absolute -left-10 top-1 z-10 block h-[15px] w-[15px] rounded-full border-2 transition-all duration-500 lg:relative lg:left-0 lg:top-0 ${
                !on
                  ? 'border-white/20 bg-ink-900'
                  : human
                    ? 'border-paper bg-ink-900'
                    : 'scale-110 border-rec-500 bg-rec-500 shadow-[0_0_18px_3px_rgba(255,77,46,0.55)]'
              }`}
            />
            <div className={`transition-opacity duration-500 ${on ? 'opacity-100' : 'opacity-35'}`}>
              <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] lg:mt-6">
                <span className="text-stone-500">Take {step.number}</span>
                <span className={human ? 'text-paper' : 'text-rec-400'}>{step.by}</span>
              </div>
              <h3 className="mt-3 font-display text-xl font-semibold tracking-tight text-paper">{step.title}</h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-stone-400">{step.description}</p>
              {step.tools.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {step.tools.map((t) => (
                    <li key={t} className="chip">
                      {t}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
