import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { ArrowDown, ArrowUpRight, Volume2, VolumeX } from 'lucide-react';
import { CONTACT_ANCHOR } from '@/lib/constants';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { useScrollProgress } from '@/hooks/useScrollProgress';

/*
 * Abertura: "um quadro só, do roteiro ao vídeo".
 *
 * 1. Página em branco: o logo gigante, com o vídeo preso dentro do visor [ia], e o roteiro sendo digitado.
 * 2. Ao rolar, a câmera entra pelo visor: o quadro cresce até virar o vídeo, e o roteiro vira legenda falada.
 * 3. O título se acende palavra por palavra.
 * 4. O quadro encolhe para um monitor no canto e, no desktop, viaja até o player da seção Formatos.
 */

const VIDEO = '/videos/hero-take-ia.mp4';
const POSTER = '/videos/hero-take-ia.jpg';
const SCRIPT_LINE = 'Oi! Eu não existo, mas este vídeo existe.';

// O que a avatar fala no vídeo, em blocos de legenda.
const CAPTION_CHUNKS = ['Oi! Eu não existo,', 'mas este vídeo existe.', 'A Takeia escreveu o roteiro,', 'e eu fiquei pronta', 'em um só take.'];
const SPEECH_START = 0.25;
const SPEECH_TAIL = 0.35;

const TITLE = [
  { text: 'Do roteiro ao vídeo pronto,', accent: false },
  { text: 'em um só take.', accent: true },
];
const TITLE_WORDS = TITLE.flatMap((line, l) => line.text.split(' ').map((w) => ({ w, l, accent: line.accent })));

// O que vem em cada entrega: aparece quando o quadro vai para o canto.
const PROMISES = ['Vídeos sob medida', 'Roteiro incluído', 'Legendas e formatos por canal', 'Pronto em 48 a 72 horas'];

type Box = { x: number; y: number; w: number; h: number };
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const step = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: Box, b: Box, t: number): Box => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) });
const place = (el: HTMLElement, r: Box) => {
  el.style.left = `${r.x}px`;
  el.style.top = `${r.y}px`;
  el.style.width = `${r.w}px`;
  el.style.height = `${r.h}px`;
};

// Momento em que o quadro termina de ir para o canto.
const DOCKED = 0.96;
// Com "reduzir movimento", a abertura aparece parada neste ponto do roteiro.
const STILL = 0.76;

/** Onde o quadro estaciona no canto da tela. */
function dockBox(W: number, H: number, desktop: boolean): Box {
  const w = desktop ? 170 : 104;
  const h = (w * 16) / 9;
  return { x: W - w - (desktop ? 40 : 16), y: H - h - (desktop ? 40 : 20), w, h };
}

