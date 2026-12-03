import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Captions, Mic, ScrollText, Wand2, Check, Volume2, VolumeX, Play } from 'lucide-react';
import { CONTACT_ANCHOR } from '@/lib/constants';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import RevealWords from '@/components/RevealWords';
import Magnetic from '@/components/Magnetic';

const INDICATORS = [
  { icon: Wand2, label: 'Vídeos sob medida' },
  { icon: ScrollText, label: 'Roteiro incluído' },
  { icon: Captions, label: 'Legendas e formatos por canal' },
  { icon: Mic, label: 'Pronto em 48 a 72 horas' },
];

// Os canais que se alternam no texto de abertura.
const CHANNELS = ['redes sociais.', 'o LinkedIn.', 'treinamentos.', 'comunicação interna.'];

// O que a avatar fala no vídeo do topo, em blocos de legenda.
const CAPTION_CHUNKS = [
  'Oi! Eu não existo,',
  'mas este vídeo existe.',
  'A Takeia escreveu o roteiro,',
  'e eu fiquei pronta',
  'em um só take.',
];

// A fala começa um pouco depois do início e termina um pouco antes do fim.
const SPEECH_START = 0.25;
const SPEECH_TAIL = 0.35;

// Alturas fixas da forma de onda: determinísticas para não mudar a cada render.
const WAVE = Array.from({ length: 48 }, (_, i) =>
  Math.round(22 + 60 * Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.21)))
);

export default function Hero() {
  return (
    <section id="inicio" className="relative overflow-hidden pb-20 pt-32 sm:pt-36 lg:pb-28 lg:pt-44">
      {/* Luz de set: um key light quente vindo da direita */}
      <div className="pointer-events-none absolute -right-40 -top-40 h-[640px] w-[640px] rounded-full bg-rec-500/[0.13] blur-[140px]" />
      <div className="pointer-events-none absolute -left-40 top-1/2 h-[420px] w-[420px] rounded-full bg-paper/[0.04] blur-[120px]" />

      <div className="container-px relative">
        <div className="grid items-center gap-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
          <div className="reveal">
            <span className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] py-1.5 pl-2 pr-4 font-mono text-[11px] uppercase tracking-[0.18em] text-stone-300">
              <span className="flex items-center gap-1.5 rounded-full bg-rec-500/15 px-2 py-0.5 text-rec-300">
                <span className="h-1.5 w-1.5 animate-blink rounded-full bg-rec-500" />
                Rec
              </span>
              Estúdio de vídeos com IA
            </span>

            <h1 className="heading-xl mt-7 text-balance">
              <RevealWords>
                Do roteiro ao vídeo pronto, <span className="accent-serif text-rec-400">em um só take.</span>
              </RevealWords>
            </h1>

            <p className="body-lg mt-7 max-w-xl">
              <span className="sr-only">
                Produzimos vídeos com IA para redes sociais, LinkedIn, treinamentos e comunicação interna.
              </span>
              <span aria-hidden="true" className="block">
                Produzimos vídeos com IA para{' '}
                {/* No celular a palavra ganha linha própria: trocar de palavra não empurra o texto. */}
                <span className="block sm:inline">
                  <RotatingWord words={CHANNELS} />
                </span>
              </span>
              Você aprova o roteiro e recebe o vídeo pronto para publicar.
            </p>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Magnetic className="flex sm:inline-flex">
                <a href={CONTACT_ANCHOR} className="btn-primary group w-full px-7">
                  Pedir diagnóstico
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </Magnetic>
              <a href="#formatos" className="btn-secondary px-7">
                Ver formatos
              </a>
            </div>
          </div>

          <div className="reveal flex justify-center lg:justify-end">
            <Viewfinder />
          </div>
        </div>

        <ul className="reveal mt-20 grid grid-cols-2 gap-px border-y border-white/[0.08] bg-white/[0.08] lg:mt-28 lg:grid-cols-4">
          {INDICATORS.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="flex items-center gap-3 bg-ink-950 px-1 py-5 text-sm text-stone-300 sm:px-4 lg:py-6"
            >
              <Icon className="h-4 w-4 shrink-0 text-rec-400" />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Troca a palavra a cada 2,4 s, entrando de baixo e saindo do desfoque. Parada com "reduzir movimento". */
function RotatingWord({ words }: { words: string[] }) {
  const reduced = usePrefersReducedMotion();
  const [i, setI] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => setI((v) => (v + 1) % words.length), 2400);
    return () => window.clearInterval(id);
  }, [reduced, words.length]);

  return (
    <span key={i} className="rotate-word inline-block whitespace-nowrap text-paper underline decoration-rec-500/70 decoration-2 underline-offset-[6px]">
      {words[i]}
    </span>
  );
}

