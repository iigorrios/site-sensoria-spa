'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocale, useMessages, useTranslations } from 'next-intl';
import { ArrowRight, Search, X } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { cn } from '@/lib/utils';
import { buildSearchIndex, matches, type SearchGroup } from '@/lib/site-search';
import type { Locale } from '@/data/experiences';

const GROUP_ORDER: SearchGroup[] = ['experiences', 'addons', 'clubs', 'units', 'pages', 'faq'];
const MAX_PER_GROUP = 8;

/** Lupa do cabeçalho: abre a busca do site inteiro (experiências, adicionais, clubes, unidades, páginas e FAQ). */
export default function SiteSearch({ light }: { light?: boolean }) {
  const t = useTranslations('search');
  const locale = useLocale() as Locale;
  const messages = useMessages() as { faq?: { items?: Record<string, { q: string; a: string }> } };
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const index = useMemo(
    () => buildSearchIndex(locale, Object.values(messages.faq?.items ?? {})),
    [locale, messages]
  );

  const groups = useMemo(() => {
    if (!query.trim()) return [];
    const found = index.filter((e) => matches(e.haystack, query));
    return GROUP_ORDER.map((g) => ({ group: g, items: found.filter((e) => e.group === g).slice(0, MAX_PER_GROUP) })).filter(
      (g) => g.items.length > 0
    );
  }, [index, query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const id = window.setTimeout(() => inputRef.current?.focus(), 50);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(id);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    setQuery('');
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        data-cursor="hover"
        aria-label={t('open')}
        className={cn('p-1 transition-opacity hover:opacity-70', light ? 'text-sensoria-white' : 'text-sensoria-graphite')}
      >
        <Search className="h-5 w-5" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[70] flex items-start justify-center bg-sensoria-graphite/40 px-4 pt-20 backdrop-blur-sm md:pt-28"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            role="dialog"
            aria-modal="true"
            aria-label={t('open')}
          >
            <motion.div
              className="flex max-h-[75vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-sensoria-white shadow-2xl"
              initial={{ y: -16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -16, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative flex items-center border-b border-sensoria-fog">
                <Search className="pointer-events-none absolute left-5 h-5 w-5 text-sensoria-graphite/40" />
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('placeholder')}
                  aria-label={t('placeholder')}
                  className="w-full bg-transparent py-5 pl-14 pr-14 font-sans text-base text-sensoria-graphite placeholder:text-sensoria-graphite/40 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
                />
                <button
                  type="button"
                  onClick={close}
                  aria-label={t('close')}
                  className="absolute right-4 rounded-full p-1.5 text-sensoria-graphite/50 hover:text-sensoria-graphite"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="overflow-y-auto overscroll-contain px-3 py-3" data-lenis-prevent>
                {!query.trim() && <p className="px-3 py-4 text-sm text-sensoria-graphite/60">{t('hint')}</p>}
                {query.trim() && groups.length === 0 && (
                  <p className="px-3 py-4 text-sm text-sensoria-graphite/60" aria-live="polite">
                    {t('empty', { query: query.trim() })}
                  </p>
                )}
                {groups.map(({ group, items }) => (
                  <div key={group} className="mb-2">
                    <h3 className="px-3 pb-1 pt-3 font-sans text-[11px] uppercase tracking-wide3 text-sensoria-green">
                      {t(`groups.${group}`)}
                    </h3>
                    <ul>
                      {items.map((item, i) => (
                        <li key={`${item.href}-${i}`}>
                          <Link
                            href={item.href}
                            onClick={close}
                            className="group flex items-center justify-between gap-4 rounded-xl px-3 py-2.5 hover:bg-sensoria-fog/50 focus:bg-sensoria-fog/50 focus:outline-none"
                          >
                            <span className="min-w-0">
                              <span className="block truncate font-display text-lg text-sensoria-graphite">{item.title}</span>
                              {item.subtitle && (
                                <span className="block truncate text-sm text-sensoria-graphite/60">{item.subtitle}</span>
                              )}
                            </span>
                            <ArrowRight className="h-4 w-4 flex-none text-sensoria-graphite/30 transition-transform group-hover:translate-x-0.5 group-hover:text-sensoria-green" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
