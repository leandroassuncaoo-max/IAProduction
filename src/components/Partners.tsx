import { PARTNERS } from '@/lib/constants';

/** Faixa de clientes. Os logos aparecem em branco, para não brigar com a paleta do site. */
export default function Partners() {
  return (
    <section aria-label="Clientes" className="border-y border-white/[0.06] bg-ink-900/60">
      <div className="container-px flex flex-col items-center gap-6 py-8 md:flex-row md:gap-10">
        <p className="shrink-0 font-mono text-[11px] uppercase tracking-[0.2em] text-stone-500">Clientes</p>
        <ul className="flex flex-1 flex-wrap items-center justify-center gap-x-12 gap-y-6 md:justify-between">
          {PARTNERS.map((p) => (
            <li key={p.name}>
              <a
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-1.5 opacity-60 transition-opacity hover:opacity-100 ${p.height}`}
                aria-label={p.name}
                title={p.name}
              >
                {p.logo.length > 0 ? (
                  p.logo.map((src) => (
                    <img
                      key={src}
                      src={src}
                      alt=""
                      className="h-full w-auto [filter:brightness(0)_invert(1)]"
                      loading="lazy"
                    />
                  ))
                ) : (
                  // Sem arquivo de logo: o nome vira um wordmark.
                  <span
                    className={
                      'script' in p
                        ? 'font-serif text-2xl italic leading-none tracking-[-0.01em] text-paper'
                        : 'font-display text-lg font-semibold leading-none tracking-[-0.03em] text-paper'
                    }
                  >
                    {p.name}
                  </span>
                )}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
