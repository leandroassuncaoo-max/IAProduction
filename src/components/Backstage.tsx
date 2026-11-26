import { ArrowUpRight } from 'lucide-react';
import { STEPS, STATS, CONTACT_ANCHOR } from '@/lib/constants';
import SectionHeading from '@/components/SectionHeading';
import ToolKit from '@/components/ToolKit';

/** Bastidores: o processo em quatro takes, quem faz cada um e com que ferramenta. */
export default function Backstage() {
  return (
    <section id="bastidores" className="section-py relative overflow-hidden bg-ink-900/50">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="container-px relative">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading
            scene="03"
            label="Bastidores"
            title={
              <>
                Os dois primeiros takes são de <span className="accent-serif text-rec-400">gente.</span>
              </>
            }
            intro="Diagnóstico e roteiro são feitos pela nossa equipe. A IA entra na produção, e alguém revisa tudo antes de chegar até você."
          />
          <a href={CONTACT_ANCHOR} className="reveal btn-light shrink-0 self-start lg:self-auto">
            Começar meu diagnóstico
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        <ol className="relative mt-20 grid gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          <span
            className="pointer-events-none absolute left-0 right-0 top-[7px] hidden h-px bg-white/10 lg:block"
            aria-hidden="true"
          />
          {/* Metade da linha é humana (cinza claro), metade tem IA (vermelho) */}
          <span
            className="pointer-events-none absolute left-1/2 right-0 top-[7px] hidden h-px bg-gradient-to-r from-rec-500 to-rec-500/20 lg:block"
            aria-hidden="true"
          />
          {STEPS.map((step, i) => {
            const human = step.by === 'Gente';
            return (
              <li key={step.number} className="reveal relative" style={{ transitionDelay: `${i * 90}ms` }}>
                <span
                  className={`relative z-10 block h-[15px] w-[15px] rounded-full border-2 ${
                    human ? 'border-paper bg-ink-900' : 'border-rec-500 bg-rec-500'
                  }`}
                />
                <div className="mt-6 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em]">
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
              </li>
            );
          })}
        </ol>

        <dl className="reveal mt-20 grid grid-cols-2 gap-y-10 border-y border-white/10 py-12 lg:grid-cols-4">
          {STATS.map((stat, i) => (
            <div
              key={stat.label}
              className={`flex flex-col ${i > 0 ? 'lg:border-l lg:border-white/10 lg:pl-8' : ''} ${i % 2 === 1 ? 'pl-6 lg:pl-8' : ''}`}
            >
              <dt className="order-2 mt-2 max-w-[12rem] text-sm text-stone-400">{stat.label}</dt>
              <dd className="order-1 font-display text-5xl font-semibold tracking-[-0.04em] text-paper sm:text-6xl">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-20">
          <ToolKit />
        </div>
      </div>
    </section>
  );
}
