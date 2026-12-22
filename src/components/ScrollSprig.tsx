'use client';

import { useEffect, useRef } from 'react';

/**
 * Ramo de eucalipto que acompanha o scroll da home: uma camada fixa que muda de lugar, tamanho, giro e
 * opacidade conforme a seção que está na tela, como folha levada pelo vento.
 *
 * Camadas: as seções pintam o fundo, o ramo fica em z-[5] e o conteúdo das seções em z-10, então ele
 * aparece por trás de textos e fotos. Só mexe em transform e opacity (leve no celular).
 * Quem prefere menos movimento não vê o ramo.
 */

/** x e y em fração da tela (0 a 1, centro do ramo); s = tamanho em fração da altura (desktop) ou da largura (celular). */
type Pose = { x: number; y: number; s: number; r: number; o: number };

interface Anchor {
  /** id da seção na home. */
  id: string;
  /** Pose no computador. */
  d: Pose;
  /** Pose no celular (se não houver, usa a do computador). */
  m?: Pose;
}

const ANCHORS: Anchor[] = [
  // No vídeo de abertura o ramo ainda não aparece: entra subindo pelo canto quando o ritual chega.
  { id: 'inicio', d: { x: 0.9, y: 1.15, s: 0.3, r: -40, o: 0 } },
  { id: 'ritual', d: { x: 0.77, y: 0.54, s: 0.72, r: -10, o: 1 }, m: { x: 0.84, y: 0.74, s: 0.62, r: -10, o: 0.45 } },
  { id: 'experiencias', d: { x: 0.95, y: 0.22, s: 0.3, r: 28, o: 1 }, m: { x: 1.0, y: 0.1, s: 0.34, r: 28, o: 0.9 } },
  { id: 'natureza', d: { x: 0.05, y: 0.8, s: 0.36, r: -55, o: 1 }, m: { x: -0.02, y: 0.92, s: 0.38, r: -55, o: 0.9 } },
  // Seções com imagens próprias (elementos e vale-presente): o ramo sai de cena.
  { id: 'elementos', d: { x: 0.5, y: 1.25, s: 0.3, r: 0, o: 0 } },
  { id: 'presente', d: { x: 0.5, y: 1.25, s: 0.3, r: 0, o: 0 } },
  { id: 'unidades', d: { x: 0.96, y: 0.2, s: 0.24, r: 32, o: 0.9 }, m: { x: 1.0, y: 0.1, s: 0.3, r: 32, o: 0.8 } },
  { id: 'agendar', d: { x: 0.04, y: 0.86, s: 0.26, r: -35, o: 0.9 }, m: { x: -0.02, y: 0.94, s: 0.3, r: -35, o: 0.8 } },
];

/** Tamanho fixo da caixa: o ramo é desenhado nesse tamanho e reduzido por scale (nada de recalcular layout). */
const BOX = 900;
const MOBILE_MAX = 1023;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

export default function ScrollSprig() {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let mobile = vw <= MOBILE_MAX;
    let points: { at: number; pose: Pose }[] = [];

    // Cada seção vira dois pontos: a pose é alcançada logo depois que a seção entra e mantida até ela sair.
    // Entre uma seção e a próxima, a pose muda ao longo de ~70% de uma tela de scroll.
    const measure = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      mobile = vw <= MOBILE_MAX;
      points = [];
      for (const a of ANCHORS) {
        const el = document.getElementById(a.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const top = rect.top + window.scrollY;
        const bottom = top + rect.height;
        const pose = mobile && a.m ? a.m : a.d;
        let start = top - vh * 0.15;
        let end = bottom - vh * 0.85;
        if (end < start) start = end = (start + end) / 2;
        points.push({ at: start, pose }, { at: end, pose });
      }
    };

    const target = (y: number): Pose => {
      if (!points.length) return { x: 0, y: 0, s: 0, r: 0, o: 0 };
      if (y <= points[0].at) return points[0].pose;
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1];
        const b = points[i];
        if (y <= b.at) {
          const t = b.at > a.at ? smooth((y - a.at) / (b.at - a.at)) : 1;
          return {
            x: mix(a.pose.x, b.pose.x, t),
            y: mix(a.pose.y, b.pose.y, t),
            s: mix(a.pose.s, b.pose.s, t),
            r: mix(a.pose.r, b.pose.r, t),
            o: mix(a.pose.o, b.pose.o, t),
          };
        }
      }
      return points[points.length - 1].pose;
    };

    let cur: Pose | null = null;
    let raf = 0;

    const apply = (p: Pose, scrollY: number) => {
      const size = p.s * (mobile ? vw : vh);
      // Balanço leve, como folha ao vento, ligado ao scroll (parado quando a pessoa para).
      const sway = Math.sin(scrollY / 420) * 6;
      stage.style.transform = `translate3d(${p.x * vw - BOX / 2}px, ${p.y * vh - BOX / 2}px, 0) scale(${size / BOX}) rotate(${p.r + sway}deg)`;
      stage.style.opacity = p.o.toFixed(3);
      stage.style.visibility = p.o < 0.01 ? 'hidden' : 'visible';
    };

    const tick = () => {
      raf = 0;
      // No celular a largura lida na montagem pode vir antes do viewport final: remede se mudou.
      if (window.innerWidth !== vw) measure();
      const scrollY = window.scrollY;
      const t = target(scrollY);
      if (!cur) cur = t;
      // Inércia: o ramo acompanha o scroll com um pequeno atraso, em vez de pular junto.
      const k = 0.12;
      cur = {
        x: mix(cur.x, t.x, k),
        y: mix(cur.y, t.y, k),
        s: mix(cur.s, t.s, k),
        r: mix(cur.r, t.r, k),
        o: mix(cur.o, t.o, k),
      };
      apply(cur, scrollY);
      const moving =
        Math.abs(cur.x - t.x) + Math.abs(cur.y - t.y) + Math.abs(cur.s - t.s) + Math.abs(cur.r - t.r) / 90 + Math.abs(cur.o - t.o) >
        0.0008;
      if (moving) raf = requestAnimationFrame(tick);
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    // A barra de endereço do celular muda a altura ao rolar: só remede quando a largura muda.
    let lastWidth = vw;
    const onResize = () => {
      if (mobile && window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      measure();
      schedule();
    };
    // Imagens e fontes que carregam depois mudam a altura das seções.
    const ro = new ResizeObserver(() => {
      measure();
      schedule();
    });
    ro.observe(document.body);

    measure();
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[5] origin-center will-change-transform"
      style={{ width: BOX, height: BOX, opacity: 0, visibility: 'hidden' }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/ritual/eucalipto.webp" alt="" className="h-full w-full object-contain" />
    </div>
  );
}
