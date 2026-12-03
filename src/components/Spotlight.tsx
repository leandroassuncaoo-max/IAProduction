import type { CSSProperties } from 'react';

/**
 * Luz de estúdio que segue o cursor dentro de um card.
 * Uso: o card recebe a classe `spot` e `onPointerMove={trackSpotlight}` (de @/lib/spotlight),
 * e <Spotlight /> entra como primeiro filho. No toque, nada acontece.
 */
export default function Spotlight({ size = 380, tone = 'dark' }: { size?: number; tone?: 'dark' | 'light' }) {
  const style = { '--spot': `${size}px` } as CSSProperties;
  return (
    <>
      <span aria-hidden="true" className={`spotlight-fill ${tone === 'light' ? 'spotlight-fill--light' : ''}`} style={style} />
      <span aria-hidden="true" className="spotlight-ring" style={style} />
    </>
  );
}
