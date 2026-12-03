import { Check, ArrowUpRight } from 'lucide-react';
import { HIRE_PATHS, CONTACT_ANCHOR } from '@/lib/constants';
import SectionHeading from '@/components/SectionHeading';
import Spotlight from '@/components/Spotlight';
import { trackSpotlight } from '@/lib/spotlight';
import Magnetic from '@/components/Magnetic';

/** Como contratar: dois caminhos, preço sob consulta. */
export default function Hire() {
  return (
    <section id="contratar" className="section-py relative overflow-hidden bg-ink-900/50">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-rec-500/[0.06] blur-[140px]" />

      <div className="container-px relative">
        <SectionHeading
          scene="05"
          label="Contratar"
          align="center"
          title={
            <>
              Dois jeitos de <span className="accent-serif">começar.</span>
            </>
          }
          intro="Cada empresa tem uma demanda diferente. Por isso o preço sai depois de uma conversa, quando a gente entende o volume, os canais e o prazo."
        />

        <div className="mx-auto mt-16 grid max-w-5xl items-stretch gap-4 md:grid-cols-2">
          {HIRE_PATHS.map((path, i) => {
            const hi = i === 1;
            return (
              <div
                key={path.name}
                onPointerMove={trackSpotlight}
                className={`spot reveal relative flex flex-col rounded-3xl p-8 sm:p-10 ${
                  hi
                    ? 'bg-paper text-ink-950 shadow-[0_40px_100px_-30px_rgba(255,77,46,0.45)]'
                    : 'border border-white/[0.08] bg-ink-900'
                }`}
                style={{ transitionDelay: `${i * 80}ms` }}
              >
                <Spotlight size={460} tone={hi ? 'light' : 'dark'} />
                <span className={`font-mono text-[11px] uppercase tracking-[0.2em] ${hi ? 'text-ink-500' : 'text-stone-500'}`}>
                  {path.tag}
                </span>
                <h3 className={`mt-5 font-display text-4xl font-semibold tracking-[-0.03em] ${hi ? 'text-ink-950' : 'text-paper'}`}>
                  {path.name}
                </h3>
                <p className={`mt-3 text-[15px] leading-relaxed ${hi ? 'text-ink-600' : 'text-stone-400'}`}>
                  {path.description}
                </p>

                <div className={`mt-8 border-t pt-6 ${hi ? 'border-ink-950/10' : 'border-white/[0.08]'}`}>
                  <span className={`accent-serif text-3xl ${hi ? 'text-ink-950' : 'text-paper'}`}>Sob consulta</span>
                </div>

                <ul className="mt-6 flex-1 space-y-3.5">
                  {path.features.map((feature) => (
                    <li key={feature} className={`flex items-start gap-3 text-[15px] ${hi ? 'text-ink-700' : 'text-stone-300'}`}>
                      <Check className={`mt-0.5 h-4 w-4 shrink-0 ${hi ? 'text-rec-600' : 'text-rec-400'}`} />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Magnetic className="mt-10 flex" strength={0.12}>
                  <a
                    href={CONTACT_ANCHOR}
                    className={`w-full ${hi ? 'btn bg-ink-950 text-paper hover:bg-ink-800' : 'btn-secondary'}`}
                  >
                    {path.cta}
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </Magnetic>
              </div>
            );
          })}
        </div>

        <p className="reveal mt-12 text-center text-sm text-stone-500">
          Rede de franquias ou muitas unidades? Montamos versões por unidade. O diagnóstico é gratuito e não
          obriga a nada.
        </p>
      </div>
    </section>
  );
}
