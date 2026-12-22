'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

/** Capítulos da home, na ordem da página. O id é o da seção; o rótulo vem de `chapters.<id>`. */
const CHAPTERS = ['inicio', 'ritual', 'experiencias', 'natureza', 'elementos', 'presente', 'unidades', 'agendar'] as const;

/**
 * Navegação lateral por capítulos (só no computador). Mostra em que parte da home a pessoa está e leva
 * a qualquer capítulo com um clique. Fundo claro translúcido: legível sobre o vídeo, o verde e o branco.
 */
export default function ChapterNav() {
  const t = useTranslations('chapters');
  const [active, setActive] = useState<string>(CHAPTERS[0]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      // Conta como "atual" a seção que cruza a faixa do meio da tela.
      { rootMargin: '-45% 0px -50% 0px' }
    );
    for (const id of CHAPTERS) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, []);

  const go = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <nav
      aria-label={t('label')}
      className="pointer-events-none fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 lg:block xl:right-6"
    >
      <ol className="pointer-events-auto flex flex-col items-end gap-2.5 rounded-2xl bg-sensoria-white/75 px-3 py-3 shadow-sm backdrop-blur-md">
        {CHAPTERS.map((id, i) => {
          const isActive = active === id;
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => go(id)}
                data-cursor="hover"
                aria-current={isActive ? 'true' : undefined}
                className="group relative flex h-4 items-center justify-end text-sensoria-graphite"
              >
                <span
                  className={cn(
                    // Rótulo fora da pílula, à esquerda: a pílula fica estreita e o rótulo não ocupa espaço quando some.
                    'pointer-events-none absolute right-full mr-4 whitespace-nowrap rounded-full bg-sensoria-white/85 px-2.5 py-1 font-sans text-[11px] uppercase tracking-wide2 shadow-sm backdrop-blur-md transition-all duration-500',
                    isActive ? 'translate-x-0 opacity-100' : 'translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
                  )}
                >
                  <span className="mr-1.5 tabular-nums opacity-60">{String(i + 1).padStart(2, '0')}</span>
                  {t(id)}
                </span>
                <span
                  className={cn(
                    'block h-px transition-all duration-500',
                    isActive ? 'w-8 bg-sensoria-green' : 'w-4 bg-sensoria-graphite/30 group-hover:w-6 group-hover:bg-sensoria-graphite/60'
                  )}
                />
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
