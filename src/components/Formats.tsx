import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ArrowDownRight, Volume2, VolumeX } from 'lucide-react';
import { ALSO_MADE, FORMAT_DEMOS, FORMAT_SCRIPT } from '@/lib/constants';
import { scrollToY } from '@/lib/scroll';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { useNear } from '@/hooks/useNear';

/*
 * "Agora, dirija você": um roteiro, três takes.
 *
 * O palco fica preso na tela enquanto a pessoa rola. A rolagem é a agulha da linha do tempo:
 * cada terço é um take do MESMO roteiro, em outro canal. A cada troca, o quadro muda de proporção
 * (9:16, 1:1, 16:9), entra outro apresentador e uma varredura "gera" o take. Clicar num canal ou
 * num clipe da linha do tempo leva a rolagem até aquele take.
 *
 * O quadro tem data-frame-slot: é nele que o quadro viajante da abertura pousa.
 */

const TAKES = FORMAT_DEMOS.map((d, i) => {
  const [a, b] = d.ratio.split(':').map(Number);
  return { ...d, take: String(i + 1).padStart(2, '0'), value: a / b };
});
const WORDS = FORMAT_SCRIPT.split(' ');
// Onde a rolagem para quando a pessoa clica em cada take (fração do palco).
const HOLD = [0.14, 0.5, 0.86];
// A fala começa um pouco depois do início e termina um pouco antes do fim.
const SPEECH_START = 0.2;
const SPEECH_TAIL = 0.35;

const pad = (n: number) => String(n).padStart(2, '0');
const clock = (s: number) => `0:${pad(Math.round(s))}`;

