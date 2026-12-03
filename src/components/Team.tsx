import { useCallback, useState, type CSSProperties } from 'react';
import { Play } from 'lucide-react';
import { TEAM } from '@/lib/constants';
import SectionHeading from '@/components/SectionHeading';
import VideoDialog from '@/components/VideoDialog';
import { useClapper } from '@/hooks/useClapper';
import { useInViewVideo } from '@/hooks/useInViewVideo';

type Person = (typeof TEAM)[number];

/** Quem dirige: as pessoas por trás da Takeia, cada uma com a sua apresentação em vídeo. */
export default function Team() {
  const [playing, setPlaying] = useState<number | null>(null);
  const close = useCallback(() => setPlaying(null), []);
  const person = playing === null ? null : TEAM[playing];
  const other = playing === null ? null : (playing + 1) % TEAM.length;

  return (
    <section id="equipe" className="section-py relative overflow-hidden">
      <div className="pointer-events-none absolute -right-40 top-1/3 h-[560px] w-[560px] rounded-full bg-rec-500/[0.07] blur-[150px]" />
      <div className="container-px relative">
        <div className="grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <SectionHeading
              scene="04"
              label="Quem dirige"
              title={
                <>
                  Direção de gente, produção com <span className="accent-serif text-rec-400">IA.</span>
                </>
              }
            />

            <div className="reveal mt-10 rounded-3xl border border-white/[0.08] bg-ink-900 p-7 sm:p-8">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-display text-4xl font-semibold tracking-[-0.04em] text-paper">
                  take<span className="text-rec-500">ia</span>
                </span>
                <span className="font-mono text-xs text-stone-500">/tei·ki·a/ · s.f.</span>
              </div>
              <p className="mt-4 text-[15px] leading-relaxed text-stone-300">
                De <em className="accent-serif text-lg text-paper">take</em>, a tomada de cada cena,
                + <span className="font-semibold text-paper">IA</span>. Quem dirige é gente. A IA acelera a
                produção.
              </p>
            </div>

            <p className="reveal body-lg mt-8">
              A Takeia junta duas coisas: quem entende de IA e automação, e quem entende de marketing e
              comunicação visual. Um cuida de como o vídeo é feito. A outra, do que ele diz e de como ele
              aparece.
            </p>
            <p className="reveal mt-4 text-[15px] leading-relaxed text-stone-500">
              Atendemos pequenas e médias empresas, redes de franquias, profissionais que querem crescer no
              LinkedIn e equipes de RH, treinamento e marketing que precisam de vídeo com frequência.
            </p>
            <p className="reveal mt-8 flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-stone-400">
              <span className="h-1.5 w-1.5 animate-blink rounded-full bg-rec-500" />
              As apresentações ao lado também foram feitas com IA
            </p>
          </div>

          <div>
            <p className="reveal font-mono text-[11px] uppercase tracking-[0.2em] text-stone-500">
              Ficha técnica · toque para assistir com som
            </p>
            <div className="mt-5 grid gap-6 sm:grid-cols-2 sm:gap-5">
              {TEAM.map((p, i) => (
                <TeamCard key={p.name} person={p} index={i} onPlay={() => setPlaying(i)} />
              ))}
            </div>
          </div>
        </div>
      </div>

      <VideoDialog
        video={person && { src: person.video, poster: person.poster, title: person.name, subtitle: person.role }}
        onClose={close}
        next={
          other === null ? undefined : { label: `Assistir ${TEAM[other].name.split(' ')[0]}`, go: () => setPlaying(other) }
        }
      />
    </section>
  );
}

function TeamCard({ person, index, onPlay }: { person: Person; index: number; onPlay: () => void }) {
  const { cardRef, stickRef, clap } = useClapper<HTMLElement, HTMLDivElement>(index * 180);
  const videoRef = useInViewVideo<HTMLVideoElement>(0.3);
  const take = String(index + 1).padStart(2, '0');

  return (
    // O reveal fica no wrapper: o card usa transform para a inclinação.
    <div className={`reveal ${index === 1 ? 'sm:mt-16' : ''}`} style={{ transitionDelay: `${index * 120}ms` }}>
      <article
        ref={cardRef}
        onMouseEnter={clap}
        className="team-card relative rounded-3xl border border-white/[0.08] bg-ink-900"
        style={{ '--tilt': index === 0 ? '-2deg' : '2deg' } as CSSProperties}
      >
        {/* Claquete: a barra de cima abre e bate sobre a de baixo */}
        <div aria-hidden="true" className="relative h-7">
          <div className="absolute inset-x-0 bottom-0 h-3 bg-[repeating-linear-gradient(55deg,#f3efe6_0_14px,#0e0e10_14px_28px)] opacity-80" />
          <div
            ref={stickRef}
            className="absolute inset-x-0 top-0 h-4 origin-bottom-left rounded-t-[23px] bg-[repeating-linear-gradient(-55deg,#f3efe6_0_14px,#0e0e10_14px_28px)] opacity-95"
          />
        </div>

        <button
          type="button"
          onClick={onPlay}
          className="group/video relative block aspect-[9/16] w-full overflow-hidden bg-black text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-rec-400"
          aria-label={`Assistir à apresentação de ${person.name}, com som`}
        >
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover/video:scale-[1.04]"
            src={person.video}
            poster={person.poster}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/95 via-ink-950/10 to-ink-950/40" />

          <div className="absolute inset-x-4 top-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-paper/80">
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 animate-blink rounded-full bg-rec-500" />
              Take {take}
            </span>
            <span>0:30 · com som</span>
          </div>

          <span className="absolute left-1/2 top-[42%] grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/30 bg-white/10 text-paper backdrop-blur-md transition-all duration-300 group-hover/video:scale-110 group-hover/video:border-rec-500 group-hover/video:bg-rec-500">
            <Play className="ml-0.5 h-6 w-6 fill-current" />
          </span>

          <div className="absolute inset-x-0 bottom-0 p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-rec-400">{person.role}</p>
            <h3 className="mt-1.5 font-display text-xl font-semibold tracking-tight text-paper sm:text-2xl">
              {person.name}
            </h3>
          </div>
        </button>

        <div className="p-5 sm:p-6">
          <p className="text-[15px] leading-relaxed text-stone-400">{person.bio}</p>
          <ul className="mt-4 space-y-2 border-t border-white/[0.08] pt-4">
            {person.skills.map((s) => (
              <li key={s} className="flex items-start gap-2.5 text-sm text-stone-300">
                <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-rec-500" aria-hidden="true" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      </article>
    </div>
  );
}
