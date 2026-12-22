import { CAST_MEMBERS } from '../data/world';
import type { ActiveCharacterId, GameState, NpcStatus } from '../types/game';
import { ArtworkImage } from './ArtworkImage';

interface StatusPanelProps {
  gameState: GameState;
  onOpenCast: (focusId?: ActiveCharacterId) => void;
}

const STATUS_LABELS: Record<NpcStatus, string> = {
  unmet: 'Not yet encountered',
  nearby: 'Nearby in the trees',
  ally: 'Fighting beside you',
  recovering_hub: 'Waiting at his house',
  active_enemy: 'Inside the compound',
  defeated: 'Defeated',
};

interface MeterRowProps {
  label: string;
  value: number;
  barColor: string;
  inverse?: boolean;
}

function MeterRow({ label, value, barColor }: MeterRowProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between text-xs">
        <span className="font-medium text-[#A1A1AA]">{label}</span>
        <span className="font-mono tabular-nums text-[#F4F3EF]">{clamped}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#1C1C22]">
        <div
          className="h-full rounded-full transition-all duration-300 ease-out"
          style={{ width: `${clamped}%`, backgroundColor: barColor }}
        />
      </div>
    </div>
  );
}

export function StatusPanel({ gameState, onOpenCast }: StatusPanelProps) {
  const spotlight = CAST_MEMBERS[gameState.activeCharacter] ?? CAST_MEMBERS.onyxfang;
  const { stats } = gameState;

  return (
    <aside className="flex flex-col gap-6">
      {/* Active Portrait Spotlight */}
      <button
        type="button"
        onClick={() => onOpenCast(spotlight.id)}
        className="group relative block aspect-[4/5] w-full overflow-hidden rounded-lg border border-[#23232A] bg-[#111115] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA6B2E]"
      >
        <ArtworkImage
          src={spotlight.portrait}
          alt={spotlight.name}
          title={spotlight.name}
          objectPosition="center 16%"
          className="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <p className="text-[11px] font-medium text-[#D4D4D8]">
            {spotlight.id === 'onyxfang' ? 'In Focus' : 'Present in Scene'}
          </p>
          <p className="mt-0.5 font-serif text-2xl font-semibold text-[#F4F3EF]">
            {spotlight.name}
          </p>
          <p className="mt-0.5 text-xs text-[#A1A1AA]">{spotlight.role}</p>
        </div>
      </button>

      {/* Core Stats */}
      <section className="space-y-3.5 border-y border-[#1E1E24] py-5">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-sm font-semibold text-[#F4F3EF]">
            Onyxfang’s Condition
          </h2>
          <span className="text-[11px] text-[#8A8A94] tabular-nums">
            Turn {gameState.turn}
          </span>
        </div>

        <MeterRow label="Health" value={stats.health} barColor="#C94A38" />
        <MeterRow label="Injury Severity" value={stats.injurySeverity} barColor="#992B2B" />
        <MeterRow label="Fury" value={stats.fury} barColor="#EA6B2E" />
        <MeterRow label="Tiger Bond" value={stats.tigerBond} barColor="#F5B731" />
        <MeterRow label="Stealth" value={stats.stealth} barColor="#6D8C7C" />
        <MeterRow label="Combat" value={stats.combat} barColor="#B8B8C2" />
        <MeterRow label="Reputation" value={stats.reputation} barColor="#D97736" />
      </section>

      {/* World Counters */}
      <section className="grid grid-cols-3 gap-3 text-center">
        <div>
          <p className="font-display text-xl font-semibold tabular-nums text-[#F5B731]">
            {gameState.tigersSaved}
          </p>
          <p className="mt-0.5 text-[11px] text-[#8A8A94]">Saved</p>
        </div>
        <div>
          <p className="font-display text-xl font-semibold tabular-nums text-[#E4E4E7]">
            {gameState.tigersLost}
          </p>
          <p className="mt-0.5 text-[11px] text-[#8A8A94]">Graves</p>
        </div>
        <div>
          <p className="font-display text-xl font-semibold tabular-nums text-[#EA6B2E]">
            {gameState.campsDestroyed}
          </p>
          <p className="mt-0.5 text-[11px] text-[#8A8A94]">Ruined</p>
        </div>
      </section>

      {/* Scars & Wounds */}
      <section className="space-y-2 border-t border-[#1E1E24] pt-4">
        <h3 className="text-xs font-semibold text-[#D4D4D8]">Wounds &amp; Scars</h3>
        <ul className="space-y-1.5 text-xs leading-relaxed text-[#8A8A94]">
          {gameState.wounds.map((wound, idx) => (
            <li key={`${wound}-${idx}`} className="break-words">
              {wound}
            </li>
          ))}
        </ul>
      </section>

      {/* Allies */}
      <section className="space-y-2.5 border-t border-[#1E1E24] pt-4">
        <h3 className="text-xs font-semibold text-[#D4D4D8]">Key Figures</h3>
        <div className="space-y-2 text-xs">
          {(['blaze', 'iris', 'boss'] as const).map((npcId) => {
            const npc = CAST_MEMBERS[npcId];
            const status =
              npcId === 'blaze'
                ? gameState.blazeStatus
                : npcId === 'iris'
                  ? gameState.irisStatus
                  : gameState.bossStatus;
            return (
              <button
                key={npcId}
                type="button"
                onClick={() => onOpenCast(npcId)}
                className="flex w-full items-center justify-between gap-2 text-left transition-colors hover:text-[#F4F3EF] cursor-pointer"
              >
                <span className="font-medium text-[#E4E4E7]">{npc.name}</span>
                <span className="truncate text-[#8A8A94]">{STATUS_LABELS[status]}</span>
              </button>
            );
          })}
        </div>
      </section>
    </aside>
  );
}
