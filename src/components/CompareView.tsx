import { Check, Copy, Maximize2 } from 'lucide-react';
import { useState } from 'react';
import type { CharacterProfile, ReferencePlate } from '../types/characters';
import { ArtworkImage } from './ArtworkImage';

interface CompareViewProps {
  blaze: CharacterProfile;
  onyxfang: CharacterProfile;
  platesById: Record<string, ReferencePlate>;
  onOpenPlate: (plateId: string) => void;
}

export function CompareView({
  blaze,
  onyxfang,
  platesById,
  onOpenPlate,
}: CompareViewProps) {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex.toUpperCase());
    } catch {
      // Clipboard fallback silently handled
    }
    setCopiedHex(hex);
    window.setTimeout(() => {
      setCopiedHex((prev) => (prev === hex ? null : prev));
    }, 1400);
  };

  const columns: { profile: CharacterProfile; plate: ReferencePlate }[] = [
    { profile: blaze, plate: platesById[blaze.primaryPlateId] },
    { profile: onyxfang, plate: platesById[onyxfang.primaryPlateId] },
  ];

  return (
    <section className="border-t border-[#1E1E24] pt-14 pb-20 lg:pt-20 lg:pb-24">
      <div className="mb-10 max-w-2xl">
        <p className="mb-2 text-xs font-medium tracking-wide text-[#A1A1AA]">
          Side-by-Side Comparison
          <span className="mx-2 text-[#52525B]" aria-hidden="true">
            ·
          </span>
          Silhouette &amp; Palette Contrast
        </p>
        <h2 className="font-serif text-4xl font-semibold tracking-tight text-[#F4F3EF]">
          Blaze next to Onyxfang
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:gap-12">
        {columns.map(({ profile, plate }) => (
          <div key={profile.id} className="flex flex-col gap-6">
            <button
              type="button"
              onClick={() => onOpenPlate(plate.id)}
              className="group relative aspect-[3/4] w-full overflow-hidden rounded-lg border border-[#23232A] bg-[#111115] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B731]"
              aria-label={`Expand ${profile.name} portrait`}
            >
              <ArtworkImage
                src={plate.src}
                alt={plate.alt}
                title={plate.title}
                objectPosition={plate.objectPosition}
                className="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <span className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-md bg-black/60 text-[#F4F3EF] opacity-0 backdrop-blur-sm transition-opacity duration-150 group-hover:opacity-100">
                <Maximize2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="absolute inset-x-0 bottom-0 p-5">
                <h3 className="font-serif text-3xl font-semibold text-[#F4F3EF]">
                  {profile.name}
                </h3>
                <p className="mt-1 text-xs text-[#D4D4D8]">{profile.epithet}</p>
              </div>
            </button>

            <div>
              <p className="mb-2.5 text-xs font-medium text-[#8A8A94]">Palette Strip</p>
              <div className="grid grid-cols-5 gap-2">
                {profile.palette.map((swatch) => {
                  const isCopied = copiedHex === swatch.hex;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      onClick={() => handleCopyHex(swatch.hex)}
                      className="group flex flex-col items-start gap-1.5 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B731]"
                      title={`${swatch.name} — ${swatch.hex.toUpperCase()}`}
                    >
                      <span
                        className="block h-10 w-full rounded-md border border-white/15 transition-transform duration-150 group-hover:-translate-y-0.5"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <span className="flex items-center gap-1 font-mono text-[11px] tabular-nums text-[#A1A1AA] group-hover:text-[#F4F3EF]">
                        {isCopied ? (
                          <Check className="h-3 w-3 text-[#F5B731]" aria-hidden="true" />
                        ) : (
                          <Copy className="h-2.5 w-2.5 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                        )}
                        {isCopied ? 'Copied' : swatch.hex.toUpperCase()}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <dl className="divide-y divide-[#1E1E24] border-y border-[#1E1E24]">
              {profile.traits.map((trait) => (
                <div
                  key={trait.id}
                  className="flex items-baseline justify-between gap-4 py-2.5 text-sm"
                >
                  <dt className="text-xs font-medium text-[#8A8A94]">{trait.label}</dt>
                  <dd className="text-right text-[#F4F3EF]">{trait.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}
