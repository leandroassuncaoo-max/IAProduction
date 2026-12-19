import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Check } from 'lucide-react';
import { STATS, STEPS, FORMAT_DEMOS, FORMAT_SCRIPT } from '@/lib/constants';
import { scrollToY } from '@/lib/scroll';
import ToolKit from '@/components/ToolKit';
import Odometer from '@/components/Odometer';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { useNear } from '@/hooks/useNear';

/*
 * Bastidores: como um vídeo sai da Takeia, em quatro etapas.
 *
 * O palco fica preso na tela. A rolagem avança as etapas, e o monitor à direita mostra cada uma
 * acontecendo: as perguntas do diagnóstico, o roteiro sendo aprovado, as trilhas da produção e a
 * entrega nos três formatos. As cenas do monitor são ilustrações; quando houver uma gravação de
 * tela de uma produção real, ela entra no lugar.
 *
 * Variáveis CSS no palco: --sp (progresso geral, 0 a 1) e --q (progresso dentro da etapa, 0 a 1).
 */

const BRIEF = [
  ['Objetivo', 'Apresentar o novo serviço'],
  ['Público', 'Donos de pequenas empresas'],
  ['Canais', 'LinkedIn e Reels'],
  ['Frequência', 'Um vídeo por semana'],
];
const SCRIPT_PARTS = (() => {
  const [hook, rest] = FORMAT_SCRIPT.split('. ');
  const [story, call] = rest.split(', mas ');
  return [
    ['Gancho', `${hook}.`],
    ['História', `${story},`],
    ['Chamada', `mas ${call}`],
  ];
})();
const TRACKS = ['Avatar', 'Voz', 'Legenda', 'Revisão humana'];
const WAVE = Array.from({ length: 36 }, (_, i) => Math.round(25 + 65 * Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23))));

/** Item que entra na sua vez dentro da etapa (ver .bs-item no CSS). */
const at = (i: number) => ({ '--i': i }) as CSSProperties;

