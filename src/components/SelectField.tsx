import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown } from 'lucide-react';

type Option = { value: string; label: string };

/**
 * Seletor no visual do site, no lugar do <select> nativo (que abre a lista com a cara do sistema).
 * Funciona como um combobox: abre com clique, Enter, espaço ou setas; setas navegam, Enter escolhe,
 * Esc fecha. O valor vai num <input hidden> com `name`, então o FormData do formulário continua igual.
 * Quando o formulário é limpo (form.reset()), o seletor volta para o placeholder.
 */
export default function SelectField({
  id,
  name,
  options,
  placeholder,
}: {
  id: string;
  name: string;
  options: Option[];
  placeholder: string;
}) {
  const [value, setValue] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const selected = options.find((o) => o.value === value);

  // Fecha ao clicar fora.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  // Volta ao vazio quando o formulário é limpo depois do envio.
  useEffect(() => {
    const form = rootRef.current?.closest('form');
    if (!form) return;
    const onReset = () => setValue('');
    form.addEventListener('reset', onReset);
    return () => form.removeEventListener('reset', onReset);
  }, []);

  const show = () => {
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };
  const choose = (i: number) => {
    setValue(options[i].value);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        show();
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(options.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActive(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActive(options.length - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choose(active);
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      if (e.key === 'Escape') e.preventDefault();
      setOpen(false);
    }
  };

  return (
    <div ref={rootRef} className={`relative ${open ? 'z-30' : ''}`}>
      <input type="hidden" name={name} value={value} />
      <button
        ref={buttonRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        className={`form-input flex items-center justify-between gap-3 text-left ${
          open ? 'border-rec-500/60 ring-4 ring-rec-500/10' : ''
        }`}
      >
        <span className={selected ? 'text-paper' : 'text-stone-500'}>{selected?.label ?? placeholder}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-stone-400 transition-transform duration-300 ${open ? 'rotate-180 text-rec-400' : ''}`}
          aria-hidden="true"
        />
      </button>

      <ul
        id={listId}
        role="listbox"
        aria-labelledby={id}
        className={`select-pop absolute inset-x-0 top-[calc(100%+0.5rem)] max-h-[min(24rem,60svh)] overflow-auto rounded-2xl [scrollbar-color:rgba(255,255,255,0.15)_transparent] [scrollbar-width:thin] border border-white/10 bg-ink-800/95 p-1.5 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl ${
          open ? 'is-open' : 'pointer-events-none'
        }`}
      >
        {options.map((o, i) => {
          const isSelected = o.value === value;
          return (
            <li
              key={o.value}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={isSelected}
              onPointerEnter={() => setActive(i)}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => choose(i)}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors ${
                i === active ? 'bg-white/[0.07] text-paper' : 'text-stone-300'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors ${
                    isSelected ? 'bg-rec-500' : i === active ? 'bg-white/30' : 'bg-white/10'
                  }`}
                />
                {o.label}
              </span>
              {isSelected && <Check className="h-4 w-4 shrink-0 text-rec-400" aria-hidden="true" />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