export default function Formats() {
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState(0);
  const [muted, setMuted] = useState(true);
  const [inView, setInView] = useState(false);
  const [rendering, setRendering] = useState(false);
  const [slot, setSlot] = useState({ w: 0, h: 0 });
  const [meta, setMeta] = useState<Record<number, { w: number; h: number; d: number }>>({});
  const [spoken, setSpoken] = useState(-1);
  const slotRef = useRef<HTMLDivElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);

  // A rolagem escolhe o take e move a agulha.
  const stageRef = useScrollProgress<HTMLDivElement>(
    (rect, vh) => -rect.top / (rect.height - vh),
    (p, el) => {
      el.style.setProperty('--ph', p.toFixed(4));
      setActive(p < 1 / 3 ? 0 : p < 2 / 3 ? 1 : 2);
    },
    !reduced
  );

  function goTo(i: number) {
    const el = stageRef.current;
    if (reduced || !el) {
      setActive(i);
      return;
    }
    scrollToY(el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - window.innerHeight) * HOLD[i]);
  }

  // Mede o espaço do palco para encaixar o quadro em cada proporção.
  useEffect(() => {
    const el = slotRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setSlot({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Só toca enquanto o palco está na tela.
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, [stageRef]);

  // Troca de take: o novo começa do zero, os outros param.
  useEffect(() => {
    videos.current.forEach((v, i) => {
      if (!v) return;
      if (i === active && inView && !reduced) {
        v.currentTime = 0;
        v.muted = muted;
        v.play().catch(() => undefined);
      } else {
        v.pause();
      }
    });
    // `muted` fica de fora de propósito: ligar o som não deve reiniciar o vídeo aqui (toggleSound cuida disso).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, inView, reduced]);

  // A varredura que "gera" o take, a cada troca.
  useEffect(() => {
    if (reduced || !inView) return;
    setRendering(true);
    const id = window.setTimeout(() => setRendering(false), 900);
    return () => window.clearTimeout(id);
  }, [active, inView, reduced]);

  // O roteiro acende palavra por palavra, acompanhando a fala do take atual.
  const starts = useMemo(() => {
    const total = WORDS.reduce((n, w) => n + w.length + 1, 0);
    let acc = 0;
    return WORDS.map((w) => {
      const at = acc / total;
      acc += w.length + 1;
      return at;
    });
  }, []);
  useEffect(() => {
    if (!inView || reduced) return;
    let raf = 0;
    const tick = () => {
      const v = videos.current[active];
      if (v && v.duration) {
        const f = (v.currentTime - SPEECH_START) / Math.max(v.duration - SPEECH_START - SPEECH_TAIL, 1);
        const index = starts.reduce((last, at, i) => (f >= at ? i : last), -1);
        setSpoken((prev) => (prev === index ? prev : index));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, inView, reduced, starts]);

  function toggleSound() {
    const v = videos.current[active];
    const next = !muted;
    if (v) {
      v.muted = next;
      if (!next) {
        v.currentTime = 0;
        v.play().catch(() => undefined);
      }
    }
    setMuted(next);
  }

  const near = useNear(stageRef);
  const take = TAKES[active];
  const m = meta[active];
  // Maior quadro com a proporção do take que cabe no palco.
  // Sem animação a seção não fica presa na tela, então a altura do quadro é limitada pela janela.
  const maxH = reduced ? Math.min(slot.h, window.innerHeight * 0.72) : slot.h;
  const fw = slot.w ? Math.min(slot.w, maxH * take.value) : 0;
  const frame: CSSProperties = slot.w ? { width: fw, height: fw / take.value } : { width: '100%', aspectRatio: String(take.value) };

  return (
    <section id="formatos" className="relative">
      <div ref={stageRef} className="relative" style={{ height: reduced ? 'auto' : '320vh', '--ph': 0 } as CSSProperties}>
        <div className={`flex flex-col overflow-hidden pb-5 pt-[5.25rem] sm:pb-7 lg:pt-28 ${reduced ? 'min-h-[100svh]' : 'sticky top-0 h-[100svh]'}`}>
          <div className="container-px flex min-h-0 flex-1 flex-col gap-5 lg:grid lg:grid-cols-[minmax(0,27rem)_minmax(0,1fr)] lg:gap-14">
            {/* Mesa do diretor: roteiro e escolha do canal. */}
            <div className="flex flex-col lg:justify-center">
              <p className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-stone-400">
                <span className="h-1.5 w-1.5 rounded-full bg-rec-500" />
                Sua vez
              </p>
              <h2 className="mt-3 font-display text-[2rem] font-semibold leading-[1.02] tracking-[-0.03em] text-paper sm:text-5xl lg:mt-5 lg:text-[3.5rem]">
                Agora, <span className="accent-serif text-rec-400">dirija você.</span>
              </h2>
              <p className="mt-4 hidden max-w-md text-[15px] leading-relaxed text-stone-400 sm:block lg:text-base">
                O roteiro é um só. Escolha o canal, ou continue rolando, e veja o vídeo mudar de formato, de apresentador e de
                tom.
              </p>

              <blockquote className="mt-4 rounded-2xl bg-paper p-4 text-ink-950 lg:mt-7 lg:rounded-3xl lg:p-6">
                <p className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">
                  <span>Roteiro · um só</span>
                  <span>Aprovado</span>
                </p>
                <p className="mt-2 font-serif text-[1.05rem] leading-snug lg:mt-4 lg:text-[1.45rem]">
                  “
                  {WORDS.map((w, i) => (
                    <span key={i} className={`transition-colors duration-150 ${i <= spoken ? 'text-ink-950' : 'text-ink-950/60'}`}>
                      {w}{' '}
                    </span>
                  ))}
                  ”
                </p>
              </blockquote>

              <div role="tablist" aria-label="Escolha o canal" className="mt-3 grid grid-cols-3 gap-2 lg:mt-4">
                {TAKES.map((t, i) => {
                  const on = i === active;
                  return (
                    <button
                      key={t.id}
                      role="tab"
                      type="button"
                      aria-selected={on}
                      aria-controls="formato-painel"
                      onClick={() => goTo(i)}
                      className={`flex flex-col items-start rounded-2xl border px-3 py-2.5 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-rec-400 lg:px-4 lg:py-3 ${
                        on ? 'border-rec-500/60 bg-rec-500/10 text-paper' : 'border-white/10 text-stone-400 hover:border-white/25 hover:text-paper'
                      }`}
                    >
                      <span className={`font-mono text-[10px] uppercase tracking-wider ${on ? 'text-rec-300' : 'text-stone-500'}`}>{t.ratio}</span>
                      <span className="mt-1 text-[13px] font-semibold leading-tight lg:text-sm">{t.label}</span>
                    </button>
                  );
                })}
              </div>

              <dl className="mt-5 hidden grid-cols-2 gap-x-6 gap-y-3 border-t border-white/[0.08] pt-5 lg:grid">
                {take.notes.map(([k, v]) => (
                  <div key={k}>
                    <dt className="font-mono text-[10px] uppercase tracking-wider text-stone-500">{k}</dt>
                    <dd className="mt-1 text-sm text-stone-300">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* O palco: o quadro muda de proporção a cada take. */}
            <div ref={slotRef} id="formato-painel" role="tabpanel" className="relative flex min-h-0 flex-1 items-center justify-center">
              <span
                key={take.id}
                aria-hidden="true"
                className="take-ratio pointer-events-none absolute select-none font-display text-[26vw] font-semibold leading-none tracking-[-0.06em] text-white/[0.035] max-lg:hidden"
              >
                {take.ratio}
              </span>

              <div data-frame-slot="formatos" className="take-frame viewfinder relative overflow-hidden rounded-2xl bg-black shadow-[0_40px_120px_-40px_rgba(255,77,46,0.45)]" style={frame}>
                <span className="vf-b" />
                {TAKES.map((t, i) => (
                  <video
                    key={t.id}
                    ref={(el) => {
                      videos.current[i] = el;
                    }}
                    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${i === active ? 'opacity-100' : 'opacity-0'}`}
                    src={near ? `${t.src}#t=0.1` : undefined}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    controls={reduced && i === active}
                    aria-hidden={i !== active}
                    aria-label={`Take ${t.take}, ${t.label}: avatar de IA dizendo o roteiro`}
                    onLoadedMetadata={(e) => {
                      const v = e.currentTarget;
                      setMeta((prev) => ({ ...prev, [i]: { w: v.videoWidth, h: v.videoHeight, d: v.duration } }));
                    }}
                  />
                ))}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/55 to-transparent" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/60 to-transparent" />

                {/* Varredura: o take é "gerado" de cima para baixo. */}
                {rendering && (
                  <div key={`scan-${active}`} aria-hidden="true" className="take-scan pointer-events-none absolute inset-0">
                    <span className="take-scan-line absolute inset-x-0 top-0 h-[2px] bg-rec-500 shadow-[0_0_18px_4px_rgba(255,77,46,0.7)]" />
                  </div>
                )}

                <p className="absolute left-10 top-[17px] z-30 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-paper/90">
                  <span className={`h-1.5 w-1.5 rounded-full bg-rec-500 ${rendering ? 'animate-blink' : ''}`} />
                  {rendering ? 'Gerando' : 'Take'} <span className="max-sm:hidden">{rendering ? `take ${take.take}` : `${take.take} · pronto`}</span>
                  <span className="sm:hidden">{take.take}</span>
                </p>
                <button
                  type="button"
                  onClick={toggleSound}
                  aria-pressed={!muted}
                  className="absolute right-10 top-2.5 z-30 flex items-center gap-1.5 rounded-full border border-white/20 bg-black/45 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-paper backdrop-blur transition-colors hover:border-white/50"
                >
                  {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                  {muted ? 'Ouvir' : 'Som ligado'}
                </button>
                <p className="absolute inset-x-10 bottom-[15px] z-30 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-paper/75">
                  <span className="max-sm:hidden">{take.label}</span>
                  <span className="tabular-nums max-sm:ml-auto">{m ? `${m.w}×${m.h} · ${clock(m.d)}` : take.ratio}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Linha do tempo: um clipe por take e a agulha, que é a própria rolagem. */}
          <div className="container-px mt-5 hidden lg:block">
            <div className="relative">
              <div className="flex gap-1.5">
                {TAKES.map((t, i) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Ir para o take ${t.take}: ${t.label}`}
                    aria-current={i === active ? 'step' : undefined}
                    className={`works-clip relative h-11 flex-1 overflow-hidden rounded-lg border px-3 text-left transition-colors duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-rec-400 ${
                      i === active ? 'border-white/25 bg-ink-800' : 'border-white/[0.07] bg-ink-900/70 hover:border-white/20'
                    }`}
                  >
                    <span className="relative flex h-full items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider">
                      <span className={i === active ? 'text-paper' : 'text-stone-500'}>Take {t.take}</span>
                      <span className="truncate text-stone-500">{t.label}</span>
                      <span className={i === active ? 'text-rec-400' : 'text-stone-500'}>{t.ratio}</span>
                    </span>
                  </button>
                ))}
              </div>
              {!reduced && (
                <span className="works-head pointer-events-none absolute -bottom-1.5 -top-1.5 w-0.5 -translate-x-1/2 rounded-full bg-rec-500" aria-hidden="true">
                  <span className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-rec-500 shadow-[0_0_14px_2px_rgba(255,77,46,0.6)]" />
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container-px pb-24 pt-10 lg:pb-32">
        <p className="max-w-2xl text-sm leading-relaxed text-stone-500">
          Demonstração com vídeos que a Takeia já produziu. Um vídeo novo fica pronto de 48 a 72 horas depois do roteiro
          aprovado.
        </p>

        {/* Mini índice: o que também sai do mesmo roteiro e onde ver no site. */}
        <nav aria-label="Também sai do mesmo roteiro" className="reveal mt-10 border-t border-white/[0.08] pt-8">
          <p className="shrink-0 font-mono text-[11px] uppercase tracking-[0.2em] text-stone-500">Também sai do mesmo roteiro</p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:flex lg:flex-wrap">
            {ALSO_MADE.map((item) => (
              <li key={item.title}>
                <a
                  href={item.href}
                  className="group flex h-full items-center justify-between gap-4 rounded-full border border-white/10 bg-white/[0.03] py-2.5 pl-4 pr-3.5 transition-colors duration-300 hover:border-rec-500/50 hover:bg-rec-500/[0.06] focus:outline-none focus-visible:ring-2 focus-visible:ring-rec-400"
                >
                  <span className="text-sm font-medium text-paper lg:whitespace-nowrap">{item.title}</span>
                  <span className="flex shrink-0 items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-stone-500 transition-colors group-hover:text-rec-400">
                    {item.where}
                    <ArrowDownRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
