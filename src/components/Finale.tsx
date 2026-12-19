import { useCallback, useEffect, useRef, type CSSProperties } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CONTACT_ANCHOR } from '@/lib/constants';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { useScrollProgress } from '@/hooks/useScrollProgress';
import { useNear } from '@/hooks/useNear';

/*
 * Final: o inverso da abertura. O vídeo, que saiu de dentro do visor [ia] do logo no começo da página,
 * volta para dentro dele: o quadro encolhe até o visor, o "take" e o "ia" reaparecem, e a tela fecha em "Corta!".
 * Reaproveita as classes da abertura (op-lockup, op-take, op-ia, op-corner, op-dim).
 */

type Box = { x: number; y: number; w: number; h: number };
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const step = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export default function Finale() {
  const reduced = usePrefersReducedMotion();
  const stickyRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLSpanElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const apply = useCallback((p: number, stage: HTMLDivElement) => {
    const sticky = stickyRef.current;
    const box = boxRef.current;
    const frame = frameRef.current;
    if (!sticky || !box || !frame) return;

    const s = sticky.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    const em = b.width / 1.63;
    const h = Math.min(s.height * (s.width >= 1024 ? 0.7 : 0.58), 760);
    const open: Box = { w: (h * 9) / 16, h, x: (s.width - (h * 9) / 16) / 2, y: (s.height - h) / 2 + 16 };
    const inLogo: Box = { x: b.left - s.left, y: b.top - s.top, w: b.width, h: b.height };

    // c vai de 0 (vídeo aberto) a 1 (vídeo de volta dentro do visor do logo).
    const c = ease(step(p, 0.18, 0.72));
    const f = frame.style;
    f.left = `${lerp(open.x, inLogo.x, c)}px`;
    f.top = `${lerp(open.y, inLogo.y, c)}px`;
    f.width = `${lerp(open.w, inLogo.w, c)}px`;
    f.height = `${lerp(open.h, inLogo.h, c)}px`;
    f.borderRadius = `${lerp(24, 0, c)}px`;
    f.setProperty('--cl', `${lerp(22, em * 0.36, c)}px`);
    f.setProperty('--ct', `${lerp(2, Math.max(3, em * 0.068), c)}px`);
    f.setProperty('--ci', `${lerp(14, 0, c)}px`);
    const g = (a: number, z: number) => Math.round(lerp(a, z, c));
    f.setProperty('--cc', `rgba(${g(243, 128)}, ${g(239, 126)}, ${g(230, 123)}, ${lerp(0.75, 1, c)})`);

    const set = (k: string, v: number) => stage.style.setProperty(k, v.toFixed(4));
    set('--take', 1 - ease(step(p, 0.42, 0.72)));
    set('--ia', 1 - ease(step(p, 0.52, 0.74)));
    set('--dim', 1 - step(p, 0.45, 0.75));
    set('--start', step(p, 0.08, 0.24));
    set('--end', ease(step(p, 0.76, 0.92)));
  }, []);

  const stageRef = useScrollProgress<HTMLDivElement>((rect, vh) => -rect.top / (rect.height - vh), apply, !reduced);

  const near = useNear(stageRef);

  // Sem animação: mostra direto o quadro final, com o vídeo dentro do logo.
  useEffect(() => {
    if (!reduced) return;
    const run = () => stageRef.current && apply(1, stageRef.current);
    run();
    window.addEventListener('resize', run);
    return () => window.removeEventListener('resize', run);
  }, [reduced, apply, stageRef]);

  // O vídeo só toca enquanto o final está na tela.
  useEffect(() => {
    const el = stickyRef.current;
    const v = videoRef.current;
    if (!el || !v || reduced || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) v.play().catch(() => undefined);
      else v.pause();
    });
    io.observe(el);
    return () => io.disconnect();
  }, [reduced, near]);

  return (
    <div
      ref={stageRef}
      className="relative border-t border-white/[0.08]"
      style={{ height: reduced ? '100svh' : '230vh', '--take': 1, '--ia': 1, '--dim': 1, '--start': 0, '--end': 0 } as CSSProperties}
    >
      <div ref={stickyRef} className="sticky top-0 h-[100svh] overflow-hidden">
        <p className="fin-start pointer-events-none absolute inset-x-0 top-24 z-20 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-stone-400 lg:top-28">
          Último take
        </p>

        {/* O logo gigante, para onde o vídeo volta. */}
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-[5svh]">
          <div className="op-lockup flex items-center gap-[0.26em] font-display font-semibold text-paper" aria-hidden="true">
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

          <div className="fin-end pointer-events-auto flex min-h-[9rem] flex-col items-center text-center">
            <p className="accent-serif text-5xl text-rec-400 sm:text-7xl">Corta!</p>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.25em] text-stone-500">Fim do take · obrigado por assistir</p>
            <a href={CONTACT_ANCHOR} className="btn-light mt-6">
              Pedir diagnóstico <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div ref={frameRef} className="op-frame absolute z-10 overflow-hidden bg-black" style={{ left: '50%', top: '50%', width: 0, height: 0 }}>
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover [object-position:50%_32%]"
            src={near ? "/videos/hero-take-ia.mp4" : undefined}
            poster="/videos/hero-take-ia.jpg"
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
          />
          <div className="op-dim pointer-events-none absolute inset-0 bg-ink-950" />
          <span className="op-corner tl" />
          <span className="op-corner tr" />
          <span className="op-corner bl" />
          <span className="op-corner br" />
        </div>
      </div>
    </div>
  );
}
