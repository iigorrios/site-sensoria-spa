import {
  adicionais,
  jornadas,
  terapias,
  estetica,
  venitJornadas,
  type Experience,
  type Locale,
} from '@/data/experiences';
import { clubs, giftback } from '@/data/clubes';
import { units } from '@/data/units';

export type SearchGroup = 'experiences' | 'addons' | 'clubs' | 'units' | 'pages' | 'faq';

export interface SearchEntry {
  group: SearchGroup;
  title: string;
  subtitle?: string;
  /** Caminho sem locale (o Link do next-intl acrescenta). */
  href: string;
  /** Texto normalizado onde a busca procura. */
  haystack: string;
}

/** Minúsculas e sem acento: "drenagem" acha "Drenagem", "icarai" acha "Icaraí". */
export function normalize(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** Todas as palavras digitadas precisam aparecer no texto. */
export function matches(haystack: string, query: string): boolean {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return words.length > 0 && words.every((w) => haystack.includes(w));
}

const hay = (...parts: (string | string[] | undefined)[]) =>
  normalize(parts.flat().filter(Boolean).join(' '));

/** Textos de um campo localizado nos 3 idiomas (a busca acha "drainage" no site em PT e vice-versa). */
const all = (field?: Record<Locale, string | string[]>) => (field ? Object.values(field).flat() : []);

/** Textos de páginas do site (título + palavras-chave), por idioma. */
const PAGES: { href: string; title: Record<Locale, string>; keywords: Record<Locale, string> }[] = [
  {
    href: '/jornadas',
    title: { pt: 'Jornadas Sensoriais', en: 'Sensory Journeys', es: 'Jornadas Sensoriales' },
    keywords: { pt: 'jornada day spa presente casal ritual', en: 'journey day spa gift couple ritual', es: 'jornada day spa regalo pareja ritual' },
  },
  {
    href: '/terapias',
    title: { pt: 'Terapias Corporais', en: 'Body Therapies', es: 'Terapias Corporales' },
    keywords: { pt: 'terapia massagem relaxante', en: 'therapy massage relaxing', es: 'terapia masaje relajante' },
  },
  {
    href: '/estetica-facial',
    title: { pt: 'Estética Facial', en: 'Facial Aesthetics', es: 'Estética Facial' },
    keywords: { pt: 'estética facial limpeza de pele microagulhamento peeling lábios ipanema', en: 'facial aesthetics skin cleansing microneedling peeling lips ipanema', es: 'estética facial limpieza de piel microagujas peeling labios ipanema' },
  },
  {
    href: '/clubes',
    title: { pt: 'Clubes Sensória', en: 'Sensória Clubs', es: 'Clubes Sensória' },
    keywords: { pt: 'clube plano sessões bônus pix parcelamento giftback cashback voucher', en: 'club plan sessions bonus pix installments giftback cashback voucher', es: 'club plan sesiones bono pix cuotas giftback cashback voucher' },
  },
  {
    href: '/unidades',
    title: { pt: 'Unidades', en: 'Locations', es: 'Sedes' },
    keywords: { pt: 'unidade endereço horário como chegar rio niterói', en: 'location address hours directions rio niterói', es: 'sede dirección horario cómo llegar río niterói' },
  },
  {
    href: '/faq',
    title: { pt: 'Dúvidas frequentes', en: 'FAQ', es: 'Preguntas frecuentes' },
    keywords: { pt: 'dúvidas perguntas faq', en: 'questions faq', es: 'preguntas dudas faq' },
  },
  {
    href: '/contato',
    title: { pt: 'Contato', en: 'Contact', es: 'Contacto' },
    keywords: { pt: 'contato whatsapp telefone e-mail agendar', en: 'contact whatsapp phone email book', es: 'contacto whatsapp teléfono correo reservar' },
  },
  {
    href: '/sobre',
    title: { pt: 'Quem Somos', en: 'About us', es: 'Quiénes somos' },
    keywords: { pt: 'sobre história sensória', en: 'about story sensória', es: 'sobre historia sensória' },
  },
];

const CLUB_SUB: Record<Locale, (sessions: number, min: number) => string> = {
  pt: (s, m) => `${s} sessões de ${m} min`,
  en: (s, m) => `${s} sessions of ${m} min`,
  es: (s, m) => `${s} sesiones de ${m} min`,
};

function experienceEntry(exp: Experience, locale: Locale): SearchEntry {
  return {
    group: 'experiences',
    title: exp.name[locale],
    subtitle: exp.subtitle[locale],
    href: `/experiencias/${exp.slug}`,
    haystack: hay(all(exp.name), all(exp.subtitle), all(exp.description), all(exp.includes), all(exp.benefits), all(exp.exclusive)),
  };
}

/**
 * Monta o índice da busca do site no idioma atual.
 * @param faqItems perguntas e respostas da FAQ (vêm das mensagens do next-intl).
 */
export function buildSearchIndex(locale: Locale, faqItems: { q: string; a: string }[]): SearchEntry[] {
  return [
    ...[...jornadas, ...venitJornadas, ...terapias, ...estetica].map((exp) => experienceEntry(exp, locale)),
    ...adicionais.map<SearchEntry>((a) => ({
      group: 'addons',
      title: a.name[locale],
      subtitle: a.description[locale],
      href: `/experiencias?q=${encodeURIComponent(a.name[locale])}`,
      haystack: hay(all(a.name), all(a.description)),
    })),
    ...clubs.map<SearchEntry>((c) => ({
      group: 'clubs',
      title: c.name,
      subtitle: CLUB_SUB[locale](c.totalSessions, c.minutes),
      href: '/clubes',
      haystack: hay(c.name, 'clube club', all(c.tagline), all(c.pixBonus)),
    })),
    {
      group: 'clubs',
      title: 'Giftback',
      subtitle: giftback.description[locale],
      href: '/clubes',
      haystack: hay('giftback cashback voucher', all(giftback.description)),
    },
    ...units.map<SearchEntry>((u) => ({
      group: 'units',
      title: u.name,
      subtitle: u.address,
      href: '/unidades',
      haystack: hay(u.name, all(u.city), u.address),
    })),
    ...PAGES.map<SearchEntry>((p) => ({
      group: 'pages',
      title: p.title[locale],
      href: p.href,
      haystack: hay(all(p.title), all(p.keywords)),
    })),
    ...faqItems.map<SearchEntry>((f) => ({
      group: 'faq',
      title: f.q,
      href: '/faq',
      haystack: hay(f.q, f.a),
    })),
  ];
}
