import { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Copy, Download, X } from 'lucide-react';
import type { ReferencePlate } from '../types/characters';
import { ArtworkImage } from './ArtworkImage';

interface LightboxProps {
  plates: ReferencePlate[];
  activePlateId: string | null;
  onClose: () => void;
  onSelectPlate: (plateId: string) => void;
}

export function Lightbox({
  plates,
  activePlateId,
  onClose,
  onSelectPlate,
}: LightboxProps) {
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const activeIndex = activePlateId
    ? plates.findIndex((p) => p.id === activePlateId)
    : -1;
  const activePlate = activeIndex >= 0 ? plates[activeIndex] : null;

  useEffect(() => {
    if (!activePlate) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        const next = plates[(activeIndex + 1) % plates.length];
        onSelectPlate(next.id);
      } else if (e.key === 'ArrowLeft') {
        const prev = plates[(activeIndex - 1 + plates.length) % plates.length];
        onSelectPlate(prev.id);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [activePlate, activeIndex, plates, onClose, onSelectPlate]);

  if (!activePlate) return null;

  const handlePrev = () => {
    const prev = plates[(activeIndex - 1 + plates.length) % plates.length];
    onSelectPlate(prev.id);
  };

  const handleNext = () => {
    const next = plates[(activeIndex + 1) % plates.length];
    onSelectPlate(next.id);
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(activePlate.prompt);
    } catch {
      // Clipboard fallback silently handled
    }
    setCopiedPrompt(true);
    window.setTimeout(() => setCopiedPrompt(false), 1600);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={activePlate.title}
      className="fixed inset-0 z-50 flex flex-col bg-[#060608]/96 backdrop-blur-md"
      onClick={onClose}
    >
      {/* Top Bar */}
      <div
        className="flex items-center justify-between gap-4 border-b border-[#1E1E24] px-6 py-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="truncate font-display text-base font-semibold text-[#F4F3EF]">
            {activePlate.title}
          </p>
          <p className="truncate text-xs text-[#A1A1AA]">
            {activePlate.subtitle}
            <span className="mx-2 text-[#52525B]" aria-hidden="true">
              ·
            </span>
            {activePlate.aspectRatio}
            <span className="mx-2 text-[#52525B]" aria-hidden="true">
              ·
            </span>
            <span className="tabular-nums">
              {activeIndex + 1} / {plates.length}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyPrompt}
            className="hidden sm:inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#2C2C35] bg-[#111115] px-3.5 py-2 text-xs font-medium text-[#F4F3EF] transition-colors hover:bg-[#1A1A21] cursor-pointer"
          >
            {copiedPrompt ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#F5B731]" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />
                Copy Prompt
              </>
            )}
          </button>

          <a
            href={activePlate.src}
            download={`${activePlate.id}.jpg`}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#2C2C35] bg-[#111115] px-3.5 py-2 text-xs font-medium text-[#F4F3EF] transition-colors hover:bg-[#1A1A21]"
            aria-label="Download image"
          >
            <Download className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />
            <span className="hidden sm:inline">Download</span>
          </a>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#2C2C35] bg-[#111115] text-[#F4F3EF] transition-colors hover:bg-[#1A1A21] cursor-pointer"
            aria-label="Close lightbox"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Main Viewport */}
      <div
        className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-6 sm:px-16"
        onClick={onClose}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handlePrev();
          }}
          className="absolute left-3 sm:left-6 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#2C2C35] bg-[#111115]/90 text-[#F4F3EF] transition-colors hover:bg-[#1E1E26] cursor-pointer"
          aria-label="Previous image"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        <div
          className="relative max-h-[calc(100vh-190px)] max-w-5xl overflow-hidden rounded-lg border border-[#23232A] bg-[#0B0B0E]"
          onClick={(e) => e.stopPropagation()}
        >
          <ArtworkImage
            src={activePlate.src}
            alt={activePlate.alt}
            title={activePlate.title}
            className="!h-auto max-h-[calc(100vh-190px)] !w-auto max-w-full !object-contain"
          />
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleNext();
          }}
          className="absolute right-3 sm:right-6 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#2C2C35] bg-[#111115]/90 text-[#F4F3EF] transition-colors hover:bg-[#1E1E26] cursor-pointer"
          aria-label="Next image"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Caption Footer */}
      <div
        className="border-t border-[#1E1E24] px-6 py-4 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="mx-auto max-w-2xl text-sm text-[#B4B4BC]">{activePlate.caption}</p>
      </div>
    </div>
  );
}
