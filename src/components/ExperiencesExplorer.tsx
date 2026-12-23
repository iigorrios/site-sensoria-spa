'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { Search, X } from 'lucide-react';
import ExperienceCard from '@/components/ExperienceCard';
import { formatBRL, cn } from '@/lib/utils';
import {
  jornadas,
  terapias,
  estetica,
  adicionais,
  venitJornadas,
  type Addon,
  type Experience,
  type Locale,
} from '@/data/experiences';

type Tab = 'journeys' | 'therapies' | 'esthetics' | 'addons';

/** Minúsculas e sem acento, para "drenagem" achar "Drenagem" e "massagem" achar "Massagem". */
function normalize(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** Texto pesquisável da experiência, nos 3 idiomas (nome, subtítulo, descrição, inclui e benefícios). */
function experienceHaystack(exp: Experience): string {
  return normalize(
    [
      ...Object.values(exp.name),
      ...Object.values(exp.subtitle),
      ...Object.values(exp.description),
      ...Object.values(exp.includes ?? {}).flat(),
      ...Object.values(exp.benefits ?? {}).flat(),
    ].join(' ')
  );
}

function addonHaystack(a: Addon): string {
  return normalize([...Object.values(a.name), ...Object.values(a.description)].join(' '));
}

/** Todas as palavras da busca precisam aparecer no texto. */
function matches(haystack: string, query: string): boolean {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return words.length > 0 && words.every((w) => haystack.includes(w));
}

const searchableExperiences = [...jornadas, ...venitJornadas, ...terapias, ...estetica].map((exp) => ({
  exp,
  haystack: experienceHaystack(exp),
}));
const searchableAddons = adicionais.map((a) => ({ a, haystack: addonHaystack(a) }));

function AddonCard({ a, index, locale }: { a: Addon; index: number; locale: Locale }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.5 }}
      className="flex items-start justify-between gap-6 rounded-2xl border border-sensoria-fog bg-sensoria-white p-6"
    >
      <div>
        <h3 className="font-display text-xl tracking-display text-sensoria-graphite">{a.name[locale]}</h3>
        <p className="mt-2 text-sm leading-relaxed text-sensoria-graphite/70">{a.description[locale]}</p>
      </div>
      <div className="shrink-0 text-right">
        {a.prices.map((p, idx) => (
          <div key={idx}>
            {p.duration && (
              <span className="block font-sans text-xs uppercase tracking-wide2 text-sensoria-graphite/50">
                {p.duration}
              </span>
            )}
            <span className="font-display text-xl text-sensoria-green">
              {formatBRL(p.individual ?? p.value ?? 0)}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

export default function ExperiencesExplorer() {
  const t = useTranslations('experiences');
  const tc = useTranslations('common');
  const locale = useLocale() as Locale;
  const [tab, setTab] = useState<Tab>('journeys');
  const [query, setQuery] = useState('');

  // Busca vinda da URL (?q=drenagem), ex.: link da lupa no cabeçalho.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('q');
    if (q) setQuery(q);
  }, []);

  const searching = query.trim().length > 0;
  const results = useMemo(() => {
    if (!searching) return { experiences: [], addons: [] };
    return {
      experiences: searchableExperiences.filter((x) => matches(x.haystack, query)).map((x) => x.exp),
      addons: searchableAddons.filter((x) => matches(x.haystack, query)).map((x) => x.a),
    };
  }, [query, searching]);
  const resultCount = results.experiences.length + results.addons.length;

  const tabs: { key: Tab; label: string; intro: string }[] = [
    { key: 'journeys', label: t('tabsJourneys'), intro: t('journeysIntro') },
    { key: 'therapies', label: t('tabsTherapies'), intro: t('therapiesIntro') },
    { key: 'esthetics', label: t('tabsEsthetics'), intro: t('estheticsIntro') },
    { key: 'addons', label: t('tabsAddons'), intro: t('addonsIntro') },
  ];
  const active = tabs.find((x) => x.key === tab)!;

  return (
    <div>
      {/* Busca */}
      <div id="busca" className="relative mb-8 max-w-xl scroll-mt-32">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-sensoria-graphite/40" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('searchPlaceholder')}
          aria-label={t('searchPlaceholder')}
          className="w-full rounded-full border border-sensoria-fog bg-sensoria-white py-3 pl-11 pr-11 font-sans text-base text-sensoria-graphite placeholder:text-sensoria-graphite/40 focus:border-sensoria-green focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {searching && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label={t('searchClear')}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-sensoria-graphite/50 hover:text-sensoria-graphite"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {searching ? (
        <div>
          <p className="text-sensoria-graphite/70" aria-live="polite">
            {resultCount > 0 ? t('searchResults', { count: resultCount, query: query.trim() }) : t('searchEmpty', { query: query.trim() })}
          </p>
          {results.experiences.length > 0 && (
            <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {results.experiences.map((exp, i) => (
                <ExperienceCard key={exp.slug} exp={exp} index={i} />
              ))}
            </div>
          )}
          {results.addons.length > 0 && (
            <div className="mt-12">
              <h3 className="font-sans text-xs uppercase tracking-wide3 text-sensoria-green">{t('tabsAddons')}</h3>
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                {results.addons.map((a, i) => (
                  <AddonCard key={a.slug} a={a} index={i} locale={locale} />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-sensoria-fog">
            {tabs.map((x) => (
              <button
                key={x.key}
                onClick={() => setTab(x.key)}
                data-cursor="hover"
                className={cn(
                  'relative px-5 py-3 font-sans text-sm tracking-wide transition-colors',
                  tab === x.key ? 'text-sensoria-green' : 'text-sensoria-graphite/50 hover:text-sensoria-graphite'
                )}
              >
                {x.label}
                {tab === x.key && (
                  <motion.span
                    layoutId="tab-underline"
                    className="absolute -bottom-px left-0 h-0.5 w-full bg-sensoria-green"
                  />
                )}
              </button>
            ))}
          </div>

          <p className="mt-6 max-w-xl text-sensoria-graphite/70">{active.intro}</p>

          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="mt-10"
            >
              {tab === 'journeys' && (
                <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                  {jornadas.map((exp, i) => (
                    <ExperienceCard key={exp.slug} exp={exp} index={i} />
                  ))}
                </div>
              )}

              {tab === 'therapies' && (
                <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                  {terapias.map((exp, i) => (
                    <ExperienceCard key={exp.slug} exp={exp} index={i} />
                  ))}
                </div>
              )}

              {tab === 'esthetics' && (
                <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                  {estetica.map((exp, i) => (
                    <ExperienceCard key={exp.slug} exp={exp} index={i} />
                  ))}
                </div>
              )}

              {tab === 'addons' && (
                <div className="grid gap-6 md:grid-cols-2">
                  {adicionais.map((a, i) => (
                    <AddonCard key={a.slug} a={a} index={i} locale={locale} />
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </>
      )}

      {/* nota comum: o que toda experiência inclui */}
      {(searching || (tab !== 'addons' && tab !== 'esthetics')) && (
        <div className="mt-16 rounded-2xl bg-sensoria-fog/50 p-8 md:p-10">
          <h3 className="font-display text-2xl tracking-display text-sensoria-graphite">
            {t('alsoIncluded')}
          </h3>
          <ul className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-sensoria-graphite/80">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sensoria-green" />
                {t(`alsoIncludedList.${i}`)}
              </li>
            ))}
          </ul>
          <p className="sr-only">{tc('prices')}</p>
        </div>
      )}
    </div>
  );
}
