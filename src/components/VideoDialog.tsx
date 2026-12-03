import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, ArrowRight } from 'lucide-react';

export type DialogVideo = { src: string; poster: string; title: string; subtitle: string };

/**
 * Player em tela cheia para as apresentações (referência: Hero Video Dialog, 21st.dev).
 * Abre com som, fecha com Esc, clique fora ou no X, e devolve o foco a quem abriu.
 * `next` mostra um atalho para a próxima apresentação.
 */
export default function VideoDialog({
  video,
  onClose,
  next,
}: {
  video: DialogVideo | null;
  onClose: () => void;
  next?: { label: string; go: () => void };
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    if (!video) return;
    opener.current = opener.current ?? document.activeElement;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [video, onClose]);

  // Ao fechar de vez, devolve o foco ao card que abriu o vídeo.
  useEffect(() => {
    if (video || !opener.current) return;
    (opener.current as HTMLElement).focus?.();
    opener.current = null;
  }, [video]);

  if (!video) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${video.title}: ${video.subtitle}`}
      className="dialog-in fixed inset-0 z-[80] flex items-center justify-center bg-ink-950/90 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div className="dialog-panel relative flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
        <div className="viewfinder dialog-frame relative aspect-[9/16] overflow-hidden rounded-[28px] border border-white/10 bg-black shadow-[0_40px_140px_-30px_rgba(255,77,46,0.45)]">
          <span className="vf-b" />
          <video
            key={video.src}
            className="absolute inset-0 h-full w-full object-cover"
            src={video.src}
            poster={video.poster}
            autoPlay
            controls
            playsInline
            aria-label={`${video.title}: ${video.subtitle}`}
          />
        </div>

        <div className="mt-4 flex w-full items-center justify-between gap-4">
          <div>
            <p className="font-display text-lg font-semibold tracking-tight text-paper">{video.title}</p>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-rec-400">{video.subtitle}</p>
          </div>
          {next && (
            <button
              type="button"
              onClick={next.go}
              className="flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-paper transition-colors hover:border-white/40 hover:bg-white/5"
            >
              {next.label}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Fechar vídeo"
          className="absolute -right-3 -top-3 grid h-11 w-11 place-items-center rounded-full bg-paper text-ink-950 shadow-xl transition-transform hover:scale-105 sm:-right-14 sm:top-0"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </div>,
    document.body
  );
}
