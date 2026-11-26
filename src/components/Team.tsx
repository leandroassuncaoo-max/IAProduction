import { TEAM } from '@/lib/constants';
import SectionHeading from '@/components/SectionHeading';

/** Quem dirige: as pessoas por trás da Takeia, como ficha técnica de filme. */
export default function Team() {
  return (
    <section id="equipe" className="section-py relative overflow-hidden">
      <div className="container-px relative">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div>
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
          </div>

          <div className="grid content-start gap-4">
            <p className="reveal font-mono text-[11px] uppercase tracking-[0.2em] text-stone-500">Ficha técnica</p>
            {TEAM.map((person, i) => (
              <article
                key={person.name}
                className="reveal overflow-hidden rounded-3xl border border-white/[0.08] bg-ink-900"
                style={{ transitionDelay: `${i * 90}ms` }}
              >
                {/* Faixa de claquete */}
                <div
                  aria-hidden="true"
                  className="h-4 bg-[repeating-linear-gradient(-55deg,#f3efe6_0_14px,#0e0e10_14px_28px)] opacity-90"
                />
                <div className="grid gap-6 p-7 sm:grid-cols-[auto_1fr] sm:p-8">
                  <div className="grid h-20 w-20 place-items-center rounded-2xl border border-white/10 bg-ink-950 font-display text-2xl font-semibold tracking-tight text-paper">
                    {person.initials}
                  </div>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-rec-400">{person.role}</p>
                    <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-paper">
                      {person.name}
                    </h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-stone-400">{person.bio}</p>
                    <ul className="mt-5 grid gap-x-6 gap-y-2 border-t border-white/[0.08] pt-5 sm:grid-cols-2">
                      {person.skills.map((s) => (
                        <li key={s} className="flex items-start gap-2.5 text-sm text-stone-300">
                          <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-rec-500" aria-hidden="true" />
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
