import { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, Volume2, VolumeX } from 'lucide-react';
import { ALSO_MADE, FORMAT_DEMOS, FORMAT_SCRIPT } from '@/lib/constants';
import SectionHeading from '@/components/SectionHeading';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import Spotlight from '@/components/Spotlight';
import { trackSpotlight } from '@/lib/spotlight';

/** "Um roteiro, três vídeos": a mesma fala em Reels, LinkedIn e Treinamento. */
export default function Formats() {
  const [active, setActive] = useState(0);
  const [muted, setMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const demo = FORMAT_DEMOS[active];

  // Toca só quando a seção está na tela; troca de vídeo reinicia do começo.
  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section || reduced || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => undefined);
        else video.pause();
      },
      { threshold: 0.3 }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [active, reduced]);

  // O React nem sempre aplica `muted` no elemento; garantimos pela referência.
  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = muted;
  }, [muted, active]);

  function toggleSound() {
    const v = videoRef.current;
    if (!v) return;
    const next = !muted;
    v.muted = next;
    if (!next) {
      v.currentTime = 0;
      v.play().catch(() => undefined);
    }
    setMuted(next);
  }

  return (
    <section ref={sectionRef} id="formatos" className="section-py relative">
      <div className="container-px">
        <SectionHeading
          scene="01"
          label="Formatos"
          title={
            <>
              Um roteiro, <span className="accent-serif">três</span> vídeos.
            </>
          }
          intro="Escrevemos a mensagem uma vez e entregamos no formato de cada canal. Escolha um abaixo: os três vídeos usam exatamente o mesmo texto."
        />

        <div className="mt-14 grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          {/* O roteiro, como folha de roteiro */}
          <div className="reveal flex flex-col">
            <div className="rounded-3xl border border-white/[0.08] bg-paper p-7 text-ink-950 sm:p-8">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">
                <span>Roteiro · cena única</span>
                <span>Aprovado</span>
              </div>
              <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-500">Apresentador</p>
              <p className="mt-2 font-serif text-2xl leading-snug sm:text-[1.7rem]">“{FORMAT_SCRIPT}”</p>
            </div>

            <div role="tablist" aria-label="Escolha o formato" className="mt-4 grid grid-cols-3 gap-2">
              {FORMAT_DEMOS.map((d, i) => {
                const on = i === active;
                return (
                  <button
                    key={d.id}
                    role="tab"
                    type="button"
                    aria-selected={on}
                    aria-controls="formato-painel"
                    onClick={() => setActive(i)}
                    onPointerMove={trackSpotlight}
                    className={`spot relative flex flex-col items-start rounded-2xl border px-4 py-3 text-left transition-colors ${
                      on
                        ? 'border-rec-500/60 bg-rec-500/10 text-paper'
                        : 'border-white/10 text-stone-400 hover:border-white/25 hover:text-paper'
                    }`}
                  >
                    <Spotlight size={220} />
                    <span className="font-mono text-[10px] uppercase tracking-wider text-stone-500">{d.ratio}</span>
                    <span className="mt-1 text-sm font-semibold">{d.label}</span>
                  </button>
                );
              })}
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/[0.08] pt-6">
              {demo.notes.map(([k, v]) => (
                <div key={k}>
                  <dt className="font-mono text-[10px] uppercase tracking-wider text-stone-500">{k}</dt>
                  <dd className="mt-1 text-sm text-stone-300">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* O vídeo no formato escolhido */}
          <div
            id="formato-painel"
            role="tabpanel"
            onPointerMove={trackSpotlight}
            className="spot reveal relative flex min-h-[420px] items-center justify-center rounded-3xl border border-white/[0.08] bg-ink-900 p-6 sm:min-h-[560px] sm:p-10"
          >
            <Spotlight size={560} />
            <span className="absolute left-6 top-6 font-mono text-[10px] uppercase tracking-wider text-stone-500">
              {demo.label} · {demo.ratio}
            </span>
            <div className={`relative overflow-hidden rounded-2xl border border-white/10 shadow-2xl ${demo.aspect} ${demo.width}`}>
              <video
                key={demo.id}
                ref={videoRef}
                className="absolute inset-0 h-full w-full object-cover"
                src={demo.src}
                muted={muted}
                loop
                playsInline
                autoPlay={!reduced}
                preload="metadata"
                controls={reduced}
                aria-label={`Vídeo no formato ${demo.label}, com avatar de IA dizendo: ${FORMAT_SCRIPT}`}
              />
            </div>
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={!muted}
              className="absolute bottom-6 right-6 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-paper/80 backdrop-blur transition-colors hover:border-white/40 hover:text-paper"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              {muted ? 'Ouvir' : 'Som ligado'}
            </button>
          </div>
        </div>

        {/* Mini índice: o que também sai do mesmo roteiro e onde ver no site. */}
        <nav
          aria-label="Também sai do mesmo roteiro"
          className="reveal mt-12 border-t border-white/[0.08] pt-8"
        >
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
