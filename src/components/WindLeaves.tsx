'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Folhas levadas pelo vento, em todas as páginas: folhas atravessam a tela de um lado para o outro conforme
 * a pessoa rola, cada uma na sua faixa de altura, no seu ritmo e no seu sentido, girando e virando
 * (achatamento no próprio eixo) como se tombassem no ar. Paradas quando a página para.
 *
 * Cada folha tem duas versões: seca (para fundos verdes/escuros) e verde (para fundos claros). De tempos em
 * tempos o componente olha o que está embaixo de cada folha:
 * - a cor do fundo decide qual versão aparece (troca com esmaecer suave);
 * - se a folha estiver em cima de texto, botão ou ícone, ela fica quase transparente, para não atrapalhar
 *   a leitura.
 * Só mexe em transform e opacity. Some na abertura da home (vídeo) e na seção dos elementos, que já tem
 * objetos próprios. Quem prefere menos movimento não vê as folhas.
 */

interface Leaf {
  /** Arquivo da versão seca (/images/folhas/folha-NN.webp), usada em fundo escuro. */
  dry: string;
  /** Arquivo da versão verde, usada em fundo claro. */
  green: string;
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
  { dry: '04', green: '03', lane: 0.16, size: 96, speed: 0.42, dir: 1, phase: 0.05, spin: 120, m: true },
  { dry: '08', green: '05', lane: 0.34, size: 84, speed: 0.55, dir: -1, phase: 0.3, spin: -90, m: true },
  { dry: '10', green: '06', lane: 0.58, size: 104, speed: 0.36, dir: 1, phase: 0.55, spin: 70, m: true },
  { dry: '11', green: '12', lane: 0.78, size: 90, speed: 0.5, dir: -1, phase: 0.72, spin: 140 },
  { dry: '01', green: '13', lane: 0.26, size: 76, speed: 0.3, dir: -1, phase: 0.85, spin: -60 },
  { dry: '02', green: '03', lane: 0.68, size: 96, speed: 0.62, dir: 1, phase: 0.15, spin: 160, m: true },
  { dry: '09', green: '05', lane: 0.46, size: 70, speed: 0.48, dir: -1, phase: 0.45, spin: -110 },
  { dry: '14', green: '06', lane: 0.88, size: 88, speed: 0.4, dir: 1, phase: 0.92, spin: 90, m: true },
  { dry: '07', green: '12', lane: 0.52, size: 66, speed: 0.34, dir: 1, phase: 0.66, spin: -80 },
  { dry: '08', green: '13', lane: 0.38, size: 86, speed: 0.58, dir: 1, phase: 0.78, spin: 100 },
];

/** Seções onde as folhas somem (id na home; nas outras páginas não existem). */
const QUIET = ['inicio', 'elementos'];

const MOBILE_MAX = 767;
/** Margem fora da tela de onde a folha entra e para onde sai. */
const MARGIN = 160;
/** A cada quantos quadros olha o que está embaixo das folhas. */
const SAMPLE_EVERY = 6;
/** Opacidade da folha quando passa por cima de texto. */
const OVER_TEXT = 0.12;
/** Luminância (0 a 1) abaixo da qual o fundo conta como escuro. */
const DARK = 0.6;
const TAU = Math.PI * 2;

const clamp = (v: number) => Math.min(1, Math.max(0, v));

const TEXT_TAGS = new Set([
  'P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'A', 'BUTTON', 'LI', 'LABEL', 'SPAN', 'STRONG', 'EM', 'B', 'I',
  'SMALL', 'BLOCKQUOTE', 'FIGCAPTION', 'DT', 'DD', 'TD', 'TH', 'INPUT', 'TEXTAREA', 'SELECT', 'SVG', 'PATH',
]);

/** O elemento (ou um ancestral próximo) é texto, botão ou ícone? */
function isTextish(el: Element | null) {
  let e = el;
  for (let d = 0; e && d < 4; d++, e = e.parentElement) {
    const tag = e.tagName.toUpperCase();
    if (tag === 'BODY' || tag === 'MAIN' || tag === 'SECTION') return false;
    if (TEXT_TAGS.has(tag)) return true;
    for (const n of Array.from(e.childNodes)) {
      if (n.nodeType === Node.TEXT_NODE && n.textContent?.trim()) return true;
    }
  }
  return false;
}

type Rgba = [number, number, number, number];

function parseColors(s: string): { c: Rgba; pos: number }[] {
  const out: { c: Rgba; pos: number }[] = [];
  for (const m of Array.from(s.matchAll(/rgba?\(([^)]+)\)\s*([\d.]+%)?/g))) {
    const n = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    out.push({ c: [n[0], n[1], n[2], n[3] ?? 1], pos: m[2] ? parseFloat(m[2]) / 100 : NaN });
  }
  // Paradas sem posição: distribui por igual.
  out.forEach((s, i) => {
    if (Number.isNaN(s.pos)) s.pos = out.length > 1 ? i / (out.length - 1) : 0;
  });
  return out;
}

const lum = (c: Rgba) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;

/**
 * O fundo no ponto (x, y) é escuro? Sobe a partir do elemento do topo até achar uma cor de fundo opaca
 * ou um degradê (vertical, como os das seções). Em foto ou vídeo devolve null: mantém a escolha anterior.
 */
