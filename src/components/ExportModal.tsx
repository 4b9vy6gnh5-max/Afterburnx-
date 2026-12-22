import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import type { CharacterProfile } from '../types/characters';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  blaze: CharacterProfile;
  onyxfang: CharacterProfile;
}

type ExportFormat = 'markdown' | 'json' | 'prompts';

function buildMarkdown(profiles: CharacterProfile[]): string {
  return profiles
    .map((c) => {
      const traitLines = c.traits.map((t) => `- **${t.label}:** ${t.value}`).join('\n');
      const paletteLines = c.palette
        .map((p) => `- ${p.name} (${p.role}): \`${p.hex.toUpperCase()}\``)
        .join('\n');
      return `# ${c.name}\n\n${c.summary}\n\n## Visual Traits\n${traitLines}\n\n## Color Palette\n${paletteLines}\n\n## Notes\n${c.notes}\n\n## Art Prompt\n> ${c.artPrompt}`;
    })
    .join('\n\n---\n\n');
}

function buildPrompts(profiles: CharacterProfile[]): string {
  return profiles.map((c) => `${c.name}:\n${c.artPrompt}`).join('\n\n');
}

export function ExportModal({ isOpen, onClose, blaze, onyxfang }: ExportModalProps) {
  const [format, setFormat] = useState<ExportFormat>('markdown');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const content = useMemo(() => {
    const profiles = [blaze, onyxfang];
    if (format === 'markdown') return buildMarkdown(profiles);
    if (format === 'prompts') return buildPrompts(profiles);
    return JSON.stringify(
      {
        title: 'Blaze & Onyxfang Character Reference Archive',
        characters: profiles.map(({ id, name, traits, palette, notes, artPrompt }) => ({
          id,
          name,
          traits: traits.map(({ label, value }) => ({ label, value })),
          palette: palette.map(({ name: colorName, role, hex }) => ({
            name: colorName,
            role,
            hex: hex.toUpperCase(),
          })),
          notes,
          artPrompt,
        })),
      },
      null,
      2
    );
  }, [format, blaze, onyxfang]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      // Clipboard fallback silently handled
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handleDownload = () => {
    const ext = format === 'json' ? 'json' : format === 'markdown' ? 'md' : 'txt';
    const mime =
      format === 'json' ? 'application/json;charset=utf-8' : 'text/plain;charset=utf-8';
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `blaze-and-onyxfang.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Export character reference sheet"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#272730] bg-[#101014]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#1E1E24] px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F4F3EF]">
              Export Character Sheet
            </h2>
            <p className="text-xs text-[#8A8A94]">
              Includes your latest saved traits, hex swatches, and notes
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#A1A1AA] transition-colors hover:bg-[#1B1B22] hover:text-[#F4F3EF] cursor-pointer"
            aria-label="Close export modal"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-2 border-b border-[#1E1E24] px-6 py-3">
          {(
            [
              { id: 'markdown', label: 'Markdown' },
              { id: 'json', label: 'JSON' },
              { id: 'prompts', label: 'Art Prompts' },
            ] as const
          ).map((option) => {
            const active = format === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setFormat(option.id)}
                className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

        <div className="scrollbar-thin flex-1 overflow-auto p-6">
          <pre className="whitespace-pre-wrap break-words rounded-lg border border-[#1E1E24] bg-[#08080A] p-4 font-mono text-xs leading-relaxed text-[#D4D4D8]">
            {content}
          </pre>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#1E1E24] px-6 py-4">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#2C2C35] bg-[#16161C] px-4 py-2 text-sm font-medium text-[#F4F3EF] transition-colors hover:bg-[#1E1E26] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[#F5B731]" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-[#A1A1AA]" aria-hidden="true" />
                Copy Text
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#F5B731] px-4 py-2 text-sm font-semibold text-[#111113] transition-colors hover:bg-[#FFC74D] cursor-pointer"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download File
          </button>
        </div>
      </div>
    </div>
  );
}
