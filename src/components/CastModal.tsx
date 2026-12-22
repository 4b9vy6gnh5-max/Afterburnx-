import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CAST_MEMBERS } from '../data/world';
import type { ActiveCharacterId } from '../types/game';
import { ArtworkImage } from './ArtworkImage';

interface CastModalProps {
  isOpen: boolean;
  initialFocusId?: ActiveCharacterId;
  onClose: () => void;
}

const CAST_ORDER: ActiveCharacterId[] = ['onyxfang', 'blaze', 'iris', 'boss'];

export function CastModal({ isOpen, initialFocusId = 'onyxfang', onClose }: CastModalProps) {
  const [selectedId, setSelectedId] = useState<ActiveCharacterId>(initialFocusId);

  useEffect(() => {
    if (isOpen) {
      setSelectedId(initialFocusId);
    }
  }, [isOpen, initialFocusId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const member = CAST_MEMBERS[selectedId];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Character Dossier"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#272730] bg-[#0D0D11]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#1E1E24] px-6 py-4">
          <div className="flex items-center gap-1 rounded-lg border border-[#23232A] bg-[#141418] p-1">
            {CAST_ORDER.map((id) => {
              const active = id === selectedId;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelectedId(id)}
                  className={`min-h-[34px] rounded-md px-3.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#26262F] text-[#F4F3EF]'
                      : 'text-[#8A8A94] hover:text-[#F4F3EF]'
                  }`}
                >
                  {CAST_MEMBERS[id].name}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#A1A1AA] transition-colors hover:bg-[#1A1A22] hover:text-[#F4F3EF] cursor-pointer"
            aria-label="Close character dossier"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-8 overflow-auto p-6 md:grid-cols-12">
          <div
            className={`grid gap-4 md:col-span-6 ${
              member.secondaryPortrait ? 'grid-cols-2' : 'grid-cols-1'
            }`}
          >
            <div className="aspect-[3/4] overflow-hidden rounded-lg border border-[#23232A] bg-[#111115]">
              <ArtworkImage
                src={member.portrait}
                alt={`${member.name} portrait`}
                objectPosition="center 15%"
              />
            </div>
            {member.secondaryPortrait && (
              <div className="aspect-[3/4] overflow-hidden rounded-lg border border-[#23232A] bg-[#111115]">
                <ArtworkImage
                  src={member.secondaryPortrait}
                  alt={`${member.name} alternate view`}
                  objectPosition="center 12%"
                />
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center gap-5 md:col-span-6">
            <div>
              <p className="text-xs text-[#A1A1AA]">{member.role}</p>
              <h2 className="mt-1 font-serif text-4xl font-semibold text-[#F4F3EF]">
                {member.name}
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-[#D4D4D8]">{member.bio}</p>

            <div className="border-t border-[#1E1E24] pt-4">
              <p className="text-xs font-medium text-[#8A8A94]">Appearance</p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#B4B4BC]">
                {member.appearance}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
