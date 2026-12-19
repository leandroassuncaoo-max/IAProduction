import { useEffect, useState, type RefObject } from 'react';

/**
 * Diz quando um elemento está chegando perto da tela (por padrão, a uma tela e meia de distância).
 * Depois que vira verdadeiro, não volta. Serve para só começar a baixar os vídeos de uma seção
 * quando ela está para aparecer, em vez de baixar tudo na abertura da página.
 */
export function useNear(ref: RefObject<Element>, rootMargin = '150% 0px') {
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    if (typeof IntersectionObserver === 'undefined') {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setNear(true);
      },
      { rootMargin }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin, near]);

  return near;
}
