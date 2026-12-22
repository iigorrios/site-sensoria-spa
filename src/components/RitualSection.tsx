'use client';

import { useRef } from 'react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { useScrollStep } from '@/lib/useScrollStep';

const STEPS = 4;

/**
 * "O ritual Sensória": a tela fica presa (sticky) enquanto a pessoa rola, e as quatro etapas de toda
 * experiência se acendem uma por vez. O fundo vai do verde ao claro, como quem desacelera. O ramo de
 * eucalipto que aparece aqui é o do ScrollSprig, que acompanha a home inteira.
 * Todo o texto fica no HTML (bom para Google e leitores de tela); só a etapa atual aparece.
 */
export default function RitualSection() {
  const t = useTranslations('home.ritual');
  const ref = useRef<HTMLElement>(null);
  const step = useScrollStep(ref, STEPS, (p, el) => {
    // Depois da metade o fundo já está claro: o texto passa a ser escuro.
    el.dataset.light = p > 0.5 ? 'true' : 'false';
  });

  const items = Array.from({ length: STEPS }, (_, i) => ({
    word: t(`steps.${i}.word`),
    text: t(`steps.${i}.text`),
  }));

  return (
    <section
      id="ritual"
      ref={ref}
      data-light="false"
      aria-labelledby="ritual-title"
      className="group relative h-[380svh] bg-[linear-gradient(180deg,#5E7360_0%,#5E7360_22%,#DBE0DA_62%,#FFFFFF_85%,#FFFFFF_100%)]"
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="container-editorial relative z-10 flex h-full flex-col justify-center gap-6 pb-14 pt-24 md:pt-28 text-sensoria-white transition-colors duration-700 group-data-[light=true]:text-sensoria-graphite md:gap-10">
          <div className="flex items-center gap-4">
            <span className="font-sans text-xs uppercase tracking-wide3 text-sensoria-cream transition-colors duration-700 group-data-[light=true]:text-sensoria-green">
              {t('eyebrow')}
            </span>
            <span className="font-sans text-xs tabular-nums tracking-wide2 opacity-60">
              {String(step + 1).padStart(2, '0')} / {String(STEPS).padStart(2, '0')}
            </span>
          </div>

          <h2 id="ritual-title" className="sr-only">
            {t('title')}
          </h2>

          {/* As quatro etapas: a atual cheia, as outras apagadas. */}
          <ol className="flex flex-col gap-1 md:gap-2">
            {items.map((item, i) => (
              <li
                key={item.word}
                aria-current={i === step ? 'step' : undefined}
                className={cn(
                  'font-display text-[clamp(2.4rem,7.2vw,5.5rem)] leading-[1] tracking-display transition-all duration-700 ease-out',
                  i === step ? 'translate-x-0 opacity-100' : 'translate-x-3 opacity-20'
                )}
              >
                {item.word}
              </li>
            ))}
          </ol>

          {/* Texto da etapa atual, com altura fixa para nada pular. */}
          <div className="relative min-h-[7.5rem] max-w-md md:min-h-[6.5rem]">
            {items.map((item, i) => (
              <p
                key={item.word}
                aria-hidden={i !== step}
                className={cn(
                  'absolute inset-0 text-base leading-relaxed transition-all duration-700 md:text-lg',
                  'text-sensoria-white/85 group-data-[light=true]:text-sensoria-graphite/75',
                  i === step ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
                )}
              >
                {item.text}
              </p>
            ))}
          </div>

          {/* Barra de progresso das etapas. */}
          <div className="flex max-w-md gap-2" aria-hidden="true">
            {items.map((item, i) => (
              <span
                key={item.word}
                className={cn(
                  'h-0.5 flex-1 rounded-full transition-colors duration-700',
                  i <= step
                    ? 'bg-sensoria-cream group-data-[light=true]:bg-sensoria-green'
                    : 'bg-white/25 group-data-[light=true]:bg-sensoria-graphite/15'
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
