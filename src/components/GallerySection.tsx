import { useState } from 'react';
import { Maximize2 } from 'lucide-react';
import type { PlateCategory, ReferencePlate } from '../types/characters';
import { ArtworkImage } from './ArtworkImage';

interface GallerySectionProps {
  plates: ReferencePlate[];
  onOpenPlate: (plateId: string) => void;
}

type GalleryFilter = 'all' | PlateCategory;

const FILTER_OPTIONS: { id: GalleryFilter; label: string }[] = [
  { id: 'all', label: 'All Plates' },
  { id: 'duo', label: 'Duo' },
  { id: 'blaze', label: 'Blaze' },
  { id: 'onyxfang', label: 'Onyxfang' },
];

export function GallerySection({ plates, onOpenPlate }: GallerySectionProps) {
  const [filter, setFilter] = useState<GalleryFilter>('all');

  const visiblePlates =
    filter === 'all' ? plates : plates.filter((plate) => plate.category === filter);

  return (
    <section id="gallery" className="scroll-mt-24 border-t border-[#1E1E24] pt-14 pb-20 lg:pt-20 lg:pb-28">
      <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-medium tracking-wide text-[#A1A1AA]">
            Reference Archive
            <span className="mx-2 text-[#52525B]" aria-hidden="true">
              ·
            </span>
            <span className="tabular-nums">{visiblePlates.length}</span>{' '}
            {visiblePlates.length === 1 ? 'Plate' : 'Plates'}
          </p>
          <h2 className="font-serif text-4xl font-semibold tracking-tight text-[#F4F3EF]">
            Gallery
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Filter gallery plates"
          className="flex w-fit items-center gap-1 rounded-lg border border-[#23232A] bg-[#111115] p-1"
        >
          {FILTER_OPTIONS.map((option) => {
            const active = filter === option.id;
            return (
              <button
                key={option.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setFilter(option.id)}
                className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B731] ${
                  active
                    ? 'bg-[#23232B] text-[#F4F3EF]'
                    : 'text-[#8A8A94] hover:text-[#F4F3EF]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {visiblePlates.map((plate) => {
          const isWide = plate.aspectRatio === '16:9';
          return (
            <button
              key={plate.id}
              type="button"
              onClick={() => onOpenPlate(plate.id)}
              className={`group relative overflow-hidden rounded-lg border border-[#23232A] bg-[#111115] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B731] ${
                isWide
                  ? 'aspect-[16/9] sm:col-span-2 lg:col-span-4'
                  : 'aspect-[3/4]'
              }`}
              aria-label={`View ${plate.title} in lightbox`}
            >
              <ArtworkImage
                src={plate.src}
                alt={plate.alt}
                title={plate.title}
                objectPosition={plate.objectPosition}
                className="transition-transform duration-300 ease-out group-hover:scale-[1.025]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
              <span className="absolute right-3.5 top-3.5 inline-flex h-9 w-9 items-center justify-center rounded-md bg-black/60 text-[#F4F3EF] opacity-0 backdrop-blur-sm transition-opacity duration-150 group-hover:opacity-100">
                <Maximize2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="text-xs text-[#D4D4D8]">{plate.subtitle}</p>
                <p className="mt-1 font-display text-lg font-semibold text-[#F4F3EF]">
                  {plate.title}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
