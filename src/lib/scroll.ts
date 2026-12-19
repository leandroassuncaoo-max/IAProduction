import Lenis from 'lenis';

/** Rolagem suave (inércia) da página. Fica desligada para quem pediu "reduzir movimento". */
let lenis: Lenis | null = null;

export function startSmoothScroll() {
  if (lenis || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  lenis = new Lenis({ autoRaf: true, lerp: 0.09, anchors: { offset: -80 } });
}

/** Trava ou libera a rolagem da página (menu aberto, vídeo em tela cheia). */
export function lockScroll(locked: boolean) {
  document.body.style.overflow = locked ? 'hidden' : '';
  if (locked) lenis?.stop();
  else lenis?.start();
}

/** Rola até uma posição da página, com a mesma suavidade da rolagem normal. */
export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y, { duration: 1.1 });
  else window.scrollTo({ top: y, behavior: 'smooth' });
}
