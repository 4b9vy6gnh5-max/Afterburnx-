import { useState } from 'react';
import { Heart } from 'lucide-react';
import { DEN_ART } from '../game/content';
import { describeGenetics } from '../game/genetics';
import type { ApparelItem, ApparelSlot, LiodenGameState, Tiger } from '../types/lioden';
import { ArtworkImage } from './ArtworkImage';
import { TigerCustomizerModal } from './TigerCustomizerModal';
import { TigerPortrait } from './TigerPortrait';

interface DenPanelProps {
  gameState: LiodenGameState;
  onRename: (tigerId: string, newName: string) => void;
  onFeed: (tigerId: string) => void;
  onEquipApparel: (tigerId: string, item: ApparelItem) => void;
  onUnequipSlot: (tigerId: string, slot: ApparelSlot) => void;
  onUnequipAll: (tigerId: string) => void;
  onApplyCoatApplicator: (tigerId: string, applicatorId: string) => void;
  onToggleCompanion: (tigerId: string) => void;
  onBreedPair: (motherId: string, fatherId: string) => void;
  onUseHeatCatalyst: (tigerId: string) => void;
  onUseMutagenCharm: (tigerId: string) => void;
  onRelease: (tigerId: string) => void;
  onGoExplore: () => void;
  onGoShop: () => void;
}

