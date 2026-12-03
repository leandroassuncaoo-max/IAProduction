import { ArrowUpRight } from 'lucide-react';
import { STATS, CONTACT_ANCHOR } from '@/lib/constants';
import SectionHeading from '@/components/SectionHeading';
import ToolKit from '@/components/ToolKit';
import Timeline from '@/components/Timeline';
import Magnetic from '@/components/Magnetic';
import Odometer from '@/components/Odometer';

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
          <div className="reveal shrink-0 self-start lg:self-auto">
            <Magnetic>
              <a href={CONTACT_ANCHOR} className="btn-light">
                Pedir diagnóstico
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </Magnetic>
          </div>
        </div>

        <Timeline />

        <dl className="reveal mt-20 grid grid-cols-2 gap-y-10 border-y border-white/10 py-12 lg:grid-cols-4">
          {STATS.map((stat, i) => (
            <div
              key={stat.label}
              className={`flex flex-col ${i > 0 ? 'lg:border-l lg:border-white/10 lg:pl-8' : ''} ${i % 2 === 1 ? 'pl-6 lg:pl-8' : ''}`}
            >
              <dt className="order-2 mt-2 max-w-[12rem] text-sm text-stone-400">{stat.label}</dt>
              <dd className="order-1 font-display text-5xl font-semibold tracking-[-0.04em] text-paper sm:text-6xl">
                <Odometer value={stat.value} delay={i * 150} />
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
