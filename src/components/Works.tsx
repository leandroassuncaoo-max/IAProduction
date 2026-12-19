import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { WORKS } from '@/lib/constants';
import SectionHeading from '@/components/SectionHeading';
import { scrollToY } from '@/lib/scroll';
import { useInViewVideo } from '@/hooks/useInViewVideo';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { useNear } from '@/hooks/useNear';

type Work = (typeof WORKS)[number];

const INTRO =
  'Sem câmera, sem estúdio e sem banco de imagens. Cada cena saiu de um texto escrito por nós, como as que entram nos vídeos dos clientes.';

const TITLE = (
  <>
    Nenhuma destas cenas foi <span className="accent-serif text-rec-400">filmada.</span>
  </>
);

/** Cada trabalho com a proporção do seu quadro (ex.: "21:9"). */
const ITEMS = WORKS.map((w, i) => {
  const [a, b] = w.specs[0].split(':').map(Number);
  return { ...w, n: String(i + 1).padStart(2, '0'), ratio: a / b };
});

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export default function Works() {
  const reduced = usePrefersReducedMotion();
  return reduced ? <WorksGrid /> : <WorksStack />;
}

/**
 * Trabalhos em pilha (referência: Music Video Pin Stack, 21st.dev).
 * O palco fica preso na tela; a cada trecho da rolagem um cartão sobe e cobre o anterior,
 * enquanto título, objetivo e ficha trocam em sincronia. Só o cartão de cima toca.
 */
