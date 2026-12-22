'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';

/**
 * Progresso (0 a 1) do scroll dentro de uma seção alta com conteúdo preso na tela (sticky),
 * dividido em `steps` etapas. Devolve só o índice da etapa, então o componente re-renderiza poucas vezes.
 * `onProgress` recebe o progresso contínuo a cada quadro, para mexer em estilos sem re-render.
 * Funciona com o Lenis, que rola a janela de verdade e dispara o evento `scroll`.
 */
export function useScrollStep(
  ref: RefObject<HTMLElement>,
  steps: number,
  onProgress?: (progress: number, el: HTMLElement) => void
): number {
  const [step, setStep] = useState(0);
  const cb = useRef(onProgress);
  cb.current = onProgress;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      cb.current?.(p, el);
      setStep(Math.min(steps - 1, Math.floor(p * steps)));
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
  }, [ref, steps]);

  return step;
}
