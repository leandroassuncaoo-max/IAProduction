import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { NAV_LINKS, CONTACT_ANCHOR, SITE } from '@/lib/constants';
import Logo from '@/components/Logo';
import Magnetic from '@/components/Magnetic';

// A página inteira vira um "filme" de 1min30: o timecode do menu anda com o scroll.
const RUNTIME = 90;
const pad = (n: number) => String(n).padStart(2, '0');
const timecode = (s: number) =>
  `00:${pad(Math.floor(s / 60))}:${pad(Math.floor(s) % 60)}:${pad(Math.floor((s % 1) * 24))}`;

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>('#inicio');
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const tcRef = useRef<HTMLSpanElement>(null);

  // Barra de reprodução e timecode: atualizados direto no DOM, sem re-render a cada quadro.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      headerRef.current?.style.setProperty('--page', p.toFixed(4));
      if (tcRef.current) tcRef.current.textContent = timecode(p * RUNTIME);
      setScrolled(window.scrollY > 24);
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

  // Pílula do menu: mede o link ativo e desliza até ele.
  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const measure = () => {
      const el = nav.querySelector<HTMLElement>(`a[href="${active}"]`);
      setPill(el ? { left: el.offsetLeft, width: el.offsetWidth } : null);
    };
    measure();
    document.fonts?.ready.then(measure).catch(() => undefined);
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [active]);

  // Destaca no menu a última seção cujo topo já passou do meio da tela.
  // (Pelo scroll, e não por interseção, para não travar quando a página salta direto para o fim.)
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const mid = window.innerHeight * 0.5;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = NAV_LINKS[0].href as string;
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

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <header ref={headerRef} className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      {/* Barra de reprodução: quanto da página já passou. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-white/[0.04]">
        <div className="page-fill absolute inset-0 origin-left bg-gradient-to-r from-rec-700 via-rec-500 to-rec-400" />
        <span className="page-head absolute top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-rec-400" />
      </div>
      <div
        className={`mx-auto flex h-14 max-w-7xl items-center justify-between rounded-full pl-4 pr-2 transition-all duration-500 sm:h-16 sm:pl-5 ${
          scrolled || open
            ? 'border border-white/10 bg-ink-900/75 shadow-[0_10px_40px_-12px_rgba(0,0,0,0.8)] backdrop-blur-xl'
            : 'border border-transparent'
        }`}
      >
        <a href="#inicio" aria-label={`${SITE.brand}, voltar ao início`} onClick={() => setOpen(false)}>
          <Logo />
        </a>
        <span
          ref={tcRef}
          aria-hidden="true"
          className="mr-auto hidden pl-4 font-mono text-[10px] tabular-nums tracking-wider text-stone-500 xl:inline"
        >
          00:00:00:00
        </span>

        <nav ref={navRef} className="relative hidden items-center gap-0.5 lg:flex xl:mr-auto" aria-label="Menu principal">
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 rounded-full bg-white/[0.07] transition-[left,width,opacity] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
              pill ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ left: pill?.left ?? 0, width: pill?.width ?? 0 }}
          >
            <span className="absolute -top-[9px] left-1/2 h-[3px] w-7 -translate-x-1/2 rounded-full bg-rec-500 shadow-[0_0_14px_3px_rgba(255,77,46,0.65)]" />
            <span className="absolute -top-3 left-1/2 h-7 w-14 -translate-x-1/2 rounded-full bg-rec-500/20 blur-md" />
          </span>
          {NAV_LINKS.filter((l) => l.href !== '#inicio').map((link) => {
            const isActive = active === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'true' : undefined}
                className={`relative z-10 rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors ${
                  isActive ? 'text-paper' : 'text-stone-400 hover:text-paper'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Magnetic className="hidden sm:inline-flex">
            <a href={CONTACT_ANCHOR} className="btn-light px-5 py-2.5">
              Pedir diagnóstico
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </Magnetic>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/5 text-paper lg:hidden"
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={open}
            aria-controls="menu-mobile"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        id="menu-mobile"
        className={`mx-auto mt-2 max-w-7xl overflow-hidden rounded-3xl border border-white/10 bg-ink-900/95 backdrop-blur-xl transition-all duration-300 lg:hidden ${
          open ? 'max-h-[560px] opacity-100' : 'pointer-events-none max-h-0 opacity-0'
        }`}
      >
        <nav className="flex flex-col p-3" aria-label="Menu mobile">
          {NAV_LINKS.map((link, i) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="flex items-baseline gap-4 rounded-2xl px-4 py-3 text-lg font-medium text-paper transition-colors hover:bg-white/5"
            >
              <span className="font-mono text-[11px] text-stone-500">
                {String(i + 1).padStart(2, '0')}
              </span>
              {link.label}
            </a>
          ))}
          <a href={CONTACT_ANCHOR} onClick={() => setOpen(false)} className="btn-primary mt-2">
            Pedir diagnóstico
          </a>
        </nav>
      </div>
    </header>
  );
}