function WorksStack() {
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [slot, setSlot] = useState({ w: 0, h: 0 });
  const slotRef = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const n = ITEMS.length;

  const stageRef = useScrollProgress<HTMLDivElement>(
    (rect, vh) => -rect.top / (rect.height - vh),
    (p) => {
      // seg anda de 0 até n - 0,5: sobra meia etapa parada no último cartão.
      const seg = p * (n - 0.5);
      const enter = ITEMS.map((_, i) => (i === 0 ? 1 : ease(clamp((seg - (i - 0.75)) / 0.75))));
      let top = 0;
      cards.current.forEach((card, i) => {
        if (!card) return;
        const covered = enter.slice(i + 1).reduce((sum, e) => sum + e, 0);
        card.style.setProperty('--e', enter[i].toFixed(4));
        card.style.setProperty('--c', covered.toFixed(4));
        if (enter[i] > 0.5) top = i;
      });
      setActive(top);
    }
  );

  function goTo(i: number) {
    const el = stageRef.current;
    if (!el) return;
    const span = el.offsetHeight - window.innerHeight;
    scrollToY(el.getBoundingClientRect().top + window.scrollY + (span * (i + 0.12)) / (n - 0.5));
  }

  useEffect(() => {
    const el = slotRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setSlot({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, [stageRef]);

  const near = useNear(stageRef);

  useEffect(() => {
    videos.current.forEach((v, i) => {
      if (!v) return;
      if (i === active && inView) v.play().catch(() => undefined);
      else v.pause();
    });
  }, [active, inView]);

  return (
    <section id="trabalhos" className="relative">
      <div ref={stageRef} className="relative" style={{ height: `${n * 100}vh` }}>
        <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pb-6 pt-[5.25rem] lg:pb-10 lg:pt-28">
          <div className="container-px flex min-h-0 flex-1 flex-col gap-5 lg:grid lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)] lg:gap-14">
            <div className="flex flex-col lg:justify-center">
              <p className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-stone-400">
                <span className="h-1.5 w-1.5 rounded-full bg-rec-500" />
                Trabalhos
              </p>
              <h2 className="mt-3 font-display text-[1.75rem] font-semibold leading-[1.04] tracking-[-0.03em] text-paper sm:text-5xl lg:mt-5 lg:text-[3.25rem]">{TITLE}</h2>
              <p className="mt-4 hidden max-w-md text-base leading-relaxed text-stone-400 lg:block">{INTRO}</p>

              {/* Ficha do cartão de cima: troca junto com a pilha. */}
              <div className="mt-4 grid lg:mt-9 lg:border-t lg:border-white/[0.08] lg:pt-7">
                {ITEMS.map((w, i) => (
                  <div
                    key={w.title}
                    aria-hidden={i !== active}
                    className={`transition-[opacity,transform] duration-500 [grid-area:1/1] ${
                      i === active ? 'opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
                    }`}
                  >
                    <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em]">
                      <span className="text-stone-500">
                        {w.n} / {String(n).padStart(2, '0')}
                      </span>
                      <span className="text-rec-400">{w.category}</span>
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-paper lg:mt-3 lg:text-4xl">{w.title}</h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-stone-400 lg:mt-3 lg:text-base">{w.goal}</p>
                    <ul className="mt-4 hidden flex-wrap gap-1.5 lg:flex">
                      {w.specs.map((s) => (
                        <li key={s} className="chip">
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center gap-2 lg:mt-8">
                {ITEMS.map((w, i) => (
                  <button
                    key={w.title}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Ver ${w.title}`}
                    aria-current={i === active ? 'true' : undefined}
                    className="group grid h-8 place-items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-rec-400"
                  >
                    <span className={`block h-1 rounded-full transition-all duration-500 ${i === active ? 'w-10 bg-rec-500' : 'w-5 bg-white/20 group-hover:bg-white/40'}`} />
                  </button>
                ))}
                <span className="ml-3 font-mono text-[10px] uppercase tracking-wider text-stone-500">Demonstrações da Takeia</span>
              </div>
            </div>

            {/* A pilha. */}
            <div ref={slotRef} className="relative min-h-0 flex-1">
              {ITEMS.map((w, i) => {
                const fw = slot.w ? Math.min(slot.w, (slot.h - 30) * w.ratio) : 0;
                return (
                  <div key={w.title} className="pointer-events-none absolute inset-0 flex items-center justify-center" style={{ zIndex: i + 1 }}>
                    <article
                      ref={(el) => {
                        cards.current[i] = el;
                      }}
                      className="wk-card viewfinder relative overflow-hidden rounded-3xl border border-white/10 bg-ink-800 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.9)]"
                      style={{ width: fw, height: fw / w.ratio, '--e': i === 0 ? 1 : 0, '--c': 0 } as CSSProperties}
                    >
                      <span className="vf-b" />
                      <video
                        ref={(el) => {
                          videos.current[i] = el;
                        }}
                        className="absolute inset-0 h-full w-full object-cover"
                        src={near ? `${w.src}#t=0.1` : undefined}
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        aria-label={`${w.title}: cena gerada com IA`}
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/60 via-transparent to-ink-950/35" />
                      <p className="absolute inset-x-10 top-[17px] z-30 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-paper/85">
                        <span className="flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-rec-500" />
                          Take {w.n}
                        </span>
                        <span>{w.specs[0]}</span>
                      </p>
                    </article>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Com "reduzir movimento": as cenas lado a lado, sem palco preso. */
function WorksGrid() {
  // No desktop, as colunas 3,16fr/1fr deixam o 16:9 e o 9:16 da segunda linha com a mesma altura.
  const layout = ['lg:col-span-2 aspect-[4/3] sm:aspect-video lg:aspect-[21/9]', 'aspect-[4/3] sm:aspect-video', 'aspect-[4/5] sm:aspect-video lg:aspect-[9/16]'];
  return (
    <section id="trabalhos" className="section-py relative">
      <div className="container-px">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading label="Trabalhos" title={TITLE} intro={INTRO} />
          <span className="reveal chip shrink-0">Demonstrações da Takeia</span>
        </div>
        <div className="mt-16 grid gap-4 lg:grid-cols-[3.16fr_1fr]">
          {WORKS.map((work, i) => (
            <WorkCard key={work.title} work={work} layout={layout[i]} />
          ))}
        </div>
      </div>
    </section>
  );
}

function WorkCard({ work, layout }: { work: Work; layout: string }) {
  const ref = useInViewVideo<HTMLVideoElement>();
  return (
    <article className={`reveal relative overflow-hidden rounded-3xl border border-white/[0.08] bg-ink-800 ${layout}`}>
      <video ref={ref} className="absolute inset-0 h-full w-full object-cover" src={work.src} muted loop playsInline preload="metadata" controls aria-label={`${work.title}: cena gerada com IA`} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-950/90 to-transparent p-6 pt-16">
        <h3 className="font-display text-xl font-semibold tracking-tight text-paper sm:text-2xl">{work.title}</h3>
        <p className="mt-1.5 max-w-md text-sm text-stone-300/90">{work.goal}</p>
        <p className="mt-3 font-mono text-[10px] uppercase tracking-wider text-stone-400">{work.specs.join(' · ')}</p>
      </div>
    </article>
  );
}
