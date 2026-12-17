import { ArrowUpRight, MapPin, MessageCircle, ShoppingBag, Sparkles } from 'lucide-react';
import { siteConfig } from '@/config/site';
import { socialItems } from '@/components/ui/SocialLinks';
import { whatsappLink } from '@/lib/whatsapp';
import { formatBRL } from '@/lib/utils';
import { jornadas, terapias, getStartingPrice } from '@/data/experiences';
import { clubs } from '@/data/clubes';
import { units } from '@/data/units';

/** Acrescenta UTMs de link-in-bio (Instagram) para a atribuição fluir nos formulários. */
function withUtm(url: string, content?: string): string {
  // A query precisa vir antes do #hash, senão os UTMs não chegam ao servidor/formulário.
  const [path, hash] = url.split('#');
  const sep = path.includes('?') ? '&' : '?';
  const extra = content ? `&utm_content=${content}` : '';
  return `${path}${sep}utm_source=instagram&utm_medium=bio${extra}${hash ? `#${hash}` : ''}`;
}

/** "A partir de" calculado dos dados do site (que seguem a Belle). */
const minPrice = (list: typeof terapias) => Math.min(...list.map(getStartingPrice));
const minClubSession = Math.min(...clubs.map((c) => c.perSession));

const WHATSAPP_BIO = 'Olá! Vim pelo Instagram e quero agendar minha experiência no Sensória Spa.';
const WHATSAPP_GIFT = 'Olá! Vim pelo Instagram e quero presentear com o Cartão Presente Sensória.';

interface FeatureCard {
  key: string;
  eyebrow: string;
  title: string;
  sub: string;
  cta: string;
  price?: string;
  image: string;
  href: string;
  external?: boolean;
}

const featureCards: FeatureCard[] = [
  {
    key: 'terapias',
    eyebrow: 'Terapias Corporais',
    title: 'Alívio para o corpo, paz para a mente',
    sub: 'Massagens para relaxar, soltar tensões e dormir melhor.',
    cta: 'Ver terapias',
    price: `a partir de ${formatBRL(minPrice(terapias))}`,
    image: '/images/lp/terapias.jpg',
    href: withUtm('/pt/terapias', 'terapias'),
  },
  {
    key: 'jornadas',
    eyebrow: 'Jornadas Sensoriais',
    title: 'Um spa day para viver a dois',
    sub: 'Rituais completos para presentear, celebrar ou se dar um dia só seu.',
    cta: 'Ver jornadas',
    price: `a partir de ${formatBRL(minPrice(jornadas))}`,
    image: '/images/lp/jornadas.png',
    href: withUtm('/pt/jornadas', 'jornadas'),
  },
  {
    key: 'clubes',
    eyebrow: 'Clubes Sensória',
    title: 'Cuidado contínuo, com sessões-bônus',
    sub: 'Pacotes de 7 a 16 sessões e vantagens exclusivas no PIX.',
    cta: 'Ver clubes',
    price: `a partir de ${formatBRL(minClubSession)}/sessão`,
    image: '/images/gallery/ambiente.jpg',
    href: withUtm('/pt/clubes', 'clubes'),
  },
  {
    key: 'presente',
    eyebrow: 'Cartão Presente',
    title: 'O presente que chega em 24h',
    sub: 'Com carta e lacre em cera. Você escolhe a experiência.',
    cta: 'Quero presentear',
    image: '/images/gift/cartao_presente.png',
    href: whatsappLink(WHATSAPP_GIFT),
    external: true,
  },
];

/** Ruído sutil (SVG) para dar textura ao fundo. */
const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")";

const fadeUp = (i: number) => ({ animationDelay: `${80 + i * 70}ms` });

