/**
 * Skyline do Rio (icone-rj.webp) como fundo, ancorado na base da seção.
 * O conteúdo da seção deve ficar em `relative z-10`. Usar em uma section
 * `relative overflow-hidden` com a classe `SKYLINE_SECTION_PADDING`, que
 * reserva espaço para o desenho no mobile (lá ele fica abaixo do CTA, não atrás).
 *
 * Mobile: altura fixa e ancorado à direita — o desenho fica maior e mostra o
 * Pão de Açúcar e o Cristo inteiros, em vez de encolher a 1/3 da largura.
 * Desktop (md+): ocupa a largura inteira, como antes.
 */
export const SKYLINE_SECTION_PADDING = 'pt-20 pb-56 sm:pb-64 md:py-32';

export default function SkylineBg() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex select-none justify-end"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/decor/icone-rj.webp"
        width={2359}
        height={763}
        alt=""
        className="block h-[190px] w-auto max-w-none sm:h-[230px] md:h-auto md:w-full"
      />
    </div>
  );
}
