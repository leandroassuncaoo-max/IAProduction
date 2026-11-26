import {
  UserRound,
  Clapperboard,
  AudioLines,
  SlidersHorizontal,
  Scissors,
  type LucideIcon,
} from 'lucide-react';
import { TOOL_CATEGORIES, TOOL_COMBOS } from '@/lib/constants';

const ICONS: Record<string, LucideIcon> = {
  UserRound,
  Clapperboard,
  AudioLines,
  SlidersHorizontal,
  Scissors,
};

// Tamanho de cada card no grid de 6 colunas do desktop, na ordem de TOOL_CATEGORIES.
const SPANS = ['lg:col-span-3', 'lg:col-span-3', 'lg:col-span-2', 'lg:col-span-2', 'lg:col-span-2'];

/** Caixa de ferramentas: as IAs por etapa e as combinações mais usadas. */
export default function ToolKit() {
  return (
    <div>
      <div className="reveal flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <h3 className="font-display text-2xl font-semibold tracking-tight text-paper sm:text-3xl">
          A caixa de <span className="accent-serif">ferramentas</span>.
        </h3>
        <p className="max-w-md text-[15px] leading-relaxed text-stone-400">
          Não ficamos presos a uma ferramenta só. Em cada etapa usamos a que dá o melhor resultado hoje, e
          trocamos quando aparece uma melhor.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {TOOL_CATEGORIES.map((category, i) => {
          const Icon = ICONS[category.icon] ?? Clapperboard;
          const isLast = i === TOOL_CATEGORIES.length - 1;
          return (
            <article
              key={category.title}
              className={`reveal card flex flex-col p-7 sm:p-8 ${SPANS[i]} ${isLast ? 'sm:col-span-2' : ''}`}
              style={{ transitionDelay: `${(i % 3) * 70}ms` }}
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

      <div className="reveal card mt-4 p-7 sm:p-8 lg:p-10">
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

      <p className="mt-6 font-mono text-[11px] tracking-wide text-stone-600">
        As marcas citadas pertencem aos seus respectivos donos. A Takeia não tem vínculo com elas.
      </p>
    </div>
  );
}