function darkAt(el: Element | null, y: number): boolean | null {
  for (let e = el; e; e = e.parentElement) {
    const tag = e.tagName.toUpperCase();
    if (tag === 'IMG' || tag === 'VIDEO' || tag === 'PICTURE' || tag === 'CANVAS') return null;
    const cs = getComputedStyle(e);
    const img = cs.backgroundImage;
    if (img && img !== 'none') {
      if (img.includes('url(')) return null;
      const stops = parseColors(img).filter((s) => s.c[3] >= 0.5);
      if (stops.length) {
        const r = e.getBoundingClientRect();
        const t = clamp((y - r.top) / Math.max(1, r.height));
        let a = stops[0];
        let b = stops[stops.length - 1];
        for (let i = 0; i < stops.length - 1; i++) {
          if (t >= stops[i].pos && t <= stops[i + 1].pos) {
            a = stops[i];
            b = stops[i + 1];
            break;
          }
        }
        const k = b.pos > a.pos ? clamp((t - a.pos) / (b.pos - a.pos)) : 0;
        const c: Rgba = [0, 1, 2, 3].map((i) => a.c[i] + (b.c[i] - a.c[i]) * k) as Rgba;
        return lum(c) < DARK;
      }
    }
    const [bg] = parseColors(cs.backgroundColor);
    if (bg && bg.c[3] >= 0.5) return lum(bg.c) < DARK;
  }
  return false;
}

export default function WindLeaves() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const leafRefs = useRef<Array<HTMLDivElement | null>>([]);
  // Fica no layout: ao trocar de página, recomeça para medir as seções da página nova.
  const pathname = usePathname();

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let vw = 0;
    let vh = 0;
    let mobile = false;
    let scale = 1;
    let quiet: { top: number; bottom: number }[] = [];
    // Posição e tamanho atuais de cada folha na tela, e o que está embaixo dela.
    const pos = LEAVES.map(() => ({ x: -999, y: -999, s: 0 }));
    const state = LEAVES.map(() => ({ dark: true, text: false }));

    const paint = (i: number) => {
      const el = leafRefs.current[i];
      if (!el) return;
      const [dryImg, greenImg] = Array.from(el.children) as HTMLElement[];
      dryImg.style.opacity = state[i].dark ? '1' : '0';
      greenImg.style.opacity = state[i].dark ? '0' : '1';
      el.style.opacity = state[i].text ? String(OVER_TEXT) : '1';
    };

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
        const el = leafRefs.current[i];
        if (!el) return;
        const size = Math.round(leaf.size * scale);
        el.style.display = mobile && !leaf.m ? 'none' : 'block';
        el.style.width = `${size}px`;
        el.style.height = `${size}px`;
        pos[i].s = size;
      });
    };

    /** Olha o que está embaixo de cada folha visível e ajusta versão (seca/verde) e transparência. */
    const sample = () => {
      LEAVES.forEach((leaf, i) => {
        if (mobile && !leaf.m) return;
        const { x, y, s } = pos[i];
        if (x < -s || x > vw + s || y < -s || y > vh + s) return;
        const d = s * 0.32;
        const points: [number, number][] = [
          [x, y],
          [x - d, y],
          [x + d, y],
          [x, y - d],
          [x, y + d],
        ];
        let text = false;
        for (const [px, py] of points) {
          if (px < 0 || py < 0 || px >= vw || py >= vh) continue;
          if (isTextish(document.elementFromPoint(px, py))) {
            text = true;
            break;
          }
        }
        let dark = state[i].dark;
        if (x >= 0 && x < vw && y >= 0 && y < vh) {
          const r = darkAt(document.elementFromPoint(x, y), y);
          if (r !== null) dark = r;
        }
        if (text !== state[i].text || dark !== state[i].dark) {
          state[i] = { dark, text };
          paint(i);
        }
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
    let frame = 0;

    const apply = (y: number) => {
      const o = envelope(y);
      wrap.style.opacity = o.toFixed(3);
      wrap.style.visibility = o < 0.01 ? 'hidden' : 'visible';
      if (o < 0.01) return;
      const span = vw + MARGIN * 2;
      LEAVES.forEach((leaf, i) => {
        const el = leafRefs.current[i];
        if (!el || (mobile && !leaf.m)) return;
        const travel = (((y * leaf.speed + leaf.phase * span) % span) + span) % span;
        const x = leaf.dir > 0 ? travel - MARGIN : vw + MARGIN - travel;
        const wave = y / 650 + leaf.phase * TAU;
        const ly = leaf.lane * vh + Math.sin(wave) * vh * 0.05;
        const rot = (y * leaf.spin) / 1000 + Math.sin(wave * 1.3) * 14;
        // Achatamento no eixo da folha: parece que ela vira no ar.
        const flip = 0.45 + 0.55 * Math.abs(Math.cos(y / 420 + leaf.phase * TAU));
        pos[i].x = x;
        pos[i].y = ly;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${ly.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${rot.toFixed(1)}deg) scale(1, ${flip.toFixed(3)})`;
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
      frame++;
      if (cur !== target) {
        if (frame % SAMPLE_EVERY === 0) sample();
        raf = requestAnimationFrame(tick);
      } else {
        sample();
      }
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
    sample();
    LEAVES.forEach((_, i) => paint(i));
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [pathname]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] overflow-hidden"
      style={{ opacity: 0, visibility: 'hidden' }}
    >
      {LEAVES.map((leaf, i) => (
        <div
          key={i}
          ref={(el) => {
            leafRefs.current[i] = el;
          }}
          className="absolute left-0 top-0 transition-opacity duration-300 will-change-transform"
        >
          {[leaf.dry, leaf.green].map((n, k) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={k}
              src={`/images/folhas/folha-${n}.webp`}
              alt=""
              decoding="async"
              className="absolute inset-0 h-full w-full object-contain transition-opacity duration-700"
              style={{ opacity: k === 0 ? 1 : 0 }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
