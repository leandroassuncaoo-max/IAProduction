import { useRef, useState, type CSSProperties } from 'react';
import { WORKS } from '@/lib/constants';
import SectionHeading from '@/components/SectionHeading';
import { useInViewVideo } from '@/hooks/useInViewVideo';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { useScrollProgress } from '@/hooks/useScrollProgress';

type Work = (typeof WORKS)[number];

// No desktop, as colunas 3,16fr/1fr deixam o 16:9 e o 9:16 da segunda linha com a mesma altura.
// No celular, todos ficam mais altos para o texto caber sobre o vídeo.
const LAYOUT = [
  'lg:col-span-2 aspect-[4/3] sm:aspect-video lg:aspect-[21/9]',
  'aspect-[4/3] sm:aspect-video',
  'aspect-[4/5] sm:aspect-video lg:aspect-[9/16]',
];

const INTRO =
  'Sem câmera, sem estúdio e sem banco de imagens. Cada cena saiu de um texto escrito por nós, como as que entram nos vídeos dos clientes.';

const NOTE =
  'Demonstrações feitas pela Takeia. Cada cena saiu de um texto escrito por nós, do mesmo jeito que fazemos nos vídeos dos clientes.';

const TITLE = (
  <>
    Nenhuma destas cenas foi <span className="accent-serif">filmada.</span>
  </>
);

/** Cada trabalho vira um take; a proporção do quadro vem do formato (ex.: "21:9"). */
const TAKES = WORKS.map((w, i) => {
  const [a, b] = w.specs[0].split(':').map(Number);
  return { ...w, take: String(i + 1).padStart(2, '0'), ratio: a / b };
});
const RUNTIME = TAKES.length * 5; // segundos

