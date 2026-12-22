import type { LocalizedText } from './experiences';

export interface Club {
  slug: 'clube-30' | 'clube-50' | 'clube-60';
  name: string;
  /** Duração da sessão, em minutos. */
  minutes: number;
  tagline: LocalizedText;
  /** Sessões que você paga. */
  investSessions: number;
  /** Sessões de bônus. */
  bonusSessions: number;
  /** Total de sessões (invest + bônus). */
  totalSessions: number;
  /** Valor à vista total. */
  price: number;
  /** Valor por sessão. */
  perSession: number;
  /** Validade do plano na Belle, em meses. */
  validityMonths: number;
  /** Máximo de parcelas sem juros (Asaas: até 5x, parcela mínima de R$ 200). */
  maxInstallments: number;
  /** Bônus exclusivo no PIX. */
  pixBonus: LocalizedText;
  featured?: boolean;
  accent: string;
}

export const clubs: Club[] = [
  {
    slug: 'clube-30',
    name: 'Clube 30',
    minutes: 30,
    tagline: {
      pt: 'Seu clube de bem-estar',
      en: 'Your wellness club',
      es: 'Tu club de bienestar',
    },
    investSessions: 5,
    bonusSessions: 2,
    totalSessions: 7,
    price: 700,
    perSession: 100,
    validityMonths: 3,
    maxInstallments: 3,
    pixBonus: {
      pt: '+ 02 experiências Aura 10 min',
      en: '+ 02 Aura 10-min experiences',
      es: '+ 02 experiencias Aura 10 min',
    },
    accent: '#C9A227',
  },
  {
    slug: 'clube-50',
    name: 'Clube 50',
    minutes: 50,
    tagline: {
      pt: 'Seu refúgio de bem-estar',
      en: 'Your wellness refuge',
      es: 'Tu refugio de bienestar',
    },
    investSessions: 7,
    bonusSessions: 3,
    totalSessions: 10,
    price: 1666,
    perSession: 166.6,
    validityMonths: 12,
    maxInstallments: 5,
    pixBonus: {
      pt: '+ 01 sessão de 50 min',
      en: '+ 01 50-min session',
      es: '+ 01 sesión de 50 min',
    },
    accent: '#8A8F98',
  },
  {
    slug: 'clube-60',
    name: 'Clube 60',
    minutes: 60,
    featured: true,
    tagline: {
      pt: 'O cuidado que transforma',
      en: 'The care that transforms',
      es: 'El cuidado que transforma',
    },
    investSessions: 11,
    bonusSessions: 5,
    totalSessions: 16,
    price: 3080,
    perSession: 192.5,
    validityMonths: 12,
    maxInstallments: 5,
    pixBonus: {
      pt: '+ 02 sessões de 60 min',
      en: '+ 02 60-min sessions',
      es: '+ 02 sesiones de 60 min',
    },
    accent: '#2E9E82',
  },
];

/** Oferta de entrada — cashback em vouchers. */
export const giftback = {
  invest: 280,
  benefits: 200,
  vouchers: 2,
  voucherValue: 100,
  minutes: 60,
  validityDays: 60,
  description: {
    pt: 'Ao escolher uma experiência de 60 min, você recebe 2 vouchers de R$ 100 para usar nas suas próximas experiências.',
    en: 'Choose a 60-min experience and receive 2 vouchers of R$ 100 to use on your next experiences.',
    es: 'Al elegir una experiencia de 60 min, recibes 2 vouchers de R$ 100 para usar en tus próximas experiencias.',
  } as LocalizedText,
};
