import { ArrowRight, Map, Users } from 'lucide-react';
import { CAST_MEMBERS, TITLE_KEY_ART } from '../data/world';
import { ArtworkImage } from './ArtworkImage';

interface TitleScreenProps {
  hasSavedRun: boolean;
  savedTurn: number;
  onStartNew: () => void;
  onContinue: () => void;
  onOpenCast: () => void;
  onOpenMap: () => void;
}

export function TitleScreen({
  hasSavedRun,
  savedTurn,
  onStartNew,
  onContinue,
  onOpenCast,
  onOpenMap,
}: TitleScreenProps) {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#070709] text-[#F4F3EF]">
      {/* Full-bleed Painted Key Art */}
      <div className="absolute inset-0">
        <ArtworkImage
          src={TITLE_KEY_ART}
          alt="A mother tiger and her cub standing in a dense misty forest at twilight."
          title="The Tigers' Blade"
          objectPosition="center 35%"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070709]/95 via-[#070709]/72 to-[#070709]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-transparent to-[#070709]/55" />
      </div>

      {/* Minimal Top Bar */}
      <header className="relative z-10 mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-6 lg:px-10">
        <span className="font-display text-lg font-bold tracking-tight text-[#F4F3EF] whitespace-nowrap shrink-0">
          The Tigers’ Blade
        </span>

        <div className="flex items-center gap-6 text-sm font-medium text-[#D4D4D8]">
          <button
            type="button"
            onClick={onOpenMap}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[#F4F3EF] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Map className="h-4 w-4 text-[#A1A1AA]" aria-hidden="true" />
            World Map
          </button>
          <button
            type="button"
            onClick={onOpenCast}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[#F4F3EF] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Users className="h-4 w-4 text-[#A1A1AA]" aria-hidden="true" />
            Cast
          </button>
        </div>
      </header>

      {/* Main Hero */}
      <main className="relative z-10 mx-auto flex min-h-[calc(100vh-4rem)] max-w-[1280px] flex-col justify-center px-6 pb-16 pt-8 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-[#D4D4D8]">
            Interactive Survival Thriller
            <span className="mx-2 text-[#71717A]" aria-hidden="true">
              ·
            </span>
            Onyxfang · Blaze · Iris · The Boss
          </p>

          <h1 className="mt-5 font-serif text-[clamp(2.75rem,5.4vw,4.75rem)] font-semibold leading-[1.02] tracking-tight text-[#F4F3EF]">
            The Tigers’ Blade
          </h1>
          <p className="mt-2 font-display text-xl font-semibold tracking-tight text-[#EA6B2E] sm:text-2xl">
            Onyxfang’s Fury
          </p>

          <p className="mt-6 max-w-xl text-[15px] leading-[1.7] text-[#D4D4D8]">
            The forest remembers every boot print and every lost tiger. Step into Onyxfang’s
            boots—dagger strapped to her thigh, old scars still aching—to dismantle poacher
            camps, survive the ambush, earn fierce allies, and bring down the fortified
            compound.
          </p>

          {/* Actions */}
          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            {hasSavedRun ? (
              <>
                <button
                  type="button"
                  onClick={onContinue}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-md bg-[#EA6B2E] px-6 py-3 text-sm font-semibold text-[#0A0A0C] transition-colors hover:bg-[#F58246] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA6B2E]"
                >
                  Continue Hunt
                  <span className="tabular-nums opacity-80">· Turn {savedTurn}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onStartNew}
                  className="min-h-[48px] rounded-md border border-white/25 bg-black/35 px-5 py-3 text-sm font-medium text-[#F4F3EF] backdrop-blur-sm transition-colors hover:bg-black/55 cursor-pointer"
                >
                  Start New Run
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onStartNew}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-md bg-[#EA6B2E] px-6 py-3 text-sm font-semibold text-[#0A0A0C] transition-colors hover:bg-[#F58246] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA6B2E]"
              >
                Begin the Hunt
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Character Strip */}
          <div className="mt-14 border-t border-white/15 pt-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {(['onyxfang', 'blaze', 'iris', 'boss'] as const).map((id) => {
                const member = CAST_MEMBERS[id];
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={onOpenCast}
                    className="group flex items-center gap-3 text-left transition-opacity hover:opacity-100 cursor-pointer"
                  >
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-md border border-white/20 bg-[#141418]">
                      <ArtworkImage
                        src={member.portrait}
                        alt={member.name}
                        objectPosition="center 18%"
                        className="transition-transform duration-200 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-semibold text-[#F4F3EF]">
                        {member.name}
                      </p>
                      <p className="truncate text-[11px] text-[#A1A1AA]">
                        {id === 'onyxfang'
                          ? 'Blade'
                          : id === 'blaze'
                            ? 'Refuge'
                            : id === 'iris'
                              ? 'Tracker'
                              : 'Target'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
