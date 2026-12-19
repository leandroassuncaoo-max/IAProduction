import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { NAV_LINKS, CONTACT_ANCHOR, SITE } from '@/lib/constants';
import Logo from '@/components/Logo';

/**
 * Menu em pílula (referência: Dynamic Island TOC, 21st.dev).
 * Fechado, mostra em que parte da página a pessoa está e quanto já rolou (o anel).
 * Aberto, lista as seções. No desktop abre ao passar o mouse; no celular, ao tocar.
 */
export default function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>(NAV_LINKS[0].href);
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);

  // Anel de progresso e seção atual, calculados na rolagem.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      headerRef.current?.style.setProperty('--page', p.toFixed(4));

      // A seção atual é a última cujo topo já passou do meio da tela.
      const mid = window.innerHeight * 0.5;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current: string = NAV_LINKS[0].href;
      for (const link of NAV_LINKS) {
        const el = document.querySelector<HTMLElement>(link.href);
        if (el && (el.getBoundingClientRect().top <= mid || atEnd)) current = link.href;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Fecha com Esc ou ao clicar fora.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  const canHover = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const current = NAV_LINKS.find((l) => l.href === active) ?? NAV_LINKS[0];

  return (
    <header ref={headerRef} className="pointer-events-none fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6 sm:pt-5">
      {/* Véu no topo: o conteúdo some por baixo do menu em vez de bater no logo. */}
      <div aria-hidden="true" className="nav-veil absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-ink-950 from-45% to-transparent" />
      <div className="relative mx-auto flex h-12 max-w-7xl items-center justify-between">
        <a href="#inicio" aria-label={`${SITE.brand}, voltar ao início`} className="nav-logo pointer-events-auto">
          <Logo />
        </a>

        <nav
          ref={navRef}
          aria-label="Menu principal"
          className="pointer-events-auto relative lg:absolute lg:left-1/2 lg:-translate-x-1/2"
          onMouseEnter={() => canHover() && setOpen(true)}
          onMouseLeave={() => canHover() && setOpen(false)}
        >
          <button
            type="button"
            onClick={() => setOpen((v) => (canHover() ? true : !v))}
            aria-expanded={open}
            aria-controls="menu-secoes"
            className="flex h-11 items-center gap-2.5 rounded-full border border-white/10 bg-ink-900/80 pl-3 pr-3.5 text-sm font-medium text-paper shadow-[0_10px_40px_-12px_rgba(0,0,0,0.8)] backdrop-blur-xl transition-colors hover:border-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-rec-400"
          >
            <svg viewBox="0 0 18 18" className="h-[18px] w-[18px] -rotate-90" aria-hidden="true">
              <circle cx="9" cy="9" r="7" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="2" />
              <circle cx="9" cy="9" r="7" fill="none" stroke="#ff4d2e" strokeWidth="2" strokeLinecap="round" className="nav-ring" />
            </svg>
            <span className="min-w-[5.5rem] text-left">{current.label}</span>
            <ChevronDown className={`h-4 w-4 text-stone-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
          </button>

          {/* O pt-2 faz a lista encostar na pílula, para o mouse não "cair" no caminho. */}
          <div
            id="menu-secoes"
            className={`absolute right-0 top-full w-60 pt-2 transition-[opacity,transform] duration-200 lg:left-1/2 lg:right-auto lg:-translate-x-1/2 ${
              open ? 'opacity-100' : 'pointer-events-none -translate-y-1 opacity-0'
            }`}
          >
            <ul className="rounded-3xl border border-white/10 bg-ink-900/95 p-2 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl">
              {NAV_LINKS.map((link) => {
                const on = link.href === active;
                return (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={() => setOpen(false)}
                      aria-current={on ? 'true' : undefined}
                      tabIndex={open ? 0 : -1}
                      className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-[15px] transition-colors ${
                        on ? 'bg-white/[0.07] text-paper' : 'text-stone-300 hover:bg-white/[0.04] hover:text-paper'
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${on ? 'bg-rec-500' : 'bg-white/15'}`} />
                      {link.label}
                    </a>
                  </li>
                );
              })}
              <li className="mt-1 border-t border-white/[0.08] pt-2 sm:hidden">
                <a href={CONTACT_ANCHOR} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1} className="btn-primary w-full py-3">
                  Pedir diagnóstico
                </a>
              </li>
            </ul>
          </div>
        </nav>

        <a href={CONTACT_ANCHOR} className="btn-light pointer-events-auto hidden px-5 py-2.5 sm:inline-flex">
          Pedir diagnóstico
          <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>
    </header>
  );
}
