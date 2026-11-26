import { WORKS } from '@/lib/constants';
import SectionHeading from '@/components/SectionHeading';
import { useInViewVideo } from '@/hooks/useInViewVideo';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

type Work = (typeof WORKS)[number];

// No desktop, as colunas 3,16fr/1fr deixam o 16:9 e o 9:16 da segunda linha com a mesma altura.
// No celular, todos ficam mais altos para o texto caber sobre o vídeo.
const LAYOUT = [
  'lg:col-span-2 aspect-[4/3] sm:aspect-video lg:aspect-[21/9]',
  'aspect-[4/3] sm:aspect-video',
  'aspect-[4/5] sm:aspect-video lg:aspect-[9/16]',
];

export default function Works() {
  return (
    <section id="trabalhos" className="section-py relative">
      <div className="container-px">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            scene="02"
            label="Trabalhos"
            title={
              <>
                Nenhuma destas cenas foi <span className="accent-serif">filmada.</span>
              </>
            }
            intro="Sem câmera, sem estúdio e sem banco de imagens. Cada cena saiu de um texto escrito por nós, como as que entram nos vídeos dos clientes."
          />
          <span className="reveal chip shrink-0">Demonstrações da Takeia</span>
        </div>

        <div className="mt-16 grid gap-4 lg:grid-cols-[3.16fr_1fr]">
          {WORKS.map((work, i) => (
            <WorkCard key={work.title} work={work} layout={LAYOUT[i]} delay={(i % 3) * 70} />
          ))}
        </div>
      </div>
    </section>
  );
}

function WorkCard({ work, layout, delay }: { work: Work; layout: string; delay: number }) {
  const ref = useInViewVideo<HTMLVideoElement>();
  const reduced = usePrefersReducedMotion();

  return (
    <article
      className={`reveal group relative overflow-hidden rounded-3xl border border-white/[0.08] bg-ink-800 ${layout}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <video
        ref={ref}
        className="absolute inset-0 h-full w-full object-cover"
        src={work.src}
        muted
        loop
        playsInline
        preload="metadata"
        controls={reduced}
        aria-label={`${work.title}: cena gerada com IA`}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/10 to-ink-950/30" />

      <div className="pointer-events-none absolute inset-x-5 top-5 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-paper/80">
        <span className="rounded-full bg-black/45 px-2.5 py-1 backdrop-blur">{work.category}</span>
        <span className="flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 backdrop-blur">
          <span className="h-1.5 w-1.5 animate-blink rounded-full bg-rec-500" />
          {work.specs[0]}
        </span>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-6">
        <h3 className="font-display text-xl font-semibold tracking-tight text-paper sm:text-2xl">{work.title}</h3>
        <p className="mt-1.5 max-w-md text-sm text-stone-300/90">{work.goal}</p>
        <p className="mt-3 font-mono text-[10px] uppercase tracking-wider text-stone-400">
          {work.specs.slice(1).join(' · ')}
        </p>
      </div>
    </article>
  );
}