export default function Opening() {
  const reduced = usePrefersReducedMotion();
  const stickyRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLSpanElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const travelerRef = useRef<HTMLDivElement>(null);
  const travelerVideoRef = useRef<HTMLVideoElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [muted, setMuted] = useState(true);
  const [typed, setTyped] = useState(reduced ? SCRIPT_LINE.length : 0);

  // Posiciona tudo a partir do progresso da rolagem (0 a 1).
  const apply = useCallback(
    (p: number, stage: HTMLDivElement) => {
      const sticky = stickyRef.current;
      const box = boxRef.current;
      const frame = frameRef.current;
      if (!sticky || !box || !frame) return;

      const s = sticky.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      const W = s.width;
      const H = s.height;
      const desktop = W >= 1024;
      const em = b.width / 1.63;

      // Três posições do quadro: dentro do visor do logo, aberto, e no canto.
      const inLogo: Box = { x: b.left - s.left, y: b.top - s.top, w: b.width, h: b.height };
      let open: Box;
      if (desktop) {
        const h = Math.min(H - 150, 780);
        const w = (h * 9) / 16;
        open = { x: W / 2 + Math.min(W * 0.44, 592) - w, y: (H - h) / 2 + 26, w, h };
      } else {
        open = { x: 0, y: 0, w: W, h: H };
      }

      const o = ease(step(p, 0.06, 0.42));
      const d = ease(step(p, 0.82, DOCKED));
      place(frame, mix(mix(inLogo, open, o), dockBox(W, H, desktop), d));

      const f = frame.style;
      f.borderRadius = `${lerp(lerp(0, desktop ? 28 : 0, o), 16, d)}px`;
      f.pointerEvents = o > 0.9 && d < 0.1 ? 'auto' : 'none';
      // No desktop, depois de estacionar, quem aparece é o quadro viajante (fixo na tela).
      f.opacity = desktop && !reduced && p >= DOCKED ? '0' : '1';
      // Cantos do visor: grossos e cinza como no logo, finos e claros quando viram moldura de vídeo.
      f.setProperty('--cl', `${lerp(lerp(em * 0.36, 22, o), 12, d)}px`);
      f.setProperty('--ct', `${lerp(Math.max(3, em * 0.068), 2, o)}px`);
      f.setProperty('--ci', `${lerp(lerp(0, 14, o), 8, d)}px`);
      const g = (a: number, c: number) => Math.round(lerp(a, c, o));
      f.setProperty('--cc', `rgba(${g(128, 243)}, ${g(126, 239)}, ${g(123, 230)}, ${lerp(1, 0.75, o)})`);

      const set = (k: string, v: number) => stage.style.setProperty(k, v.toFixed(4));
      set('--hint', step(p, 0, 0.05));
      set('--take', ease(step(p, 0.06, 0.24)));
      set('--ia', ease(step(p, 0.07, 0.2)));
      set('--script', ease(step(p, 0.06, 0.22)));
      set('--dim', step(p, 0.06, 0.3));
      set('--amb', step(p, 0.2, 0.42));
      set('--ui', step(p, 0.32, 0.42));
      set('--head', step(p, 0.36, 0.44));
      set('--sub', ease(step(p, 0.62, 0.72)));
      set('--out', d);
      set('--next', step(p, 0.86, 0.99));
      // O menu só mostra o logo pequeno depois que o grande virou vídeo.
      document.documentElement.style.setProperty('--hero-ui', step(p, 0.32, 0.42).toFixed(3));
      // O véu escuro do menu só entra quando a abertura está saindo da tela.
      document.documentElement.style.setProperty('--hero-veil', step(p, 0.9, 1).toFixed(3));

      // Título: cada palavra acende conforme a rolagem passa por ela.
      const lit = step(p, 0.42, 0.64) * (TITLE_WORDS.length + 1);
      wordRefs.current.forEach((el, i) => {
        if (el) el.style.opacity = String(0.16 + 0.84 * clamp(lit - i));
      });
    },
    [reduced]
  );

  const stageRef = useScrollProgress<HTMLDivElement>((rect, vh) => -rect.top / (rect.height - vh), apply, !reduced);

  // Sem animação: a abertura fica parada no quadro em que tudo já apareceu.
  useEffect(() => {
    if (!reduced) return;
    const run = () => stageRef.current && apply(STILL, stageRef.current);
    // O fundo atrás do menu, que na versão animada aparece no fim da abertura, aqui entra assim que a página rola.
    const veil = () => {
      const vh = window.innerHeight;
      document.documentElement.style.setProperty('--hero-veil', step(window.scrollY, vh * 0.3, vh * 0.8).toFixed(3));
    };
    const onResize = () => {
      run();
      veil();
    };
    onResize();
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', veil, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', veil);
    };
  }, [reduced, apply, stageRef]);

  // Quadro viajante (desktop): sai do canto e pousa no player da seção Formatos.
  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const stage = stageRef.current;
      const sticky = stickyRef.current;
      const el = travelerRef.current;
      if (!stage || !sticky || !el) return;
      const vw = sticky.clientWidth;
      const vh = sticky.clientHeight;
      const rect = stage.getBoundingClientRect();
      const p = -rect.top / (rect.height - vh);
      const slot = document.querySelector<HTMLElement>('[data-frame-slot]');
      if (vw < 1024 || p < DOCKED || !slot) {
        el.style.opacity = '0';
        return;
      }
      const sr = slot.getBoundingClientRect();
      // t vai de 0 (o player apontou embaixo da tela) a 1 (o quadro pousou nele).
      const t = ease(clamp((vh * 0.96 - sr.top) / (vh * 0.52)));
      place(el, mix(dockBox(vw, vh, true), { x: sr.left, y: sr.top, w: sr.width, h: sr.height }, t));
      el.style.opacity = String(1 - step(t, 0.86, 1));
      el.style.setProperty('--ci', `${lerp(8, 12, t)}px`);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [reduced, stageRef]);

  // O roteiro é digitado ao abrir a página.
  useEffect(() => {
    if (reduced) return;
    let i = 0;
    let id = 0;
    const start = window.setTimeout(() => {
      id = window.setInterval(() => {
        i += 1;
        setTyped(i);
        if (i >= SCRIPT_LINE.length) window.clearInterval(id);
      }, 42);
    }, 700);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(id);
    };
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;
    videoRef.current?.play().catch(() => undefined);
    travelerVideoRef.current?.play().catch(() => undefined);
  }, [reduced]);

  // Se o som estiver ligado e a abertura sair da tela, o vídeo volta a ficar mudo.
  useEffect(() => {
    const sticky = stickyRef.current;
    if (!sticky || muted || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && videoRef.current) {
        videoRef.current.muted = true;
        setMuted(true);
      }
    });
    observer.observe(sticky);
    return () => observer.disconnect();
  }, [muted]);

  function toggleSound() {
    const v = videoRef.current;
    if (!v) return;
    if (muted) {
      v.currentTime = 0;
      v.muted = false;
      v.play().catch(() => undefined);
    } else {
      v.muted = true;
    }
    setMuted(!muted);
  }

  return (
    <section id="inicio" aria-label="Abertura">
      <div ref={stageRef} className="op-stage relative" style={{ height: reduced ? '100svh' : '460vh' }}>
        <div ref={stickyRef} className="sticky top-0 h-[100svh] overflow-hidden">
          {/* Luz ambiente: o quadro do vídeo, desfocado. */}
          <div
            aria-hidden="true"
            className="op-ambient pointer-events-none absolute inset-0 bg-cover bg-center blur-[70px] saturate-150"
            style={{ backgroundImage: `url(${POSTER})` }}
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink-950/80 via-ink-950/40 to-ink-950/10" />

          {/* 1. Página em branco: logo gigante e roteiro. */}
          <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-[5svh]" aria-hidden="true">
            <div className="op-lockup flex items-center gap-[0.26em] font-display font-semibold text-paper">
              <span className="op-take">take</span>
              <span ref={boxRef} className="op-box relative grid place-items-center">
                <span className="op-ia flex">
                  <span className="relative">
                    ı<span className="op-rec absolute rounded-full bg-rec-500" />
                  </span>
                  a
                </span>
              </span>
            </div>

            <div className="op-script w-[min(34rem,86vw)] font-mono text-stone-400">
              <p className="flex justify-between text-[10px] uppercase tracking-[0.2em] text-stone-500 sm:text-[11px]">
                <span>Roteiro · cena 01</span>
                <span>Apresentadora</span>
              </p>
              <p className="mt-3 min-h-[3.2em] border-l-2 border-rec-500 pl-4 text-[15px] leading-relaxed text-paper sm:text-lg">
                {SCRIPT_LINE.slice(0, typed)}
                <span className="op-caret ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[0.2em] bg-rec-500" />
              </p>
            </div>
          </div>

          <p className="op-hint pointer-events-none absolute inset-x-0 bottom-7 z-20 flex items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-stone-400">
            Role para dirigir <ArrowDown className="h-3.5 w-3.5" />
          </p>

          {/* 2. O quadro: sai do visor do logo e vira o vídeo. */}
          <div ref={frameRef} className="op-frame absolute z-10 overflow-hidden bg-black" style={{ left: '50%', top: '50%', width: 0, height: 0 }}>
            <video
              ref={videoRef}
              className="absolute inset-0 h-full w-full object-cover [object-position:50%_32%]"
              src={VIDEO}
              poster={POSTER}
              muted
              loop
              playsInline
              autoPlay={!reduced}
              preload="auto"
              aria-label="Avatar criado com IA dizendo: Oi! Eu não existo, mas este vídeo existe. A Takeia escreveu o roteiro, e eu fiquei pronta em um só take."
            />
            <div className="op-dim pointer-events-none absolute inset-0 bg-ink-950" />
            <div className="op-frame-ui pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/60 to-transparent" />
            <div className="op-frame-ui pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/75 to-transparent lg:h-1/3" />

            <span className="op-corner tl" />
            <span className="op-corner tr" />
            <span className="op-corner bl" />
            <span className="op-corner br" />

            <div className="op-frame-ui absolute inset-x-0 top-0 flex items-center justify-between px-8 pt-9 font-mono text-[10px] uppercase tracking-wider text-paper/85 max-lg:px-5 max-lg:pt-20">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 animate-blink rounded-full bg-rec-500" />
                Rec · take 01
              </span>
              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={!muted}
                className="flex items-center gap-1.5 rounded-full border border-white/20 bg-black/45 px-3 py-1.5 text-paper backdrop-blur transition-colors hover:border-white/50"
              >
                {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                {muted ? 'Ouvir' : 'Som ligado'}
              </button>
            </div>

            <div className="op-frame-ui">
              <Captions videoRef={videoRef} />
            </div>
          </div>
          {/* Brilho quente em volta do quadro aberto. */}
          <div aria-hidden="true" className="op-frame-glow pointer-events-none absolute right-[4%] top-1/2 z-0 hidden h-[70svh] w-[40vw] -translate-y-1/2 rounded-full bg-rec-500/20 blur-[120px] lg:block" />

          {/* 3. Título, que acende palavra por palavra. */}
          <div className="op-headline absolute inset-x-0 bottom-0 z-30 px-5 pb-10 sm:px-8 lg:inset-y-0 lg:flex lg:items-center lg:px-12 lg:pb-0">
            <div className="mx-auto w-full max-w-7xl">
              <div className="max-w-[40rem]">
                <h1 className="font-display text-[2.6rem] font-semibold leading-[0.98] tracking-[-0.035em] text-paper sm:text-6xl lg:text-[5.25rem]">
                  {TITLE_WORDS.map((x, i) => (
                    <span key={i}>
                      {i > 0 && x.l !== TITLE_WORDS[i - 1].l && <br />}
                      <span
                        ref={(el) => {
                          wordRefs.current[i] = el;
                        }}
                        className={x.accent ? 'font-serif font-normal italic tracking-[-0.01em] text-rec-400' : ''}
                        style={{ opacity: 0.16 }}
                      >
                        {x.w}
                      </span>{' '}
                    </span>
                  ))}
                </h1>
                <div className="op-sub">
                  <p className="mt-6 max-w-md text-base leading-relaxed text-stone-300 sm:text-lg">
                    Você aprova o roteiro. A gente produz com IA e entrega o vídeo pronto para publicar.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <a href={CONTACT_ANCHOR} className="btn-primary px-7">
                      Pedir diagnóstico <ArrowUpRight className="h-4 w-4" />
                    </a>
                    <a href="#formatos" className="btn-secondary px-7">
                      Ver formatos
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4. O quadro foi para o canto: o que vem em cada entrega. */}
          <div className="op-next pointer-events-none absolute inset-0 z-30 flex items-center px-5 sm:px-8 lg:px-12">
            <div className="mx-auto w-full max-w-7xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-stone-400">Em cada entrega</p>
              <ul className="mt-6 space-y-2 font-display text-[2rem] font-semibold leading-[1.08] tracking-[-0.03em] text-paper sm:text-5xl lg:text-6xl">
                {PROMISES.map((line, i) => (
                  <li key={line} className="op-promise max-w-[16ch] lg:max-w-none" style={{ '--i': i } as CSSProperties}>
                    {line}
                    {i === PROMISES.length - 1 && <span className="text-rec-500">.</span>}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Quadro viajante: o mesmo vídeo, fixo na tela, a caminho da próxima seção (só no desktop). */}
      <div
        ref={travelerRef}
        aria-hidden="true"
        className="op-frame pointer-events-none fixed z-40 overflow-hidden rounded-2xl bg-black shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)]"
        style={{ left: 0, top: 0, width: 0, height: 0, opacity: 0, '--cl': '12px', '--ct': '2px', '--ci': '8px', '--cc': 'rgba(243,239,230,0.75)' } as CSSProperties}
      >
        <video ref={travelerVideoRef} className="absolute inset-0 h-full w-full object-cover [object-position:50%_32%]" src={VIDEO} muted loop playsInline preload="auto" />
        <span className="op-corner tl" />
        <span className="op-corner tr" />
        <span className="op-corner bl" />
        <span className="op-corner br" />
      </div>
    </section>
  );
}

/** Legenda estilo Reels, palavra a palavra, acompanhando a fala do vídeo. */
function Captions({ videoRef }: { videoRef: RefObject<HTMLVideoElement> }) {
  const [spoken, setSpoken] = useState(-1);
  const [duration, setDuration] = useState(7.3);

  const timings = useMemo(() => {
    const words = CAPTION_CHUNKS.flatMap((chunk, c) => chunk.split(' ').map((w) => ({ w, c })));
    const total = words.reduce((n, x) => n + x.w.length + 1, 0);
    const span = Math.max(duration - SPEECH_START - SPEECH_TAIL, 1);
    let acc = 0;
    return words.map((x) => {
      const start = SPEECH_START + (acc / total) * span;
      acc += x.w.length + 1;
      return { ...x, start };
    });
  }, [duration]);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const v = videoRef.current;
      if (v) {
        if (v.duration && Math.abs(v.duration - duration) > 0.05) setDuration(v.duration);
        const index = timings.reduce((last, x, i) => (v.currentTime >= x.start ? i : last), -1);
        setSpoken((prev) => (prev === index ? prev : index));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [videoRef, timings, duration]);

  const chunk = spoken >= 0 ? timings[spoken].c : 0;
  return (
    <p
      aria-hidden="true"
      className="absolute inset-x-6 bottom-[57%] text-center font-display text-2xl font-semibold leading-tight tracking-tight text-paper/45 [text-shadow:0_2px_12px_rgba(0,0,0,0.7)] lg:bottom-[20%] lg:text-[1.6rem]"
    >
      {timings.map((x, i) =>
        x.c === chunk ? (
          <span key={i} className={i === spoken ? 'rounded bg-rec-500 px-1 text-white' : i < spoken ? 'text-paper' : ''}>
            {x.w}{' '}
          </span>
        ) : null
      )}
    </p>
  );
}
