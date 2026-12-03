import {
  UserRound,
  Clapperboard,
  AudioLines,
  SlidersHorizontal,
  Scissors,
  ChevronDown,
  type LucideIcon,
} from 'lucide-react';
import { useId, useState } from 'react';
import { TOOL_CATEGORIES, TOOL_COMBOS } from '@/lib/constants';
import RevealWords from '@/components/RevealWords';
import { useGlowBorders } from '@/hooks/useGlowBorders';

const ICONS: Record<string, LucideIcon> = {
  UserRound,
  Clapperboard,
  AudioLines,
  SlidersHorizontal,
  Scissors,
};

// Tamanho de cada card no grid de 6 colunas do desktop, na ordem de TOOL_CATEGORIES.
const SPANS = ['lg:col-span-3', 'lg:col-span-3', 'lg:col-span-2', 'lg:col-span-2', 'lg:col-span-2'];

/** Caixa de ferramentas: as combinações mais usadas abertas; as IAs por etapa recolhidas. */
const TOTAL = TOOL_CATEGORIES.reduce((n, c) => n + c.tools.length, 0);

export default function ToolKit() {
  const glow = useGlowBorders<HTMLDivElement>();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <div ref={glow.ref} onPointerMove={glow.onPointerMove} onPointerLeave={glow.onPointerLeave}>
      <div className="reveal flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <h3 className="font-display text-2xl font-semibold tracking-tight text-paper sm:text-3xl">
          <RevealWords>
            A caixa de <span className="accent-serif">ferramentas</span>.
          </RevealWords>
        </h3>
        <p className="max-w-md text-[15px] leading-relaxed text-stone-400">
          Não ficamos presos a uma ferramenta só. Em cada etapa usamos a que dá o melhor resultado hoje, e
          trocamos quando aparece uma melhor.
        </p>
      </div>

      <div className="glow-card reveal card relative mt-8 p-7 sm:p-8 lg:p-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-12">
          <div>
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              Combinações
            </span>
            <h4 className="mt-4 font-display text-2xl font-semibold tracking-tight text-paper sm:text-3xl">
              O que entra em cada tipo de <span className="accent-serif">projeto</span>.
            </h4>
            <p className="mt-3 text-[15px] leading-relaxed text-stone-400">
              Cada projeto pede uma combinação. Estas são as que mais usamos.
            </p>
          </div>

          <dl>
            {TOOL_COMBOS.map((combo) => (
              <div
                key={combo.goal}
                className="flex flex-col gap-3 border-b border-white/[0.06] py-4 first:pt-0 last:border-b-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
              >
                <dt className="text-[15px] font-medium text-paper">{combo.goal}</dt>
                <dd className="flex flex-wrap gap-2 sm:justify-end">
                  {combo.stack.map((name) => (
                    <span key={name} className="chip">
                      {name}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* As ferramentas por etapa ficam recolhidas: quem quiser o detalhe abre. */}
      <div className="reveal mt-4">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={panelId}
          className="group flex w-full items-center justify-between gap-4 rounded-3xl border border-white/[0.08] bg-ink-900 px-7 py-5 text-left transition-colors hover:border-white/20 hover:bg-ink-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-rec-400 sm:px-8"
        >
          <span>
            <span className="block font-display text-lg font-semibold tracking-tight text-paper">
              {open ? 'Esconder as ferramentas' : 'Ver todas as ferramentas, etapa por etapa'}
            </span>
            <span className="mt-1 block font-mono text-[11px] uppercase tracking-wider text-stone-500">
              {TOTAL} ferramentas em {TOOL_CATEGORIES.length} etapas
            </span>
          </span>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/15 text-paper transition-colors group-hover:border-rec-500 group-hover:text-rec-400">
            <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
          </span>
        </button>
        <div
          id={panelId}
          className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${
            open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
          ref={(el) => el?.toggleAttribute('inert', !open)}
        >
          <div className="min-h-0 overflow-hidden">
          <div className="grid gap-4 pt-4 sm:grid-cols-2 lg:grid-cols-6">
            {TOOL_CATEGORIES.map((category, i) => {
              const Icon = ICONS[category.icon] ?? Clapperboard;
              const isLast = i === TOOL_CATEGORIES.length - 1;
              return (
                <article
                  key={category.title}
                  className={`glow-card card relative flex flex-col p-7 sm:p-8 ${SPANS[i]} ${isLast ? 'sm:col-span-2' : ''}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-paper">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-wider text-stone-500">
                      {category.tools.length} ferramentas
                    </span>
                  </div>

                  <h4 className="mt-8 font-display text-xl font-semibold tracking-tight text-paper sm:text-2xl">
                    {category.title}
                  </h4>
                  <p className="mt-2 text-[15px] leading-relaxed text-stone-400">{category.lead}</p>

                  <ul className="mt-6 border-t border-white/[0.06]">
                    {category.tools.map((tool) => (
                      <li
                        key={tool.name}
                        className="flex flex-col gap-0.5 border-b border-white/[0.06] py-3.5 last:border-b-0 last:pb-0"
                      >
                        <span className="flex items-center gap-2.5 font-display text-[15px] font-semibold tracking-tight text-paper">
                          <span className="h-1 w-1 shrink-0 rounded-full bg-rec-500" aria-hidden="true" />
                          {tool.name}
                        </span>
                        <span className="pl-3.5 text-sm leading-relaxed text-stone-400">{tool.use}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
          </div>
        </div>
      </div>

      <p className="mt-6 font-mono text-[11px] tracking-wide text-stone-600">
        As marcas citadas pertencem aos seus respectivos donos. A Takeia não tem vínculo com elas.
      </p>
    </div>
  );
}
