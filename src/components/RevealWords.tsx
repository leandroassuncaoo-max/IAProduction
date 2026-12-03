import { Children, cloneElement, isValidElement, type CSSProperties, type ReactNode } from 'react';

/**
 * Quebra um título em palavras para elas entrarem uma a uma, saindo do desfoque.
 * Mantém os elementos internos (como a palavra em serifa itálica), só quebrando o texto deles.
 * A animação dispara quando um ancestral `.reveal` ganha `.is-visible` (veja index.css).
 */
export default function RevealWords({ children }: { children: ReactNode }) {
  let index = 0;

  const walk = (node: ReactNode): ReactNode =>
    Children.map(node, (child) => {
      if (typeof child === 'string' || typeof child === 'number') {
        return String(child)
          .split(/(\s+)/)
          .map((part, k) =>
            part.trim() === '' ? (
              part
            ) : (
              <span key={k} className="w" style={{ '--wi': index++ } as CSSProperties}>
                {part}
              </span>
            )
          );
      }
      if (isValidElement<{ children?: ReactNode }>(child) && child.props.children !== undefined) {
        return cloneElement(child, undefined, walk(child.props.children));
      }
      return child;
    });

  return <>{walk(children)}</>;
}
