import { Heart, MessageCircle, Shield, Footprints, Utensils, Bandage } from 'lucide-react';
import { describeGenetics } from '../game/genetics';
import type { TamingActionId } from '../game/taming';
import type { LiodenGameState, TamingState } from '../types/lioden';
import { TigerPortrait } from './TigerPortrait';

interface TamingPanelProps {
  gameState: LiodenGameState;
  taming: TamingState;
  rescueNameInput: string;
  onNameChange: (val: string) => void;
  onAction: (action: TamingActionId) => void;
  onSaveToDen: () => void;
  onDismissFled: () => void;
}

export function TamingPanel({
  gameState,
  taming,
  rescueNameInput,
  onNameChange,
  onAction,
  onSaveToDen,
  onDismissFled,
}: TamingPanelProps) {
  const { tiger, temperament, trust, patience, maxPatience, lastReaction, outcome } = taming;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-5 rounded-[10px] border border-[#7D965E] bg-[#1C2819] p-4 sm:grid-cols-12">
        <div className="sm:col-span-5 space-y-2.5">
          <TigerPortrait tiger={tiger} className="aspect-[4/3] border-2 border-[#8EA862]" />
          <div className="flex items-center justify-between text-xs px-1">
            <span className="font-semibold text-[#F2D985]">
              {tiger.age} {tiger.sex} · {temperament}
            </span>
            <span className="inline-flex items-center gap-1 text-[#F4C2B8]" title="Patience remaining">
              {Array.from({ length: maxPatience }).map((_, i) => (
                <Heart
                  key={i}
                  className={`h-3.5 w-3.5 ${
                    i < patience ? 'fill-[#DF6B5A] text-[#DF6B5A]' : 'text-[#4D5E43]'
                  }`}
                  aria-hidden="true"
                />
              ))}
            </span>
          </div>
          <p className="px-1 text-[11px] text-[#BED0A7]">{describeGenetics(tiger.genetics)}</p>
        </div>

        <div className="flex flex-col justify-between gap-4 sm:col-span-7">
          <div className="space-y-3">
            {/* Trust meter */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-[#D6E89F]">Trust Progress</span>
                <span className="font-mono font-semibold tabular-nums text-[#F4DF8F]">
                  {trust}% / 100%
                </span>
              </div>
              <div className="h-3.5 w-full overflow-hidden rounded-full border border-[#6E8554] bg-[#131D11]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#7AA552] via-[#BFD468] to-[#F2D985] transition-all duration-300"
                  style={{ width: `${trust}%` }}
                />
              </div>
            </div>

            <div className="rounded-[8px] border border-[#566E41] bg-[#151F12] p-3.5 font-serif text-sm leading-relaxed text-[#F5F2E4]">
              {lastReaction}
            </div>
          </div>

          {outcome === 'ongoing' && (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#BED0A7]">
                Choose your approach
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={gameState.inventory.meat <= 0}
                  onClick={() => onAction('offer_meat')}
                  className="flex min-h-[40px] items-center justify-between gap-2 rounded-full border border-[#F0D67C] bg-[#4F6D34] px-3.5 text-xs font-semibold text-[#FFFDF5] hover:bg-[#5E813E] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Utensils className="h-3.5 w-3.5 text-[#F6E299]" aria-hidden="true" />
                    Offer Meat
                  </span>
                  <span className="font-mono text-[11px] text-[#F6E299]">
                    {gameState.inventory.meat} left
                  </span>
                </button>

                <button
                  type="button"
                  disabled={gameState.inventory.bandages <= 0}
                  onClick={() => onAction('tend_wound')}
                  className="flex min-h-[40px] items-center justify-between gap-2 rounded-full border border-[#8EA862] bg-[#2C4023] px-3.5 text-xs font-semibold text-[#F5F2E4] hover:border-[#F0D67C] hover:bg-[#38522D] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Bandage className="h-3.5 w-3.5 text-[#F2D985]" aria-hidden="true" />
                    Tend Wound
                  </span>
                  <span className="font-mono text-[11px] text-[#DCE6C9]">
                    {gameState.inventory.bandages} left
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onAction('speak_softly')}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-[#6E8554] bg-[#23331D] px-3.5 text-xs font-medium text-[#EDF2DF] hover:border-[#F0D67C] cursor-pointer"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#B6CE78]" aria-hidden="true" />
                  Speak Softly
                </button>

                <button
                  type="button"
                  onClick={() => onAction('hold_ground')}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-[#6E8554] bg-[#23331D] px-3.5 text-xs font-medium text-[#EDF2DF] hover:border-[#F0D67C] cursor-pointer"
                >
                  <Shield className="h-3.5 w-3.5 text-[#E8C766]" aria-hidden="true" />
                  Hold Ground &amp; Bow
                </button>

                <button
                  type="button"
                  onClick={() => onAction('approach_slowly')}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-[#6E8554] bg-[#23331D] px-3.5 text-xs font-medium text-[#EDF2DF] hover:border-[#F0D67C] cursor-pointer"
                >
                  <Footprints className="h-3.5 w-3.5 text-[#D6E89F]" aria-hidden="true" />
                  Approach Slowly
                </button>

                <button
                  type="button"
                  onClick={() => onAction('back_away')}
                  className="inline-flex min-h-[38px] items-center justify-center rounded-full border border-[#566E41] px-3.5 text-xs text-[#BED0A7] hover:bg-[#2A3C22] cursor-pointer"
                >
                  Back Away Safely
                </button>
              </div>
            </div>
          )}

          {outcome === 'tamed' && (
            <div className="space-y-3 rounded-[8px] border border-[#F0D67C] bg-[#2B3F22] p-4">
              <p className="font-serif text-base font-semibold text-[#F6E299]">
                Trust Earned! Welcome to your Den.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <input
                  type="text"
                  value={rescueNameInput}
                  onChange={(e) => onNameChange(e.target.value)}
                  placeholder="Name this tiger..."
                  className="min-h-[38px] flex-1 min-w-[160px] rounded-full border border-[#8EA862] bg-[#162013] px-4 text-sm text-[#F5F2E4] focus:border-[#F2D985] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={onSaveToDen}
                  className="forest-menu-btn forest-menu-btn-primary min-h-[38px] px-5 text-xs font-semibold cursor-pointer"
                >
                  Bring to Den
                </button>
              </div>
            </div>
          )}

          {outcome === 'fled' && (
            <button
              type="button"
              onClick={onDismissFled}
              className="min-h-[40px] self-start rounded-full border border-[#8EA862] bg-[#304626] px-5 text-xs font-semibold text-[#F5F2E4] hover:bg-[#3F5C32] cursor-pointer"
            >
              Continue Exploring
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