export default function Works() {
  const reduced = usePrefersReducedMotion();

  // Com "reduzir movimento", a seção volta ao layout estático original.
  if (reduced) {
    return (
      <section id="trabalhos" className="section-py relative">
        <div className="container-px">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading scene="02" label="Trabalhos" title={TITLE} intro={INTRO} />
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

  return (
    <section id="trabalhos" className="relative pb-12 sm:pb-16">
      <EditingRoom />
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Sala de edição: um quadro só, que muda de formato a cada take        */
/* ------------------------------------------------------------------ */

type Box = { x: number; y: number; w: number; h: number };

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** 0 → 1 entre `a` e `b` do progresso. */
const step = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: Box, b: Box, t: number): Box => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  w: lerp(a.w, b.w, t),
  h: lerp(a.h, b.h, t),
});
/** Maior quadro com a proporção `ratio` que cabe em `slot`, centralizado. */
const fit = (slot: Box, ratio: number): Box => {
  const w = Math.min(slot.w, slot.h * ratio);
  const h = w / ratio;
  return { x: slot.x + (slot.w - w) / 2, y: slot.y + (slot.h - h) / 2, w, h };
};

const pad = (n: number) => String(n).padStart(2, '0');
const timecode = (s: number) => `00:00:${pad(Math.floor(s))}:${pad(Math.floor((s % 1) * 24))}`;

// Roteiro do scroll (progresso de 0 a 1 dentro do palco).
const OPEN: [number, number] = [0, 0.16]; // o visor pequeno abre até a tela cheia
const PULL: [number, number] = [0.24, 0.36]; // a câmera recua e revela a mesa de edição
const UI: [number, number] = [0.28, 0.38]; // ficha e linha do tempo aparecem
const MORPH: [number, number][] = [
  [0.48, 0.58], // 21:9 → 16:9
  [0.7, 0.8], // 16:9 → 9:16
];
const FADE: [number, number][] = [
  [0.5, 0.56],
  [0.72, 0.78],
];
const CUT = [0.53, 0.75]; // onde o take ativo muda
const HOLD = [0.42, 0.64, 0.9]; // onde cada take fica parado (para os atalhos da linha do tempo)

/** Posição da agulha na linha do tempo (0 a 1), um terço por take. */
const playhead = (p: number) => {
  if (p < 0.26) return 0;
  if (p < CUT[0]) return lerp(0, 1 / 3, step(p, 0.26, CUT[0]));
  if (p < CUT[1]) return lerp(1 / 3, 2 / 3, step(p, CUT[0], CUT[1]));
  return lerp(2 / 3, 1, step(p, CUT[1], 1));
};

/**
 * A abertura que já existia (visor pequeno que abre até a tela cheia) continua no mesmo palco:
 * depois dela a câmera recua, aparece a mesa de edição e o MESMO quadro muda de formato a cada take,
 * 21:9, 16:9 e 9:16, enquanto a agulha anda pela linha do tempo.
 * Variáveis CSS: --e (abertura), --u (interface de edição), --ph (agulha).
 */
function EditingRoom() {
  const [active, setActive] = useState(0);
  const [editing, setEditing] = useState(false);
  const stickyRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const tcRef = useRef<HTMLSpanElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);

  const stageRef = useScrollProgress<HTMLDivElement>(
    (rect, vh) => -rect.top / (rect.height - vh),
    (p, el) => {
      const sticky = stickyRef.current;
      const slot = slotRef.current;
      const frame = frameRef.current;
      if (!sticky || !slot || !frame) return;

      const W = sticky.clientWidth;
      const H = sticky.clientHeight;
      const base = sticky.getBoundingClientRect();
      const r = slot.getBoundingClientRect();
      const slotBox = { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height };
      const full = { x: 0, y: 0, w: W, h: H };

      const e = ease(step(p, ...OPEN));
      const pull = ease(step(p, ...PULL));
      const ph = playhead(p);
      el.style.setProperty('--e', e.toFixed(4));
      el.style.setProperty('--u', ease(step(p, ...UI)).toFixed(4));
      el.style.setProperty('--ph', ph.toFixed(4));
      if (tcRef.current) tcRef.current.textContent = timecode(ph * RUNTIME);

      // Abertura: o quadro ocupa a tela e um recorte se abre a partir do visor pequeno.
      // Depois: o quadro encolhe até a mesa e muda de proporção a cada take.
      let box: Box = full;
      let clip = 'none';
      if (pull <= 0) {
        const w0 = Math.min(640, W * 0.84, ((H - 320) * 16) / 9);
        const h0 = (w0 * 9) / 16;
        if (e < 1) {
          clip = `inset(${((H - h0) / 2) * (1 - e)}px ${((W - w0) / 2) * (1 - e)}px round ${24 * (1 - e)}px)`;
        }
      } else {
        const [r1, r2, r3] = TAKES.map((t) => fit(slotBox, t.ratio));
        const target = mix(mix(r1, r2, ease(step(p, ...MORPH[0]))), r3, ease(step(p, ...MORPH[1])));
        box = mix(full, target, pull);
      }
      const s = frame.style;
      s.left = `${box.x}px`;
      s.top = `${box.y}px`;
      s.width = `${box.w}px`;
      s.height = `${box.h}px`;
      s.borderRadius = `${20 * pull}px`;
      s.clipPath = clip;
      if (mediaRef.current) mediaRef.current.style.transform = `scale(${1.14 - 0.14 * e})`;

      // Troca de take em fusão; só toca o que está aparecendo e o palco estiver na tela.
      const f1 = step(p, ...FADE[0]);
      const f2 = step(p, ...FADE[1]);
      const opacity = [1 - f1, f1 * (1 - f2), f2];
      const stage = el.getBoundingClientRect();
      const onScreen = stage.bottom > 0 && stage.top < window.innerHeight;
      videos.current.forEach((v, i) => {
        if (!v) return;
        v.style.opacity = String(opacity[i]);
        const play = onScreen && opacity[i] > 0.01;
        if (play && v.paused) v.play().catch(() => undefined);
        else if (!play && !v.paused) v.pause();
      });

      setActive(p < CUT[0] ? 0 : p < CUT[1] ? 1 : 2);
      setEditing(p >= UI[0] + 0.04);
    }
  );

  const goTo = (i: number) => {
    const el = stageRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - window.innerHeight) * HOLD[i];
    window.scrollTo({ top, behavior: 'smooth' });
  };

  const current = TAKES[active];

  return (
    <div
      ref={stageRef}
      className="reel relative h-[440vh] lg:h-[480vh]"
      style={{ '--e': 0, '--u': 0, '--ph': 0 } as CSSProperties}
    >
      <div ref={stickyRef} className="sticky top-0 h-[100svh] overflow-hidden">
        {/* O quadro: um só, do começo ao fim. */}
        <div
          ref={frameRef}
          className="works-frame absolute overflow-hidden bg-black shadow-[0_40px_120px_-40px_rgba(255,77,46,0.4)]"
          style={{ left: 0, top: 0, width: '100%', height: '100%' }}
        >
          <div ref={mediaRef} className="absolute inset-0 will-change-transform">
            {TAKES.map((t, i) => (
              <video
                key={t.src}
                ref={(v) => {
                  videos.current[i] = v;
                }}
                className="absolute inset-0 h-full w-full object-cover"
                style={{ opacity: i === 0 ? 1 : 0 }}
                src={t.src}
                muted
                loop
                playsInline
                preload="metadata"
                aria-label={`Take ${t.take}, ${t.title}: cena gerada com IA`}
              />
            ))}
          </div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/50 via-transparent to-ink-950/30" />

          {/* Visor da mesa de edição: cantos, REC e o formato do take. */}
          <div className="works-ui-fade viewfinder pointer-events-none absolute inset-0" aria-hidden="true">
            <span className="vf-b" />
            <span className="absolute left-5 top-5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-paper/85">
              <span className="h-1.5 w-1.5 animate-blink rounded-full bg-rec-500" />
              Rec · Take {current.take}
            </span>
            <span className="absolute right-5 top-5 font-mono text-[10px] uppercase tracking-wider text-paper/70">
              {current.specs[0]}
            </span>
          </div>
        </div>

        {/* Abertura: visor pequeno e título em duas metades (iguais à versão anterior). */}
        <div className="reel-frame pointer-events-none absolute left-1/2 top-1/2 z-10 viewfinder" aria-hidden="true">
          <span className="vf-b" />
          <span className="absolute left-5 top-5 z-30 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-paper/85">
            <span className="h-1.5 w-1.5 animate-blink rounded-full bg-rec-500" />
            Rec
          </span>
          <span className="absolute right-5 top-5 z-30 font-mono text-[10px] uppercase tracking-wider text-paper/70">
            {TAKES[0].specs[0]}
          </span>
        </div>
        <div className="pointer-events-none absolute inset-0 z-10 text-center">
          <div className="reel-top flex flex-col items-center px-5">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              Cena 02
              <span className="text-stone-600">/</span>
              Trabalhos
            </span>
            <h2 className="sr-only">Nenhuma destas cenas foi filmada.</h2>
            <p className="heading-lg mt-5" aria-hidden="true">
              Nenhuma destas
            </p>
          </div>
          <div className="reel-bottom flex flex-col items-center px-5">
            <p className="heading-lg" aria-hidden="true">
              cenas foi <span className="accent-serif text-rec-400">filmada.</span>
            </p>
            <span className="mt-6 font-mono text-[10px] uppercase tracking-[0.2em] text-stone-500">Role para abrir o quadro</span>
          </div>
        </div>

        {/* Mesa de edição: ficha do take ao lado do quadro e linha do tempo embaixo. */}
        <div
          className={`works-ui absolute inset-0 z-20 flex flex-col pb-5 pt-[5.25rem] sm:pb-8 lg:pb-10 lg:pt-28 ${
            editing ? '' : 'pointer-events-none'
          }`}
          aria-hidden={!editing}
        >
          <div className="container-px flex min-h-0 flex-1 flex-col">
            <div className="flex min-h-0 flex-1 flex-col gap-5 lg:grid lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] lg:gap-14">
              {/* Espaço reservado: o quadro se encaixa aqui (medido pelo JavaScript). */}
              <div ref={slotRef} className="min-h-0 flex-1 lg:order-2" />

              <div className="lg:order-1 lg:self-center">
                <span className="eyebrow hidden lg:inline-flex">
                  <span className="eyebrow-dot" />
                  Cena 02
                  <span className="text-stone-600">/</span>
                  Trabalhos
                </span>
                <div className="grid lg:mt-8">
                  {TAKES.map((t, i) => (
                    <div
                      key={t.title}
                      className={`transition-all duration-500 [grid-area:1/1] ${
                        i === active ? 'opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
                      }`}
                      aria-hidden={i !== active}
                    >
                      <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em]">
                        <span className="text-stone-500">
                          Take {t.take} / {pad(TAKES.length)}
                        </span>
                        <span className="text-rec-400">{t.category}</span>
                      </div>
                      <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight text-paper sm:text-3xl lg:text-4xl">
                        {t.title}
                      </h3>
                      <p className="mt-2 text-[15px] leading-relaxed text-stone-400 lg:mt-3 lg:text-base">{t.goal}</p>
                      <ul className="mt-5 hidden flex-wrap gap-1.5 lg:flex">
                        {t.specs.map((s) => (
                          <li key={s} className="chip">
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <p className="mt-10 hidden border-t border-white/[0.08] pt-6 text-sm leading-relaxed text-stone-500 lg:block">
                  {NOTE}
                </p>
              </div>
            </div>

            {/* Linha do tempo: um clipe por take, agulha que anda com o scroll e timecode. */}
            <div className="mt-5 flex items-center gap-4 lg:mt-8">
              <span ref={tcRef} className="hidden w-[6.75rem] shrink-0 font-mono text-[11px] tabular-nums text-stone-300 sm:block">
                00:00:00:00
              </span>
              <div className="relative flex-1">
                <div className="flex gap-1.5">
                  {TAKES.map((t, i) => (
                    <button
                      key={t.title}
                      type="button"
                      onClick={() => goTo(i)}
                      tabIndex={editing ? 0 : -1}
                      aria-label={`Ir para o take ${t.take}: ${t.title}`}
                      aria-current={i === active ? 'step' : undefined}
                      className={`works-clip relative h-11 flex-1 overflow-hidden rounded-lg border px-3 text-left transition-colors duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-rec-400 ${
                        i === active
                          ? 'border-white/25 bg-ink-800'
                          : i < active
                            ? 'border-white/10 bg-ink-900 hover:border-white/20'
                            : 'border-white/[0.06] bg-ink-900/60 hover:border-white/20'
                      }`}
                    >
                      <span className="relative flex h-full items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider">
                        <span className={i === active ? 'text-paper' : 'text-stone-500'}>Take {t.take}</span>
                        <span className="hidden truncate text-stone-500 md:inline">{t.category}</span>
                        <span className={i === active ? 'text-rec-400' : 'text-stone-600'}>{t.specs[0]}</span>
                      </span>
                    </button>
                  ))}
                </div>
                <span
                  className="works-head pointer-events-none absolute -bottom-1.5 -top-1.5 w-0.5 -translate-x-1/2 rounded-full bg-rec-500"
                  aria-hidden="true"
                >
                  <span className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-rec-500 shadow-[0_0_14px_2px_rgba(255,77,46,0.6)]" />
                </span>
              </div>
              <span className="hidden shrink-0 font-mono text-[11px] tabular-nums text-stone-500 sm:block">
                {timecode(RUNTIME)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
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
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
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
