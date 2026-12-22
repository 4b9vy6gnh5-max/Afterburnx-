import { useState } from 'react';
import { Check, Copy, Maximize2, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { CharacterProfile, PaletteSwatch, ReferencePlate, TraitEntry } from '../types/characters';
import { ArtworkImage } from './ArtworkImage';

interface CharacterSheetProps {
  character: CharacterProfile;
  primaryPlate: ReferencePlate;
  secondaryPlate: ReferencePlate;
  onOpenPlate: (plateId: string) => void;
  onUpdateCharacter: (updated: CharacterProfile) => void;
}

export function CharacterSheet({
  character,
  primaryPlate,
  secondaryPlate,
  onOpenPlate,
  onUpdateCharacter,
}: CharacterSheetProps) {
  const [copiedHexId, setCopiedHexId] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [isAddingTrait, setIsAddingTrait] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newValue, setNewValue] = useState('');
  const [editingTraitId, setEditingTraitId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editValue, setEditValue] = useState('');

  const handleCopyHex = async (swatch: PaletteSwatch) => {
    try {
      await navigator.clipboard.writeText(swatch.hex.toUpperCase());
    } catch {
      // Clipboard fallback silently handled
    }
    setCopiedHexId(swatch.id);
    window.setTimeout(() => {
      setCopiedHexId((prev) => (prev === swatch.id ? null : prev));
    }, 1500);
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(character.artPrompt);
    } catch {
      // Clipboard fallback silently handled
    }
    setCopiedPrompt(true);
    window.setTimeout(() => setCopiedPrompt(false), 1800);
  };

  const handleAddTrait = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newLabel.trim();
    const value = newValue.trim();
    if (!label || !value) return;
    const entry: TraitEntry = {
      id: `${character.id}-trait-${Date.now()}`,
      label,
      value,
    };
    onUpdateCharacter({
      ...character,
      traits: [...character.traits, entry],
    });
    setNewLabel('');
    setNewValue('');
    setIsAddingTrait(false);
  };

  const startEditTrait = (trait: TraitEntry) => {
    setEditingTraitId(trait.id);
    setEditLabel(trait.label);
    setEditValue(trait.value);
  };

  const saveEditTrait = (id: string) => {
    const label = editLabel.trim();
    const value = editValue.trim();
    if (!label || !value) return;
    onUpdateCharacter({
      ...character,
      traits: character.traits.map((t) => (t.id === id ? { ...t, label, value } : t)),
    });
    setEditingTraitId(null);
  };

  const deleteTrait = (id: string) => {
    onUpdateCharacter({
      ...character,
      traits: character.traits.filter((t) => t.id !== id),
    });
  };

  const handleUpdateSwatchHex = (swatchId: string, hex: string) => {
    onUpdateCharacter({
      ...character,
      palette: character.palette.map((s) => (s.id === swatchId ? { ...s, hex } : s)),
    });
  };

  return (
    <article
      id={character.id}
      className="scroll-mt-24 border-t border-[#1E1E24] pt-14 pb-16 lg:pt-20 lg:pb-24"
    >
      {/* Header Row */}
      <div className="mb-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="mb-2 text-xs font-medium tracking-wide text-[#A1A1AA]">
            Character Sheet
            <span className="mx-2 text-[#52525B]" aria-hidden="true">
              ·
            </span>
            {character.epithet}
          </p>
          <h2 className="font-serif text-4xl font-semibold tracking-tight text-[#F4F3EF] sm:text-5xl">
            {character.name}
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-[#B4B4BC]">
            {character.summary}
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyPrompt}
          className="inline-flex min-h-[42px] w-fit items-center gap-2 rounded-md border border-[#2C2C35] bg-[#111115] px-4 py-2 text-sm font-medium text-[#F4F3EF] transition-colors duration-150 hover:border-[#42424E] hover:bg-[#17171D] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B731]"
        >
          {copiedPrompt ? (
            <>
              <Check className="h-4 w-4 text-[#F5B731]" aria-hidden="true" />
              Prompt Copied
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 text-[#A1A1AA]" aria-hidden="true" />
              Copy Art Prompt
            </>
          )}
        </button>
      </div>

      {/* Main Split Grid: Dual Art Plates + Spec Column */}
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Artwork Plates */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
          {[primaryPlate, secondaryPlate].map((plate) => (
            <div key={plate.id} className="group">
              <button
                type="button"
                onClick={() => onOpenPlate(plate.id)}
                className="relative block aspect-[3/4] w-full overflow-hidden rounded-lg bg-[#111115] border border-[#23232A] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B731]"
                aria-label={`Open full view of ${plate.title}`}
              >
                <ArtworkImage
                  src={plate.src}
                  alt={plate.alt}
                  title={plate.title}
                  objectPosition={plate.objectPosition}
                  className="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-80 transition-opacity duration-200 group-hover:opacity-100" />
                <span className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-md bg-black/60 text-[#F4F3EF] opacity-0 backdrop-blur-sm transition-opacity duration-150 group-hover:opacity-100">
                  <Maximize2 className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="text-sm font-semibold text-[#F4F3EF]">{plate.title}</p>
                  <p className="mt-0.5 text-xs text-[#D4D4D8]">{plate.subtitle}</p>
                </div>
              </button>
              <p className="mt-2.5 text-xs leading-relaxed text-[#8A8A94]">{plate.caption}</p>
            </div>
          ))}
        </div>

        {/* Right: Trait Ledger, Color Palette, Editable Notes */}
        <div className="flex flex-col gap-10 lg:col-span-5">
          {/* Visual Traits */}
          <section aria-labelledby={`${character.id}-traits-heading`}>
            <div className="mb-4 flex items-center justify-between gap-4">
              <h3
                id={`${character.id}-traits-heading`}
                className="font-display text-lg font-semibold text-[#F4F3EF]"
              >
                Visual Traits
              </h3>
              <button
                type="button"
                onClick={() => setIsAddingTrait((prev) => !prev)}
                className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-[#A1A1AA] transition-colors hover:text-[#F4F3EF] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B731]"
              >
                {isAddingTrait ? (
                  <>
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    Cancel
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add Trait
                  </>
                )}
              </button>
            </div>

            {isAddingTrait && (
              <form
                onSubmit={handleAddTrait}
                className="mb-4 flex flex-col gap-2.5 border-b border-[#23232A] pb-4"
              >
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
                  <input
                    type="text"
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    placeholder="Label (e.g. Weapon)"
                    className="sm:col-span-2 min-h-[40px] rounded-md border border-[#2C2C35] bg-[#111115] px-3 text-sm text-[#F4F3EF] placeholder:text-[#666670] focus:border-[#F5B731] focus:outline-none"
                    required
                  />
                  <input
                    type="text"
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    placeholder="Detail"
                    className="sm:col-span-3 min-h-[40px] rounded-md border border-[#2C2C35] bg-[#111115] px-3 text-sm text-[#F4F3EF] placeholder:text-[#666670] focus:border-[#F5B731] focus:outline-none"
                    required
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="min-h-[38px] rounded-md bg-[#F4F3EF] px-4 py-1.5 text-xs font-semibold text-[#08080A] transition-colors hover:bg-white cursor-pointer"
                  >
                    Save Trait
                  </button>
                </div>
              </form>
            )}

            <dl className="divide-y divide-[#1E1E24] border-y border-[#1E1E24]">
              {character.traits.map((trait) => (
                <div key={trait.id} className="group py-3">
                  {editingTraitId === trait.id ? (
                    <div className="flex flex-col gap-2">
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
                        <input
                          type="text"
                          value={editLabel}
                          onChange={(e) => setEditLabel(e.target.value)}
                          className="sm:col-span-2 min-h-[36px] rounded-md border border-[#2C2C35] bg-[#111115] px-2.5 text-sm text-[#F4F3EF] focus:border-[#F5B731] focus:outline-none"
                        />
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className="sm:col-span-3 min-h-[36px] rounded-md border border-[#2C2C35] bg-[#111115] px-2.5 text-sm text-[#F4F3EF] focus:border-[#F5B731] focus:outline-none"
                        />
                      </div>
                      <div className="flex items-center justify-end gap-3 text-xs">
                        <button
                          type="button"
                          onClick={() => setEditingTraitId(null)}
                          className="text-[#A1A1AA] hover:text-[#F4F3EF] cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => saveEditTrait(trait.id)}
                          className="font-semibold text-[#F5B731] hover:text-[#FFC74D] cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-baseline justify-between gap-4">
                      <dt className="shrink-0 text-xs font-medium text-[#8A8A94] sm:w-36">
                        {trait.label}
                      </dt>
                      <dd className="flex min-w-0 flex-1 items-baseline justify-between gap-2 text-sm text-[#F4F3EF]">
                        <span className="break-words">{trait.value}</span>
                        <span className="inline-flex shrink-0 items-center gap-1 opacity-0 transition-opacity duration-150 group-hover:opacity-100 focus-within:opacity-100">
                          <button
                            type="button"
                            onClick={() => startEditTrait(trait)}
                            className="p-1 text-[#71717A] transition-colors hover:text-[#F4F3EF] cursor-pointer"
                            aria-label={`Edit ${trait.label}`}
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteTrait(trait.id)}
                            className="p-1 text-[#71717A] transition-colors hover:text-[#F87171] cursor-pointer"
                            aria-label={`Remove ${trait.label}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </span>
                      </dd>
                    </div>
                  )}
                </div>
              ))}
            </dl>
          </section>

          {/* Interactive Color Palette */}
          <section aria-labelledby={`${character.id}-palette-heading`}>
            <div className="mb-4 flex items-baseline justify-between gap-4">
              <h3
                id={`${character.id}-palette-heading`}
                className="font-display text-lg font-semibold text-[#F4F3EF]"
              >
                Color Palette
              </h3>
              <span className="text-xs text-[#8A8A94]">Click hex to copy</span>
            </div>

            <div className="divide-y divide-[#1E1E24] border-y border-[#1E1E24]">
              {character.palette.map((swatch) => {
                const isCopied = copiedHexId === swatch.id;
                return (
                  <div
                    key={swatch.id}
                    className="flex items-center justify-between gap-4 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <label className="relative h-8 w-8 shrink-0 cursor-pointer overflow-hidden rounded-md border border-white/15">
                        <span
                          className="block h-full w-full"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        <input
                          type="color"
                          value={swatch.hex}
                          onChange={(e) => handleUpdateSwatchHex(swatch.id, e.target.value)}
                          className="sr-only"
                          aria-label={`Adjust ${swatch.name} color`}
                        />
                      </label>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#F4F3EF]">
                          {swatch.name}
                        </p>
                        <p className="truncate text-xs text-[#8A8A94]">{swatch.role}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyHex(swatch)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-xs tabular-nums text-[#D4D4D8] transition-colors hover:bg-[#17171D] hover:text-[#F4F3EF] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B731]"
                      aria-label={`Copy hex code ${swatch.hex}`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#F5B731]" aria-hidden="true" />
                          <span className="text-[#F5B731]">Copied</span>
                        </>
                      ) : (
                        swatch.hex.toUpperCase()
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Editable Notes */}
          <section aria-labelledby={`${character.id}-notes-heading`}>
            <div className="mb-3 flex items-baseline justify-between gap-4">
              <label
                id={`${character.id}-notes-heading`}
                htmlFor={`${character.id}-notes`}
                className="font-display text-lg font-semibold text-[#F4F3EF]"
              >
                Design Notes
              </label>
              <span className="text-xs text-[#8A8A94]">Saved locally</span>
            </div>
            <textarea
              id={`${character.id}-notes`}
              rows={4}
              value={character.notes}
              onChange={(e) => onUpdateCharacter({ ...character, notes: e.target.value })}
              placeholder="Add posing notes, lore, outfit variations, or lighting reminders..."
              className="w-full resize-y rounded-lg border border-[#23232A] bg-[#111115] p-3.5 text-sm leading-relaxed text-[#E4E4E7] placeholder:text-[#666670] transition-colors focus:border-[#F5B731] focus:outline-none"
            />
          </section>
        </div>
      </div>
    </article>
  );
}