export default function Backstage() {
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const stageRef = useScrollProgress<HTMLDivElement>(
    (rect, vh) => -rect.top / (rect.height - vh),
    (p, el) => {
      const seg = Math.min(STEPS.length - 0.001, p * STEPS.length);
      const i = Math.floor(seg);
      el.style.setProperty('--sp', p.toFixed(4));
      el.style.setProperty('--q', (seg - i).toFixed(4));
      setActive(i);
    },
    !reduced
  );

  function goTo(i: number) {
    const el = stageRef.current;
    if (reduced || !el) {
      setActive(i);
      return;
    }
    const span = el.offsetHeight - window.innerHeight;
    scrollToY(el.getBoundingClientRect().top + window.scrollY + (span * (i + 0.6)) / STEPS.length);
  }

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, [stageRef]);

  // O vídeo da etapa de produção só toca enquanto ela está na tela.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (active === 2 && inView && !reduced) v.play().catch(() => undefined);
    else v.pause();
  }, [active, inView, reduced]);

  const near = useNear(stageRef);
  const step = STEPS[active];
  const human = step.by === 'Gente';

  return (
    <section id="bastidores" className="relative bg-ink-900/50">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div
        ref={stageRef}
        className="relative"
        style={{ height: reduced ? 'auto' : `${STEPS.length * 95}vh`, '--sp': reduced ? 1 : 0, '--q': reduced ? 1 : 0 } as CSSProperties}
      >
        <div className={`flex flex-col overflow-hidden pb-6 pt-[5.25rem] lg:pb-10 lg:pt-28 ${reduced ? 'min-h-[100svh]' : 'sticky top-0 h-[100svh]'}`}>
          <div className="container-px flex min-h-0 flex-1 flex-col gap-5 lg:grid lg:grid-cols-[minmax(0,27rem)_minmax(0,1fr)] lg:gap-14">
            <div className="flex flex-col lg:justify-center">
              <p className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-stone-400">
                <span className="h-1.5 w-1.5 rounded-full bg-rec-500" />
                Bastidores
              </p>
              <h2 className="mt-3 font-display text-[1.75rem] font-semibold leading-[1.04] tracking-[-0.03em] text-paper sm:text-5xl lg:mt-5 lg:text-[3.25rem]">
                Os dois primeiros takes são de <span className="accent-serif text-rec-400">gente.</span>
              </h2>
              <p className="mt-4 hidden max-w-md text-base leading-relaxed text-stone-400 lg:block">
                Diagnóstico e roteiro são feitos pela nossa equipe. A IA entra na produção, e alguém revisa tudo antes de
                chegar até você.
              </p>

              {/* As quatro etapas. No celular aparece só a atual. */}
              <ol className="relative mt-4 lg:mt-8">
                <span aria-hidden="true" className="absolute bottom-3 left-[13px] top-3 hidden w-px bg-white/10 lg:block" />
                <span aria-hidden="true" className="bs-fill absolute bottom-3 left-[12.5px] top-3 hidden w-[2px] origin-top bg-rec-500 lg:block" />
                {STEPS.map((s, i) => {
                  const on = i === active;
                  const gente = s.by === 'Gente';
                  return (
                    <li key={s.number} className={on ? '' : 'max-lg:hidden'}>
                      <button
                        type="button"
                        onClick={() => goTo(i)}
                        aria-current={on ? 'step' : undefined}
                        className="group relative flex w-full gap-4 py-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-rec-400 lg:py-2.5"
                      >
                        <span
                          className={`relative z-10 grid h-[27px] w-[27px] shrink-0 place-items-center rounded-full border-2 font-mono text-[10px] transition-colors duration-300 ${
                            i < active
                              ? 'border-rec-500 bg-rec-500 text-white'
                              : on
                                ? 'border-paper bg-paper text-ink-950'
                                : 'border-white/20 bg-ink-900 text-stone-500 group-hover:border-white/40'
                          }`}
                        >
                          {i < active ? <Check className="h-3.5 w-3.5" /> : i + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-baseline gap-x-3">
                            <span className={`font-display text-lg font-semibold tracking-tight transition-colors lg:text-xl ${on ? 'text-paper' : 'text-stone-400 group-hover:text-paper'}`}>
                              {s.title}
                            </span>
                            <span className={`font-mono text-[10px] uppercase tracking-[0.18em] ${gente ? 'text-stone-400' : 'text-rec-400'}`}>{s.by}</span>
                          </span>
                          <span className={`grid transition-[grid-template-rows,opacity] duration-500 ${on ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                            <span className="min-h-0 overflow-hidden">
                              <span className="mt-1.5 block text-[15px] leading-relaxed text-stone-400">{s.description}</span>
                              {s.tools.length > 0 && (
                                <span className="mt-3 flex flex-wrap gap-1.5">
                                  {s.tools.map((t) => (
                                    <span key={t} className="chip">
                                      {t}
                                    </span>
                                  ))}
                                </span>
                              )}
                            </span>
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* O monitor: cada etapa acontecendo. */}
            <div className="flex min-h-0 flex-1 items-center justify-center">
              <div className="bs-monitor relative flex aspect-[4/3] flex-col overflow-hidden rounded-3xl border border-white/10 bg-ink-950 shadow-[0_40px_120px_-40px_rgba(255,77,46,0.35)]">
                <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-3 font-mono text-[10px] uppercase tracking-wider">
                  <span className="flex items-center gap-2 text-paper/90">
                    <span className="h-1.5 w-1.5 rounded-full bg-rec-500" />
                    Etapa {step.number} · {step.title}
                  </span>
                  <span className={`rounded-full px-2.5 py-1 ${human ? 'bg-paper text-ink-950' : 'bg-rec-500 text-ink-950'}`}>{step.by}</span>
                </div>

                <div className="relative min-h-0 flex-1">
                  {/* 1. Diagnóstico: as perguntas da primeira conversa. */}
                  <Scene on={active === 0}>
                    <div className="flex h-full flex-col justify-center gap-2.5 p-5 sm:gap-3 sm:p-8">
                      {BRIEF.map(([k, v], i) => (
                        <div key={k} className="bs-item flex items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-2.5 sm:py-3.5" style={at(i)}>
                          <span className="font-mono text-[10px] uppercase tracking-wider text-stone-500">{k}</span>
                          <span className="text-right text-sm font-medium text-paper sm:text-base">{v}</span>
                        </div>
                      ))}
                      <p className="bs-item font-mono text-[10px] uppercase tracking-wider text-stone-500" style={at(4)}>
                        Exemplo de diagnóstico
                      </p>
                    </div>
                  </Scene>

                  {/* 2. Roteiro: escrito por gente e aprovado por você. */}
                  <Scene on={active === 1}>
                    <div className="flex h-full items-center justify-center p-5 sm:p-8">
                      <div className="relative w-full max-w-md rounded-2xl bg-paper p-5 text-ink-950 sm:p-7">
                        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-500">Roteiro · versão 2</p>
                        {SCRIPT_PARTS.map(([k, v], i) => (
                          <div key={k} className="bs-item mt-3 sm:mt-4" style={at(i)}>
                            <p className="font-mono text-[10px] uppercase tracking-wider text-rec-700">{k}</p>
                            <p className="mt-0.5 font-serif text-lg leading-snug sm:text-xl">{v}</p>
                          </div>
                        ))}
                        <span className="bs-stamp absolute -right-2 bottom-4 rounded-lg border-[3px] border-rec-600 px-3 py-1 font-mono text-sm font-medium uppercase tracking-[0.2em] text-rec-600 sm:right-5">
                          Aprovado
                        </span>
                      </div>
                    </div>
                  </Scene>

                  {/* 3. Produção: as trilhas de um editor, preenchidas uma a uma. */}
                  <Scene on={active === 2}>
                    <div className="flex h-full flex-col gap-3 p-4 sm:p-6">
                      <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl bg-black">
                        <video
                          ref={videoRef}
                          className="absolute inset-0 h-full w-full object-cover"
                          src={near ? `${FORMAT_DEMOS[2].src}#t=0.1` : undefined}
                          muted
                          loop
                          playsInline
                          preload="metadata"
                          aria-label="Vídeo de treinamento com avatar de IA, em produção"
                        />
                      </div>
                      <div className="space-y-1.5">
                        {TRACKS.map((t, i) => (
                          <div key={t} className="flex items-center gap-3">
                            <span className="w-24 shrink-0 font-mono text-[9px] uppercase tracking-wider text-stone-500 sm:w-28 sm:text-[10px]">{t}</span>
                            <div className="relative h-4 flex-1 overflow-hidden rounded bg-white/[0.05] sm:h-5">
                              <div className={`bs-track absolute inset-0 origin-left ${i === 3 ? 'bg-paper/80' : 'bg-rec-500/70'}`} style={at(i)}>
                                {i === 1 && (
                                  <span className="flex h-full items-center gap-[2px] px-1">
                                    {WAVE.map((h, k) => (
                                      <span key={k} className="flex-1 rounded-full bg-ink-950/60" style={{ height: `${h}%` }} />
                                    ))}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </Scene>

                  {/* 4. Entrega: o mesmo vídeo em cada formato, pronto para publicar. */}
                  <Scene on={active === 3}>
                    <div className="flex h-full flex-col justify-center gap-4 p-5 sm:p-8">
                      {/* As alturas usam cqh (porcentagem da altura deste bloco) para os três formatos caberem lado a lado. */}
                      <div className="flex min-h-0 flex-1 items-end justify-center gap-3 [container-type:size] sm:gap-5">
                        {FORMAT_DEMOS.map((d, i) => (
                          <figure key={d.id} className="bs-item flex flex-col items-center" style={at(i)}>
                            <div
                              className="relative overflow-hidden rounded-lg border border-white/10 bg-black"
                              style={{ height: ['78cqh', '50cqh', '40cqh'][i], aspectRatio: d.ratio.replace(':', ' / ') }}
                            >
                              <video className="absolute inset-0 h-full w-full object-cover" src={near ? `${d.src}#t=1` : undefined} muted playsInline preload="metadata" aria-hidden="true" />
                            </div>
                            <figcaption className="mt-2 whitespace-nowrap font-mono text-[9px] uppercase tracking-wider text-stone-400 sm:text-[10px]">
                              {d.id}-{d.ratio.replace(':', 'x')}.mp4
                            </figcaption>
                          </figure>
                        ))}
                      </div>
                      <p className="bs-item flex items-center justify-center gap-2 text-sm font-medium text-paper" style={at(3)}>
                        <span className="grid h-5 w-5 place-items-center rounded-full bg-rec-500 text-white">
                          <Check className="h-3 w-3" />
                        </span>
                        Pronto para publicar
                      </p>
                    </div>
                  </Scene>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-px relative pb-24 lg:pb-32">
        <dl className="reveal grid grid-cols-2 gap-y-10 border-y border-white/10 py-12 lg:grid-cols-4">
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

/** Uma cena do monitor: só a da etapa atual fica visível. */
function Scene({ on, children }: { on: boolean; children: React.ReactNode }) {
  return (
    <div aria-hidden={!on} className={`absolute inset-0 transition-opacity duration-500 ${on ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
      {children}
    </div>
  );
}
