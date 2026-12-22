'use client';

import { useEffect, useRef } from 'react';

/**
 * Folhas levadas pelo vento: folhas secas e verdes atravessam a tela de um lado para o outro conforme a
 * pessoa rola a home, cada uma na sua faixa de altura, no seu ritmo e no seu sentido, girando e virando
 * (achatamento no próprio eixo) como se tombassem no ar. Paradas quando a página para.
 *
 * Camadas: as seções pintam o fundo, as folhas ficam em z-[5] e o conteúdo das seções em z-10, então elas
 * passam por trás de textos e fotos. Só mexe em transform e opacity.
 * Some na abertura (vídeo) e na seção dos elementos, que já tem objetos próprios.
 * Quem prefere menos movimento não vê as folhas.
 */

interface Leaf {
  /** Número do arquivo em /images/folhas/folha-NN.webp. */
  n: string;
  /** Faixa de altura (fração da tela) por onde a folha passa. */
  lane: number;
  /** Tamanho no computador, em px (lado maior). */
  size: number;
  /** Quanto anda na horizontal por px rolado. */
  speed: number;
  /** 1 = da esquerda para a direita; -1 = da direita para a esquerda. */
  dir: 1 | -1;
  /** Defasagem (0 a 1): espalha as folhas para não entrarem juntas. */
  phase: number;
  /** Giro em graus a cada 1000 px rolados. */
  spin: number;
  /** Também aparece no celular. */
  m?: boolean;
}

const LEAVES: Leaf[] = [
  { n: '04', lane: 0.16, size: 96, speed: 0.42, dir: 1, phase: 0.05, spin: 120, m: true },
  { n: '03', lane: 0.34, size: 84, speed: 0.55, dir: -1, phase: 0.3, spin: -90, m: true },
  { n: '08', lane: 0.58, size: 110, speed: 0.36, dir: 1, phase: 0.55, spin: 70, m: true },
  { n: '07', lane: 0.78, size: 90, speed: 0.5, dir: -1, phase: 0.72, spin: 140 },
  { n: '01', lane: 0.26, size: 76, speed: 0.3, dir: -1, phase: 0.85, spin: -60 },
  { n: '13', lane: 0.68, size: 100, speed: 0.62, dir: 1, phase: 0.15, spin: 160, m: true },
  { n: '10', lane: 0.46, size: 70, speed: 0.48, dir: -1, phase: 0.45, spin: -110 },
  { n: '11', lane: 0.88, size: 88, speed: 0.4, dir: 1, phase: 0.92, spin: 90, m: true },
  { n: '12', lane: 0.52, size: 64, speed: 0.34, dir: 1, phase: 0.66, spin: -80 },
  { n: '14', lane: 0.38, size: 92, speed: 0.58, dir: 1, phase: 0.78, spin: 100 },
];

/** Seções onde as folhas somem (id na home). */
const QUIET = ['inicio', 'elementos'];

const MOBILE_MAX = 767;
/** Margem fora da tela de onde a folha entra e para onde sai. */
const MARGIN = 160;
const TAU = Math.PI * 2;

const clamp = (v: number) => Math.min(1, Math.max(0, v));

export default function WindLeaves() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const leafRefs = useRef<Array<HTMLImageElement | null>>([]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let vw = 0;
    let vh = 0;
    let mobile = false;
    let scale = 1;
    let quiet: { top: number; bottom: number }[] = [];

    const measure = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      mobile = vw <= MOBILE_MAX;
      scale = mobile ? 0.6 : Math.min(1, Math.max(0.75, vw / 1440));
      quiet = [];
      for (const id of QUIET) {
        const el = document.getElementById(id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        const top = r.top + window.scrollY;
        quiet.push({ top, bottom: top + r.height });
      }
      LEAVES.forEach((leaf, i) => {
        const img = leafRefs.current[i];
        if (!img) return;
        img.style.display = mobile && !leaf.m ? 'none' : 'block';
        img.style.width = `${Math.round(leaf.size * scale)}px`;
      });
    };

    /** Opacidade geral: 0 com o centro da tela dentro de uma seção "quieta", subindo ao se afastar dela. */
    const envelope = (y: number) => {
      const c = y + vh / 2;
      const fade = vh * 0.35;
      let o = 1;
      for (const q of quiet) {
        const dist = c < q.top ? q.top - c : c > q.bottom ? c - q.bottom : 0;
        o = Math.min(o, clamp(dist / fade));
      }
      return o;
    };

    let cur = window.scrollY;
    let raf = 0;

    const apply = (y: number) => {
      const o = envelope(y);
      wrap.style.opacity = o.toFixed(3);
      wrap.style.visibility = o < 0.01 ? 'hidden' : 'visible';
      if (o < 0.01) return;
      const span = vw + MARGIN * 2;
      LEAVES.forEach((leaf, i) => {
        const img = leafRefs.current[i];
        if (!img || (mobile && !leaf.m)) return;
        const travel = (((y * leaf.speed + leaf.phase * span) % span) + span) % span;
        const x = leaf.dir > 0 ? travel - MARGIN : vw + MARGIN - travel;
        const wave = y / 650 + leaf.phase * TAU;
        const ly = leaf.lane * vh + Math.sin(wave) * vh * 0.05;
        const rot = (y * leaf.spin) / 1000 + Math.sin(wave * 1.3) * 14;
        // Achatamento no eixo da folha: parece que ela vira no ar.
        const flip = 0.45 + 0.55 * Math.abs(Math.cos(y / 420 + leaf.phase * TAU));
        img.style.transform = `translate3d(${x.toFixed(1)}px, ${ly.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${rot.toFixed(1)}deg) scale(1, ${flip.toFixed(3)})`;
      });
    };

    const tick = () => {
      raf = 0;
      if (window.innerWidth !== vw) measure();
      const target = window.scrollY;
      // Inércia: as folhas seguem o scroll com atraso, como se o ar ainda as carregasse.
      cur += (target - cur) * 0.08;
      if (Math.abs(target - cur) < 0.5) cur = target;
      apply(cur);
      if (cur !== target) raf = requestAnimationFrame(tick);
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    // Imagens e fontes que carregam depois mudam a altura das seções.
    const ro = new ResizeObserver(() => {
      measure();
      schedule();
    });
    ro.observe(document.body);

    measure();
    apply(cur);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] overflow-hidden"
      style={{ opacity: 0, visibility: 'hidden' }}
    >
      {LEAVES.map((leaf, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={leaf.n}
          ref={(el) => {
            leafRefs.current[i] = el;
          }}
          src={`/images/folhas/folha-${leaf.n}.webp`}
          alt=""
          decoding="async"
          className="absolute left-0 top-0 h-auto max-w-none opacity-95 will-change-transform"
        />
      ))}
    </div>
  );
}