export function DenPanel({
  gameState,
  onRename,
  onFeed,
  onEquipApparel,
  onUnequipSlot,
  onUnequipAll,
  onApplyCoatApplicator,
  onToggleCompanion,
  onBreedPair,
  onUseHeatCatalyst,
  onUseMutagenCharm,
  onRelease,
  onGoExplore,
  onGoShop,
}: DenPanelProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [breedMaleId, setBreedMaleId] = useState('');
  const [breedFemaleId, setBreedFemaleId] = useState('');

  const selected: Tiger | undefined = gameState.den.find((t) => t.id === selectedId);
  const adultMales = gameState.den.filter((t) => t.sex === 'Male' && t.age === 'Adult');
  const heatFemales = gameState.den.filter(
    (t) => t.sex === 'Female' && t.age === 'Adult' && t.inHeat && !t.pregnant
  );

  const openTiger = (t: Tiger) => {
    setSelectedId(t.id);
  };

  return (
    <div className="space-y-4">
      <div className="lioden-panel">
        <div className="lioden-panel-header flex items-center justify-between px-5 py-2.5 text-base">
          <span>Your Den</span>
          <span className="font-mono text-xs font-normal tabular-nums text-[#DCE6C9]">
            Pride: {gameState.den.length} · Meat: {gameState.inventory.meat}
          </span>
        </div>

        <div className="relative h-36 w-full overflow-hidden border-b border-[#6E8554]">
          <ArtworkImage src={DEN_ART} alt="Hidden Den Sanctuary" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#243320] via-[#243320]/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-4">
            <p className="text-xs text-[#DCE6C9]">
              Hidden forest sanctuary — feed, rename, dress, and breed your rescued pride.
            </p>
          </div>
        </div>

        <div className="p-5">
          {gameState.den.length === 0 ? (
            <div className="rounded-[5px] border border-[#475E38] bg-[#1C2819] p-8 text-center">
              <p className="font-serif text-xl text-[#F5F2E4]">Your Den is empty.</p>
              <p className="mt-2 text-xs text-[#BED0A7]">
                Explore the Deep Forest, Broken Camps, and Circus Grounds to rescue tigers and bring them home.
              </p>
              <button
                type="button"
                onClick={onGoExplore}
                className="mt-5 min-h-[40px] rounded-[4px] border border-[#F0D67C] bg-[#5C7D3D] px-5 text-sm font-semibold text-[#FFFDF5] hover:bg-[#6E934A] cursor-pointer"
              >
                Explore Territory
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Compact Pride Table */}
              <div className="overflow-hidden rounded-[5px] border border-[#6E8554]">
                <div className="bg-[#2D4024] px-4 py-2 font-serif text-xs font-semibold text-[#F2D985]">
                  Pride Overview
                </div>
                <ol className="divide-y divide-[#37492E] bg-[#1C2819] text-xs">
                  {gameState.den.map((t, idx) => {
                    const mood = t.pregnant
                      ? `Pregnant (${t.gestationDaysLeft}d)`
                      : t.inHeat
                        ? 'In Heat'
                        : t.hunger >= 60
                          ? 'Hungry'
                          : t.happiness >= 75
                            ? 'Happy'
                            : 'Content';
                    return (
                      <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
                        <button
                          type="button"
                          onClick={() => openTiger(t)}
                          className="text-left text-[#DCE6C9] hover:text-[#F7E5A2] cursor-pointer"
                        >
                          <span className="mr-2 font-mono text-[#92AA78]">{idx + 1}.</span>
                          <span className="font-semibold text-[#FFFDF5]">{t.name}</span>
                          <span>
                            {' '}
                            – {t.age} {t.sex} – {t.genetics.baseCoat} base
                            {t.genetics.markings[0] ? `, ${t.genetics.markings[0].name}` : ''} –{' '}
                          </span>
                          <span
                            className={
                              mood === 'In Heat' || mood.startsWith('Pregnant')
                                ? 'font-semibold text-[#F2D985]'
                                : mood === 'Hungry'
                                  ? 'font-semibold text-[#F88B7D]'
                                  : 'text-[#BED0A7]'
                            }
                          >
                            {mood}
                          </span>
                          {gameState.companionTigerId === t.id && (
                            <span className="ml-2 text-[#E3A74E]">· Companion</span>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => openTiger(t)}
                          className="text-[#F2D985] hover:underline cursor-pointer"
                        >
                          View
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Tiger Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {gameState.den.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => openTiger(t)}
                    className="overflow-hidden rounded-[5px] border border-[#6E8554] bg-[#1C2819] p-3 text-left transition-colors hover:border-[#F2D985] cursor-pointer"
                  >
                    <TigerPortrait tiger={t} className="aspect-[6/5] border-[#475E38]" />
                    <div className="mt-2.5 space-y-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-serif text-base font-semibold text-[#FFFDF5]">
                          {t.name}
                        </h3>
                        <span className="text-[11px] text-[#BED0A7]">
                          {t.age} {t.sex}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#9BB282]">{describeGenetics(t.genetics)}</p>
                      <div className="flex flex-wrap gap-x-3 pt-1 font-mono text-[11px] tabular-nums text-[#DCE6C9]">
                        <span>HP {t.health}</span>
                        <span>Happy {t.happiness}</span>
                        <span>Bond {t.bond}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Breeding Box */}
      {gameState.den.length > 0 && (
        <div className="lioden-panel">
          <div className="lioden-panel-header flex items-center gap-2 px-5 py-2.5 text-base">
            <Heart className="h-4 w-4 text-[#E3A74E]" aria-hidden="true" />
            <span>Breeding Grounds</span>
          </div>
          <div className="space-y-4 p-5">
            <p className="text-xs text-[#BED0A7]">
              Pair 1 Adult Male with 1 Adult Female in Heat. Cubs inherit base coats, markings, eye colors, and rare mutations.
            </p>
            {adultMales.length === 0 || heatFemales.length === 0 ? (
              <p className="text-xs text-[#DCE6C9]">
                {adultMales.length === 0 && 'No Adult Male in Den yet. '}
                {heatFemales.length === 0 && 'No Adult Female currently in Heat (or use a Heat Catalyst).'}
              </p>
            ) : (
              <div className="flex flex-wrap items-end gap-3">
                <div className="min-w-[180px] flex-1">
                  <label className="mb-1 block text-xs text-[#BED0A7]">Adult Male</label>
                  <select
                    value={breedMaleId || adultMales[0].id}
                    onChange={(e) => setBreedMaleId(e.target.value)}
                    className="min-h-[38px] w-full rounded-[4px] border border-[#759056] bg-[#162013] px-3 text-sm text-[#F5F2E4]"
                  >
                    {adultMales.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.genetics.baseCoat})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="min-w-[180px] flex-1">
                  <label className="mb-1 block text-xs text-[#BED0A7]">Female in Heat</label>
                  <select
                    value={breedFemaleId || heatFemales[0].id}
                    onChange={(e) => setBreedFemaleId(e.target.value)}
                    className="min-h-[38px] w-full rounded-[4px] border border-[#759056] bg-[#162013] px-3 text-sm text-[#F5F2E4]"
                  >
                    {heatFemales.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name} ({f.genetics.baseCoat})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onBreedPair(
                      breedFemaleId || heatFemales[0].id,
                      breedMaleId || adultMales[0].id
                    );
                    setBreedMaleId('');
                    setBreedFemaleId('');
                  }}
                  className="min-h-[38px] rounded-[4px] border border-[#F0D67C] bg-[#5C7D3D] px-5 text-xs font-semibold text-[#FFFDF5] hover:bg-[#6E934A] cursor-pointer"
                >
                  Confirm Pairing
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Lioden-Style Tiger Customization Studio Modal */}
      {selected && (
        <TigerCustomizerModal
          gameState={gameState}
          tiger={selected}
          onClose={() => setSelectedId(null)}
          onRename={onRename}
          onFeed={onFeed}
          onEquipApparel={onEquipApparel}
          onUnequipSlot={onUnequipSlot}
          onUnequipAll={onUnequipAll}
          onApplyCoatApplicator={onApplyCoatApplicator}
          onToggleCompanion={onToggleCompanion}
          onUseHeatCatalyst={onUseHeatCatalyst}
          onUseMutagenCharm={onUseMutagenCharm}
          onRelease={onRelease}
          onGoShop={onGoShop}
        />
      )}
    </div>
  );
}
