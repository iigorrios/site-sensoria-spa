import { ArrowUpRight, MessageCircle, ShoppingBag } from 'lucide-react';
import { siteConfig } from '@/config/site';
import { socialItems } from '@/components/ui/SocialLinks';
import { whatsappLink } from '@/lib/whatsapp';

/** Acrescenta UTMs de link-in-bio (Instagram) para a atribuição fluir nos formulários. */
function withUtm(url: string): string {
  // A query precisa vir antes do #hash, senão os UTMs não chegam ao servidor/formulário.
  const [path, hash] = url.split('#');
  const sep = path.includes('?') ? '&' : '?';
  return `${path}${sep}utm_source=instagram&utm_medium=bio${hash ? `#${hash}` : ''}`;
}

const primaryLinks = [
  { label: 'Terapias Corporais', sub: 'Massagens para relaxar, aliviar tensões e dormir melhor', href: withUtm('/pt/terapias') },
  { label: 'Jornadas Sensoriais', sub: 'Spa day para presentear, celebrar e viver a dois', href: withUtm('/pt/jornadas') },
  { label: 'Clubes Sensória', sub: 'Pacotes com sessões-bônus e vantagens no PIX', href: withUtm('/pt/clubes') },
  { label: 'Nossas unidades', sub: 'Icaraí, Ipanema, Leblon, Península e Hotel Venit', href: withUtm('/pt/unidades') },
];

/** Mensagem pré-preenchida para o atendimento no WhatsApp. */
const WHATSAPP_BIO = 'Olá! Vim pelo Instagram e quero agendar minha experiência no Sensória Spa.';

export default function BioPage() {
  // Agendamento passa pelo formulário do site (preserva o rastreio) antes do WhatsApp.
  const agendarHref = withUtm('/pt#agendar');

  return (
    <main className="flex min-h-screen flex-col items-center bg-sensoria-green px-5 py-14 text-sensoria-white">
      <div className="flex w-full max-w-md flex-col items-center">
        {/* Cabeçalho */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/logo/logo-branco-crop.svg" alt="Sensória Spa" className="h-16 w-auto" />
        <p className="mt-3 font-sans text-xs uppercase tracking-wide3 text-sensoria-cream">
          {siteConfig.tagline}
        </p>
        <p className="mt-4 max-w-xs text-center text-sm leading-relaxed text-sensoria-white/80">
          Spa urbano no Rio e em Niterói. Massagens e jornadas sensoriais com ingredientes naturais.
        </p>

        <nav className="mt-10 flex w-full flex-col gap-3.5">
          {/* Agendar (passa pelo formulário do site → WhatsApp, preservando o rastreio) */}
          <a
            href={agendarHref}
            className="group flex items-center justify-between rounded-2xl bg-sensoria-cream px-6 py-4 text-sensoria-graphite transition-colors hover:bg-[#f4e9a8]"
          >
            <span className="flex flex-col">
              <span className="font-display text-xl tracking-display">Agendar minha experiência</span>
              <span className="mt-0.5 text-xs text-sensoria-graphite/70">Escolha a experiência e a unidade em 1 minuto</span>
            </span>
            <ArrowUpRight className="h-5 w-5 flex-none transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>

          {/* WhatsApp direto (atendimento da SensorIA) */}
          <a
            href={whatsappLink(WHATSAPP_BIO)}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-4 rounded-2xl border border-sensoria-cream/40 bg-sensoria-cream/10 px-6 py-4 transition-colors hover:bg-sensoria-cream/20"
          >
            <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-sensoria-cream text-sensoria-graphite">
              <MessageCircle className="h-5 w-5" />
            </span>
            <span className="flex flex-1 flex-col">
              <span className="font-display text-xl tracking-display">Falar no WhatsApp</span>
              <span className="mt-0.5 text-xs text-sensoria-white/70">Tire dúvidas e veja horários disponíveis</span>
            </span>
            <ArrowUpRight className="h-5 w-5 flex-none text-sensoria-cream transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>

          {/* Links principais */}
          {primaryLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="group flex items-center justify-between rounded-2xl border border-sensoria-white/20 bg-sensoria-white/5 px-6 py-4 backdrop-blur-sm transition-colors hover:bg-sensoria-white/15"
            >
              <span className="flex flex-col">
                <span className="font-display text-xl tracking-display">{item.label}</span>
                <span className="mt-0.5 text-xs text-sensoria-white/70">{item.sub}</span>
              </span>
              <ArrowUpRight className="h-5 w-5 flex-none text-sensoria-cream transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          ))}

          {/* Loja online (e-commerce) — botão dedicado */}
          <a
            href={withUtm(siteConfig.ecommerce)}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-4 rounded-2xl border border-sensoria-cream/40 bg-sensoria-cream/10 px-6 py-4 transition-colors hover:bg-sensoria-cream/20"
          >
            <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-sensoria-cream text-sensoria-graphite">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <span className="flex flex-1 flex-col">
              <span className="font-display text-xl tracking-display">Loja Online</span>
              <span className="mt-0.5 text-xs text-sensoria-white/70">
                Nossos produtos naturais no e-commerce oficial
              </span>
            </span>
            <ArrowUpRight className="h-5 w-5 flex-none text-sensoria-cream transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </nav>

        {/* Redes sociais + loja */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          {socialItems.map(({ key, href, label, Icon }) => (
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-sensoria-white/25 text-sensoria-white/85 transition-colors hover:bg-sensoria-white/10"
            >
              <Icon className="h-5 w-5" />
            </a>
          ))}
        </div>

        <p className="mt-12 text-center text-xs text-sensoria-white/50">
          © {new Date().getFullYear()} {siteConfig.name}
        </p>
      </div>
    </main>
  );
}
