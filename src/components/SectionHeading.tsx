import type { ReactNode } from 'react';
import RevealWords from '@/components/RevealWords';

type Props = {
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: 'left' | 'center';
  className?: string;
};

/** Cabeçalho de seção: rótulo curto com o ponto de REC, título e texto de apoio. */
export default function SectionHeading({
  label,
  title,
  intro,
  align = 'left',
  className = '',
}: Props) {
  const centered = align === 'center';
  return (
    <div className={`reveal ${centered ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'} ${className}`}>
      <span className="eyebrow">
        <span className="eyebrow-dot" />
        {label}
      </span>
      <h2 className="heading-lg mt-5 text-balance">
        <RevealWords>{title}</RevealWords>
      </h2>
      {intro && <p className={`body-lg mt-5 ${centered ? 'mx-auto max-w-2xl' : 'max-w-2xl'}`}>{intro}</p>}
    </div>
  );
}
