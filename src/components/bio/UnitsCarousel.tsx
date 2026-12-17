'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';

export interface CarouselUnit {
  slug: string;
  name: string;
  image: string;
  mapsUrl: string;
}

/**
 * Carrossel horizontal das unidades na /bio. Arrasta com o dedo; as setinhas
 * nas laterais deixam claro que há mais unidades e também rolam ao toque.
 */
export default function UnitsCarousel({ units }: { units: CarouselUnit[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    update();
    const el = trackRef.current;
    el?.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      el?.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [update]);

  const scroll = (dir: 1 | -1) => {
    // Um card (w-40 = 160px) + gap (12px).
    trackRef.current?.scrollBy({ left: dir * 172, behavior: 'smooth' });
  };

  const arrow =
    'absolute top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-sensoria-white/25 bg-[#1c2620]/70 text-sensoria-cream shadow-lg backdrop-blur-md transition-opacity duration-300';

  return (
    <div className="relative">
      <div
        ref={trackRef}
        className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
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

      <button
        type="button"
        aria-label="Unidades anteriores"
        onClick={() => scroll(-1)}
        className={`${arrow} -left-2 ${canPrev ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      <button
        type="button"
        aria-label="Próximas unidades"
        onClick={() => scroll(1)}
        className={`${arrow} -right-2 ${canNext ? 'opacity-100 motion-safe:animate-pulse' : 'pointer-events-none opacity-0'}`}
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
