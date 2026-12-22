'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { cn } from '@/lib/utils';

/**
 * "Os elementos da Sensória": enquanto a pessoa rola, os objetos do ritual entram de fora da tela e se
 * encaixam em volta do texto, em três levas (uma por frase). O palco fica preso na tela (sticky) e a posição
 * de cada objeto é calculada a cada quadro, só com transform e opacity.
 *
 * Coordenadas: x em vw e y em vh a partir do centro; h = altura em vmin; r = giro em graus.
 */
interface Item {
  src: string;
  /** Em qual frase o objeto entra (0, 1 ou 2). */
  stage: number;
  from: { x: number; y: number; r: number };
  to: { x: number; y: number; r: number; h: number };
  /** Posição final no celular, onde o texto ocupa a largura toda: objetos ficam acima e abaixo dele. */
  mto: { x: number; y: number; r: number; h: number };
}

const ITEMS: Item[] = [
  // 1ª frase: o toque — pedras, pindas e óleos.
  { src: 'pedras', stage: 0, from: { x: -80, y: -70, r: -50 }, to: { x: -31, y: -24, r: -6, h: 20 }, mto: { x: -32, y: -33, r: -6, h: 15 } },
  { src: 'pinda', stage: 0, from: { x: -95, y: 15, r: 40 }, to: { x: -36, y: 12, r: 8, h: 24 }, mto: { x: 0, y: -34, r: 6, h: 17 } },
  { src: 'oleo', stage: 0, from: { x: 85, y: -75, r: 60 }, to: { x: 29, y: -26, r: 10, h: 22 }, mto: { x: 32, y: -33, r: 10, h: 17 } },
  // 2ª frase: o Grounding Ritual — sais e camomila.
  { src: 'sais', stage: 1, from: { x: 95, y: 20, r: -40 }, to: { x: 33, y: 8, r: -4, h: 17 }, mto: { x: -30, y: 33, r: -4, h: 12 } },
  // 3ª frase: o encerramento — vela, chá e toalha.
  { src: 'vela', stage: 2, from: { x: -70, y: 85, r: -30 }, to: { x: -24, y: 32, r: -4, h: 18 }, mto: { x: 0, y: 34, r: -4, h: 13 } },
  { src: 'cha', stage: 2, from: { x: 70, y: 90, r: 30 }, to: { x: 25, y: 31, r: 4, h: 17 }, mto: { x: 31, y: 33, r: 4, h: 11 } },
  { src: 'toalha', stage: 2, from: { x: 0, y: -95, r: -20 }, to: { x: 1, y: -34, r: -3, h: 15 }, mto: { x: 0, y: -50, r: 0, h: 0 } },
];

const STAGES = 3;
const MOBILE_MAX = 767;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Cada leva entra num trecho do scroll; a última termina antes do fim para o quadro ficar montado um pouco. */
const STAGE_START = [0.02, 0.3, 0.56];
const STAGE_LEN = 0.28;

export default function ElementsSection() {
  const t = useTranslations('home.elements');
  const sectionRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<Array<HTMLImageElement | null>>([]);
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let lastStage = -1;

    const update = () => {
      raf = 0;
      const rect = section.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const p = reduce ? 1 : total > 0 ? clamp(-rect.top / total) : 0;
      const mobile = window.innerWidth <= MOBILE_MAX;

      ITEMS.forEach((item, i) => {
        const el = itemRefs.current[i];
        if (!el) return;
        const k = ease(clamp((p - STAGE_START[item.stage]) / STAGE_LEN));
        const to = mobile ? item.mto : item.to;
        const x = lerp(item.from.x, to.x, k);
        const y = lerp(item.from.y, to.y, k);
        const r = lerp(item.from.r, to.r, k);
        el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(2)}vw, ${y.toFixed(2)}vh) rotate(${r.toFixed(1)}deg)`;
        el.style.height = `${to.h}vmin`;
        el.style.opacity = (to.h === 0 ? 0 : clamp(k * 1.6)).toFixed(3);
      });

      const s = p < STAGE_START[1] ? 0 : p < STAGE_START[2] ? 1 : 2;
      if (s !== lastStage) {
        lastStage = s;
        setStage(s);
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const lines = Array.from({ length: STAGES }, (_, i) => t(`lines.${i}`));

  return (
    <section
      id="elementos"
      ref={sectionRef}
      aria-labelledby="elementos-title"
      className="relative h-[300svh] bg-[linear-gradient(180deg,#FFFFFF_0%,#F3F1EA_45%,#F3F1EA_100%)]"
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Objetos: decorativos (o texto ao lado já diz o que são). */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {ITEMS.map((item, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={item.src}
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              src={`/images/ritual/${item.src}.webp`}
              alt=""
              loading="lazy"
              className="absolute left-1/2 top-1/2 w-auto max-w-none opacity-0 drop-shadow-[0_18px_24px_rgba(30,30,30,0.12)] will-change-transform"
            />
          ))}
        </div>

        <div className="relative z-10 mx-auto flex h-full max-w-md flex-col items-center justify-center px-6 text-center md:max-w-lg">
          <span className="font-sans text-xs uppercase tracking-wide3 text-sensoria-green">{t('eyebrow')}</span>
          <h2
            id="elementos-title"
            className="mt-4 font-display text-[clamp(2rem,5vw,3.6rem)] leading-[1.05] tracking-display text-sensoria-graphite"
          >
            {t('title')}
          </h2>

          {/* As três frases: só a atual aparece, com altura fixa para nada pular. */}
          <div className="relative mt-6 min-h-[5.5rem] w-full md:min-h-[4.5rem]">
            {lines.map((line, i) => (
              <p
                key={i}
                aria-hidden={i !== stage}
                className={cn(
                  'absolute inset-0 text-base leading-relaxed text-sensoria-graphite/75 transition-all duration-700 md:text-lg',
                  i === stage ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
                )}
              >
                {line}
              </p>
            ))}
          </div>

          <Link
            href="/experiencias"
            data-cursor="hover"
            className={cn(
              'group mt-6 inline-flex items-center gap-2 font-sans text-sm uppercase tracking-wide2 text-sensoria-green transition-opacity duration-700',
              stage === STAGES - 1 ? 'opacity-100' : 'pointer-events-none opacity-0'
            )}
            tabIndex={stage === STAGES - 1 ? undefined : -1}
          >
            {t('cta')}
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