export default function BioPage() {
  const agendarHref = withUtm('/pt#agendar', 'agendar');
  let i = 0;

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#2E3B30] text-sensoria-white">
      {/* Fundo: brilhos de luz, textura e skyline do Rio */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-sensoria-cream/25 blur-[120px] motion-safe:animate-glow-pulse" />
        <div className="absolute -right-40 top-[38%] h-[460px] w-[460px] rounded-full bg-sensoria-green/70 blur-[130px] motion-safe:animate-glow-pulse [animation-delay:2s]" />
        <div className="absolute inset-0 opacity-[0.07] mix-blend-overlay" style={{ backgroundImage: NOISE }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/decor/icone-rj.png"
          alt=""
          className="absolute bottom-0 right-0 h-[220px] w-auto max-w-none opacity-[0.12] [filter:brightness(0)_invert(1)] md:h-auto md:w-full"
        />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[460px] flex-col items-center px-5 pb-16 pt-12">
        {/* Perfil */}
        <div className="animate-fade-up" style={fadeUp(i++)}>
          <div className="relative h-24 w-24">
            <div className="absolute -inset-[3px] rounded-full bg-[conic-gradient(from_0deg,#FFF6C4,#AEBCAF,#5E7360,#FFF6C4)] motion-safe:animate-spin-slow" />
            <div className="absolute inset-0 rounded-full bg-[#2E3B30] p-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/logo/simbolo.png" alt="Sensória Spa" className="h-full w-full rounded-full" />
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col items-center text-center animate-fade-up" style={fadeUp(i++)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo/logo-branco-crop.svg" alt="Sensória Spa" className="h-11 w-auto" />
          <p className="mt-3 font-sans text-[11px] uppercase tracking-wide3 text-sensoria-cream/90">
            {siteConfig.tagline} · Rio &amp; Niterói
          </p>
        </div>

        {/* Redes sociais */}
        <div className="mt-5 flex items-center justify-center gap-2.5 animate-fade-up" style={fadeUp(i++)}>
          {socialItems.map(({ key, href, label, Icon }) => (
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-sensoria-white/15 bg-sensoria-white/[0.06] text-sensoria-white/85 backdrop-blur-md transition hover:-translate-y-0.5 hover:border-sensoria-cream/50 hover:text-sensoria-cream"
            >
              <Icon className="h-[18px] w-[18px]" />
            </a>
          ))}
        </div>

        {/* Chamada */}
        <div className="mt-10 w-full animate-fade-up" style={fadeUp(i++)}>
          <p className="font-sans text-[11px] uppercase tracking-wide3 text-sensoria-cream/80">
            Bem-vinda(o). Escolha a sua pausa.
          </p>
          <h1 className="mt-2 font-display text-[2.6rem] leading-[1.02] tracking-display">
            Do que o seu corpo <em className="text-sensoria-cream">precisa hoje?</em>
          </h1>
        </div>

        <nav className="mt-7 flex w-full flex-col gap-4">
          {/* CTA principal: formulário do site → WhatsApp (preserva o rastreio) */}
          <a
            href={agendarHref}
            className="group relative overflow-hidden rounded-3xl bg-sensoria-cream p-6 text-sensoria-graphite shadow-[0_20px_60px_-20px_rgba(255,246,196,0.55)] transition-transform duration-300 hover:-translate-y-0.5 animate-fade-up"
            style={fadeUp(i++)}
          >
            <span aria-hidden className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/70 to-transparent motion-safe:animate-shimmer" />
            <span className="relative flex items-center justify-between gap-4">
              <span className="flex flex-col">
                <span className="inline-flex items-center gap-1.5 font-sans text-[10px] font-medium uppercase tracking-wide2 text-sensoria-green">
                  <Sparkles className="h-3.5 w-3.5" /> Agenda aberta
                </span>
                <span className="mt-1.5 font-display text-[1.75rem] leading-tight tracking-display">
                  Agendar minha experiência
                </span>
                <span className="mt-1 text-[13px] text-sensoria-graphite/70">
                  Escolha a experiência e a unidade em 1 minuto
                </span>
              </span>
              <span className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-sensoria-graphite text-sensoria-cream transition-transform duration-300 group-hover:rotate-45">
                <ArrowUpRight className="h-5 w-5" />
              </span>
            </span>
          </a>

          {/* WhatsApp direto (atendimento da SensorIA) */}
          <a
            href={whatsappLink(WHATSAPP_BIO)}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-4 rounded-2xl border border-sensoria-white/15 bg-sensoria-white/[0.06] px-5 py-4 backdrop-blur-md transition hover:border-sensoria-cream/40 hover:bg-sensoria-white/10 animate-fade-up"
            style={fadeUp(i++)}
          >
            <span className="relative flex h-11 w-11 flex-none items-center justify-center rounded-full bg-[#25D366]/15 text-[#5BE38F]">
              <MessageCircle className="h-5 w-5" />
              <span className="absolute right-0.5 top-0.5 h-2.5 w-2.5 rounded-full bg-[#25D366] ring-2 ring-[#2E3B30] motion-safe:animate-pulse" />
            </span>
            <span className="flex flex-1 flex-col">
              <span className="font-display text-xl tracking-display">Falar no WhatsApp</span>
              <span className="text-xs text-sensoria-white/65">Tire dúvidas e veja horários disponíveis</span>
            </span>
            <ArrowUpRight className="h-5 w-5 flex-none text-sensoria-cream transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>

          {/* Cards com imagem */}
          {featureCards.map((card) => (
            <a
              key={card.key}
              href={card.href}
              {...(card.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="group relative block h-[230px] overflow-hidden rounded-3xl border border-sensoria-white/10 animate-fade-up"
              style={fadeUp(i++)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={card.image}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-smooth group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-[#1c2620] via-[#1c2620]/70 to-[#1c2620]/5" />
              <span className="relative flex h-full flex-col justify-between p-5">
                <span className="w-fit whitespace-nowrap rounded-full border border-sensoria-white/20 bg-black/25 px-3 py-1 font-sans text-[10px] uppercase tracking-wide2 text-sensoria-cream backdrop-blur-md">
                  {card.eyebrow}
                </span>
                <span className="flex flex-col">
                  <span className="font-display text-[1.65rem] leading-[1.05] tracking-display">{card.title}</span>
                  <span className="mt-1.5 text-[13px] leading-snug text-sensoria-white/75">{card.sub}</span>
                  <span className="mt-3 flex items-center justify-between gap-3">
                    <span className="inline-flex w-fit flex-none items-center gap-2 whitespace-nowrap rounded-full bg-sensoria-white/95 py-1.5 pl-4 pr-1.5 text-[13px] font-medium text-sensoria-graphite">
                      {card.cta}
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sensoria-graphite text-sensoria-cream transition-transform duration-300 group-hover:rotate-45">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </span>
                    {card.price && (
                      <span className="text-right text-[12px] leading-tight text-sensoria-cream">{card.price}</span>
                    )}
                  </span>
                </span>
              </span>
            </a>
          ))}
        </nav>

        {/* Unidades: carrossel horizontal, cada card abre o "Como chegar" */}
        <section className="mt-10 w-full animate-fade-up" style={fadeUp(i++)}>
          <div className="flex items-end justify-between">
            <div>
              <p className="font-sans text-[11px] uppercase tracking-wide3 text-sensoria-cream/80">Onde estamos</p>
              <h2 className="mt-1 font-display text-[1.4rem] leading-tight tracking-display">5 unidades no Rio e em Niterói</h2>
            </div>
            <a
              href={withUtm('/pt/unidades', 'unidades')}
              className="flex-none text-xs text-sensoria-white/70 underline-offset-4 hover:text-sensoria-cream hover:underline"
            >
              Ver todas
            </a>
          </div>
          <div className="-mx-5 mt-4 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {units.map((u) => (
              <a
                key={u.slug}
                href={u.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative h-44 w-40 flex-none snap-start overflow-hidden rounded-2xl border border-sensoria-white/10"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={u.image}
                  alt={`Unidade ${u.name}`}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-smooth group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-[#1c2620] via-[#1c2620]/30 to-transparent" />
                <span className="absolute inset-x-3 bottom-3 flex flex-col">
                  <span className="font-display text-lg leading-tight">{u.name}</span>
                  <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-sensoria-cream/90">
                    <MapPin className="h-3 w-3" /> Como chegar
                  </span>
                </span>
              </a>
            ))}
          </div>
        </section>

        {/* Loja online */}
        <a
          href={withUtm(siteConfig.ecommerce, 'loja')}
          target="_blank"
          rel="noopener noreferrer"
          className="group mt-8 flex w-full items-center gap-4 overflow-hidden rounded-2xl border border-sensoria-cream/25 bg-sensoria-cream/[0.07] p-3 pr-5 backdrop-blur-md transition hover:bg-sensoria-cream/15 animate-fade-up"
          style={fadeUp(i++)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/about/produtos.png" alt="" loading="lazy" className="h-16 w-16 flex-none rounded-xl object-cover" />
          <span className="flex flex-1 flex-col">
            <span className="inline-flex items-center gap-1.5 font-display text-xl tracking-display">
              <ShoppingBag className="h-4 w-4 text-sensoria-cream" /> Loja Online
            </span>
            <span className="text-xs text-sensoria-white/65">Leve a Sensória para casa: produtos naturais e veganos</span>
          </span>
          <ArrowUpRight className="h-5 w-5 flex-none text-sensoria-cream transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>

        <p className="mt-12 text-center text-[11px] text-sensoria-white/45">
          Natural, vegano e cruelty-free · © {new Date().getFullYear()} {siteConfig.name}
        </p>
      </div>
    </main>
  );
}