/** Momento (em segundos) em que cada palavra começa, proporcional ao tamanho das palavras. */
function useWordTimings(duration: number) {
  return useMemo(() => {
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
}

function formatTimecode(seconds: number) {
  const pad = (n: number) => String(n).padStart(2, '0');
  const frames = Math.floor((seconds % 1) * 24);
  const s = Math.floor(seconds);
  return `00:${pad(Math.floor(s / 60))}:${pad(s % 60)}:${pad(frames)}`;
}

function Viewfinder() {
  const reduced = usePrefersReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(7.3);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  const timings = useWordTimings(duration);

  // Acompanha o tempo do vídeo quadro a quadro, para a legenda andar junto com a fala.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      const v = videoRef.current;
      if (v) setTime(v.currentTime);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  // Com movimento reduzido, o vídeo não toca sozinho.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (reduced) {
      v.pause();
    } else {
      v.play().catch(() => setPlaying(false));
    }
  }, [reduced]);

  const spokenIndex = timings.reduce((last, x, i) => (time >= x.start ? i : last), -1);
  const currentChunk = spokenIndex >= 0 ? timings[spokenIndex].c : 0;
  const chunkWords = timings.map((x, i) => ({ ...x, i })).filter((x) => x.c === currentChunk);
  const progress = duration ? Math.min(time / duration, 1) : 0;

  function toggleSound() {
    const v = videoRef.current;
    if (!v) return;
    if (muted) {
      // Ao ligar o som, volta ao começo para a pessoa ouvir a frase inteira.
      v.currentTime = 0;
      v.muted = false;
      setMuted(false);
      v.play().catch(() => undefined);
    } else {
      v.muted = true;
      setMuted(true);
    }
  }

  function playManually() {
    videoRef.current?.play().catch(() => undefined);
  }

  return (
    <div className="relative w-[290px] sm:w-[330px] lg:w-[370px]">
      <div className="viewfinder relative aspect-[9/16] overflow-hidden rounded-[28px] border border-white/10 bg-ink-900 shadow-[0_40px_120px_-30px_rgba(255,77,46,0.35)]">
        <span className="vf-b" />

        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          src="/videos/hero-take-ia.mp4"
          poster="/videos/hero-take-ia.jpg"
          muted
          loop
          playsInline
          autoPlay={!reduced}
          preload="auto"
          aria-label="Avatar criado com IA dizendo: Oi! Eu não existo, mas este vídeo existe. A Takeia escreveu o roteiro, e eu fiquei pronta em um só take."
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 7.3)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
        {/* Puxa o vídeo para a luz quente do site */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(110%_70%_at_80%_10%,rgba(255,77,46,0.18)_0%,transparent_55%)] mix-blend-screen" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/60 to-transparent" />

        <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-7 pt-7 font-mono text-[10px] uppercase tracking-wider text-paper/80">
          <span className="flex items-center gap-1.5">
            <span className={`h-2 w-2 rounded-full bg-rec-500 ${playing ? 'animate-blink' : ''}`} />
            Rec
            <span className="ml-1 tabular-nums text-paper/60">{formatTimecode(time)}</span>
          </span>
          <span className="text-paper/60">9:16 · pt-BR</span>
        </div>

        {!playing && reduced && (
          <button
            type="button"
            onClick={playManually}
            className="absolute inset-0 z-20 grid place-items-center"
            aria-label="Tocar o vídeo"
          >
            <span className="grid h-16 w-16 place-items-center rounded-full bg-paper text-ink-950">
              <Play className="ml-1 h-6 w-6 fill-current" />
            </span>
          </button>
        )}

        {/* Legenda estilo Reels, palavra a palavra, acompanhando a fala */}
        <p
          aria-hidden="true"
          className="absolute inset-x-6 bottom-[27%] z-20 text-center font-display text-[1.35rem] font-semibold leading-tight tracking-tight text-paper/45 [text-shadow:0_2px_12px_rgba(0,0,0,0.7)]"
        >
          {chunkWords.map((x) => (
            <span
              key={x.i}
              className={`transition-colors duration-100 ${
                x.i === spokenIndex ? 'rounded bg-rec-500 px-1 text-white' : x.i < spokenIndex ? 'text-paper' : ''
              }`}
            >
              {x.w}{' '}
            </span>
          ))}
        </p>

        <div className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/85 to-transparent px-7 pb-8 pt-10">
          <div className="relative flex h-9 items-end gap-[3px]">
            {WAVE.map((h, i) => (
              <span
                key={i}
                className={`flex-1 rounded-full ${i / WAVE.length < progress ? 'bg-paper/60' : 'bg-paper/25'}`}
                style={{ height: `${h}%` }}
              />
            ))}
            <span
              className="absolute -bottom-1 -top-1 w-px bg-rec-500 [box-shadow:0_0_8px_#ff4d2e]"
              style={{ left: `${progress * 100}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between font-mono text-[9px] uppercase tracking-wider text-paper/50">
            <span>Take 01</span>
            <button
              type="button"
              onClick={toggleSound}
              className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-2.5 py-1 text-paper/80 backdrop-blur transition-colors hover:border-white/40 hover:text-paper"
              aria-pressed={!muted}
            >
              {muted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
              {muted ? 'Ouvir' : 'Som ligado'}
            </button>
          </div>
        </div>
      </div>

      <div className="absolute -left-14 top-[30%] z-30 hidden animate-float items-center gap-3 rounded-2xl border border-white/10 bg-ink-800/90 p-3 pr-4 shadow-2xl backdrop-blur-xl sm:flex">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-rec-500/15 text-rec-400">
          <Mic className="h-4 w-4" />
        </span>
        <span>
          <span className="block text-xs font-semibold text-paper">Avatar e voz com IA</span>
          <span className="block font-mono text-[10px] uppercase tracking-wider text-stone-500">Feito pela Takeia</span>
        </span>
      </div>
      <div className="absolute -right-10 bottom-[40%] z-30 hidden animate-float items-center gap-2 rounded-full border border-white/10 bg-paper py-2 pl-2 pr-4 text-xs font-semibold text-ink-950 shadow-2xl [animation-delay:2s] sm:flex">
        <span className="grid h-6 w-6 place-items-center rounded-full bg-ink-950 text-paper">
          <Check className="h-3.5 w-3.5" />
        </span>
        Roteiro aprovado
      </div>
    </div>
  );
}
