import { useEffect, useState } from 'react';
import { Compass, MapPin, X } from 'lucide-react';
import { LOCATION_ORDER, WORLD_LOCATIONS } from '../data/world';
import type { GameState, LocationId } from '../types/game';
import { ArtworkImage } from './ArtworkImage';

interface WorldMapModalProps {
  isOpen: boolean;
  gameState: GameState;
  canTravel: boolean;
  onClose: () => void;
  onTravel: (locationId: LocationId) => void;
}

export function WorldMapModal({
  isOpen,
  gameState,
  canTravel,
  onClose,
  onTravel,
}: WorldMapModalProps) {
  const [selectedId, setSelectedId] = useState<LocationId>(gameState.locationId);

  useEffect(() => {
    if (isOpen) {
      setSelectedId(gameState.locationId);
    }
  }, [isOpen, gameState.locationId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selected = WORLD_LOCATIONS[selectedId];
  const isCurrent = selectedId === gameState.locationId;

  const edges: [LocationId, LocationId][] = [];
  const seen = new Set<string>();
  for (const id of LOCATION_ORDER) {
    for (const target of WORLD_LOCATIONS[id].connectedTo) {
      const key = [id, target].sort().join('--');
      if (!seen.has(key)) {
        seen.add(key);
        edges.push([id, target]);
      }
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Living World Map"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-[#272730] bg-[#0D0D11]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#1E1E24] px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F4F3EF]">
              The Living Forest &amp; Scars
            </h2>
            <p className="text-xs text-[#8A8A94]">
              Active poacher camps:{' '}
              <span className="tabular-nums text-[#E4E4E7]">
                {gameState.activePoacherCamps}
              </span>
              <span className="mx-2 text-[#52525B]" aria-hidden="true">
                ·
              </span>
              Ruined clearings:{' '}
              <span className="tabular-nums text-[#E4E4E7]">
                {gameState.campsDestroyed}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#A1A1AA] transition-colors hover:bg-[#1A1A22] hover:text-[#F4F3EF] cursor-pointer"
            aria-label="Close map"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid flex-1 grid-cols-1 overflow-auto lg:grid-cols-12">
          {/* Interactive Map Canvas */}
          <div className="relative min-h-[340px] bg-[#0A0E0C] lg:col-span-7 lg:border-r lg:border-[#1E1E24]">
            <div
              className="pointer-events-none absolute inset-0 opacity-35"
              style={{
                background:
                  'radial-gradient(circle at 46% 48%, rgba(45,74,56,0.55) 0%, rgba(10,14,12,0.95) 68%)',
              }}
            />
            <svg
              viewBox="0 0 100 100"
              className="absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              {edges.map(([a, b]) => {
                const locA = WORLD_LOCATIONS[a];
                const locB = WORLD_LOCATIONS[b];
                return (
                  <line
                    key={`${a}-${b}`}
                    x1={locA.mapX}
                    y1={locA.mapY}
                    x2={locB.mapX}
                    y2={locB.mapY}
                    stroke="#2E3A33"
                    strokeWidth="0.6"
                    strokeDasharray="1.8 1.8"
                  />
                );
              })}
            </svg>

            {LOCATION_ORDER.map((id) => {
              const loc = WORLD_LOCATIONS[id];
              const active = id === selectedId;
              const current = id === gameState.locationId;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelectedId(id)}
                  style={{ left: `${loc.mapX}%`, top: `${loc.mapY}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 group cursor-pointer focus-visible:outline-none"
                >
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-150 ${
                      active
                        ? 'border-[#F5B731] bg-[#F5B731] text-[#0A0A0C] scale-110'
                        : current
                          ? 'border-[#EA6B2E] bg-[#EA6B2E]/25 text-[#F4F3EF]'
                          : 'border-[#3A433D] bg-[#121614] text-[#D4D4D8] group-hover:border-[#F5B731]'
                    }`}
                  >
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span
                    className={`whitespace-nowrap rounded bg-black/75 px-2 py-0.5 text-[11px] font-medium backdrop-blur-sm ${
                      active ? 'text-[#F5B731]' : 'text-[#E4E4E7]'
                    }`}
                  >
                    {loc.shortName}
                    {current ? ' (You)' : ''}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selected Location Details */}
          <div className="flex flex-col justify-between p-6 lg:col-span-5">
            <div className="space-y-4">
              <div className="aspect-[16/9] w-full overflow-hidden rounded-lg border border-[#23232A] bg-[#111115]">
                <ArtworkImage src={selected.image} alt={selected.name} title={selected.name} />
              </div>

              <div>
                <p className="text-xs text-[#A1A1AA]">{selected.subtitle}</p>
                <h3 className="mt-1 font-serif text-2xl font-semibold text-[#F4F3EF]">
                  {selected.name}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#B4B4BC]">
                  {selected.description}
                </p>
              </div>

              <div className="border-y border-[#1E1E24] py-3">
                <p className="text-[11px] font-medium text-[#8A8A94]">Current State</p>
                <p className="mt-1 text-sm text-[#F4F3EF]">
                  {gameState.locationStates[selectedId]}
                </p>
              </div>

              {gameState.worldScars.length > 0 && (
                <div>
                  <p className="text-[11px] font-medium text-[#8A8A94]">Permanent Scars</p>
                  <ul className="mt-1.5 space-y-1 text-xs text-[#B4B4BC]">
                    {gameState.worldScars.slice(-4).map((scar, idx) => (
                      <li key={`${scar}-${idx}`}>{scar}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] rounded-md border border-[#2C2C35] px-4 py-2 text-sm text-[#E4E4E7] transition-colors hover:bg-[#1A1A22] cursor-pointer"
              >
                Close
              </button>
              {canTravel && !isCurrent && (
                <button
                  type="button"
                  onClick={() => {
                    onTravel(selectedId);
                    onClose();
                  }}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#EA6B2E] px-4 py-2 text-sm font-semibold text-[#0A0A0C] transition-colors hover:bg-[#F58246] cursor-pointer"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  Travel Here
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
