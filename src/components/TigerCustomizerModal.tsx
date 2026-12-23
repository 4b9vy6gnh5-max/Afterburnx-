import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Coins,
  Flower2,
  Heart,
  Leaf,
  Lock,
  Pencil,
  Shield,
  Sparkles,
  Star,
  Utensils,
  X,
} from 'lucide-react';
import { COAT_APPLICATOR_POOL, TITLE_KEY_ART, UNNATURAL_COATS } from '../game/content';
import { BASE_COAT_COLORS, describeGenetics } from '../game/genetics';
import type {
  ApparelItem,
  ApparelSlot,
  CoatApplicatorItem,
  LiodenGameState,
  Tiger,
  UnnaturalBaseCoat,
} from '../types/lioden';
import { ApparelIcon } from './ApparelIcon';
import { TigerPortrait } from './TigerPortrait';

type ApparelTabId = 'neck' | 'head' | 'body' | 'legs_aura';

const APPAREL_TABS: { id: ApparelTabId; label: string; icon: typeof Flower2 }[] = [
  { id: 'neck', label: 'Collars', icon: Shield },
  { id: 'head', label: 'Flowers', icon: Flower2 },
  { id: 'body', label: 'Scarves', icon: Leaf },
  { id: 'legs_aura', label: 'Wraps', icon: Sparkles },
];

function MiniTigerCoatBadge({
  coatColor,
  stripeColor,
}: {
  coatColor: string;
  stripeColor: string;
}) {
  return (
    <svg viewBox="0 0 64 40" className="h-9 w-14 shrink-0 rounded border border-[#C9AF63] bg-[#E8ECCF]" aria-hidden="true">
      <path
        d="M12 28 L12 18 Q12 12 20 12 L40 12 Q49 12 52 19 L52 29 L46 29 L46 22 L38 22 L38 29 L33 29 L33 22 L23 22 L23 29 L18 29 L18 22 L15 29 Z"
        fill={coatColor}
        stroke="#2B2113"
        strokeWidth="1.5"
      />
      <circle cx="15" cy="14" r="5.5" fill={coatColor} stroke="#2B2113" strokeWidth="1.5" />
      <path d="M51 18 Q58 14 57 24" fill="none" stroke={coatColor} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M24 12 L25 19 M30 12 L31 20 M36 12 L37 19 M42 13 L43 19" stroke={stripeColor} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

interface TigerCustomizerModalProps {
  gameState: LiodenGameState;
  tiger: Tiger;
  onClose: () => void;
  onRename: (tigerId: string, newName: string) => void;
  onFeed: (tigerId: string) => void;
  onEquipApparel: (tigerId: string, item: ApparelItem) => void;
  onUnequipSlot: (tigerId: string, slot: ApparelSlot) => void;
  onUnequipAll: (tigerId: string) => void;
  onApplyCoatApplicator: (tigerId: string, applicatorId: string) => void;
  onToggleCompanion: (tigerId: string) => void;
  onUseHeatCatalyst: (tigerId: string) => void;
  onUseMutagenCharm: (tigerId: string) => void;
  onRelease: (tigerId: string) => void;
  onGoShop: () => void;
}

export function TigerCustomizerModal({
  gameState,
  tiger,
  onClose,
  onRename,
  onFeed,
  onEquipApparel,
  onUnequipSlot,
  onUnequipAll,
  onApplyCoatApplicator,
  onToggleCompanion,
  onUseHeatCatalyst,
  onUseMutagenCharm,
  onRelease,
  onGoShop,
}: TigerCustomizerModalProps) {
  const [apparelTab, setApparelTab] = useState<ApparelTabId>('neck');
  const [editingName, setEditingName] = useState(false);
  const [renameDraft, setRenameDraft] = useState(tiger.name);
  const [confirmRelease, setConfirmRelease] = useState(false);
  const [rightInfoMode, setRightInfoMode] = useState<'coats' | 'breed'>('coats');

  const slotsForTab: ApparelSlot[] =
    apparelTab === 'legs_aura' ? ['legs', 'atmosphere'] : [apparelTab];

  const equippedInTab = slotsForTab
    .map((slot) => tiger.apparel[slot])
    .filter((item): item is ApparelItem => Boolean(item));

  const bagInTab = gameState.inventory.apparelItems.filter((item) =>
    slotsForTab.includes(item.slot)
  );

  const isUnnatural = UNNATURAL_COATS.includes(
    tiger.genetics.baseCoat as UnnaturalBaseCoat
  );
  const naturalCoat =
    tiger.genetics.naturalCoat ??
    (isUnnatural ? 'Classic Orange' : tiger.genetics.baseCoat);
  const naturalSwatch =
    BASE_COAT_COLORS[naturalCoat] ?? BASE_COAT_COLORS['Classic Orange'];

  const ownedApplicators = gameState.inventory.coatApplicators ?? [];

  const findOwnedApplicator = (coat: UnnaturalBaseCoat): CoatApplicatorItem | undefined =>
    ownedApplicators.find((a) => a.coat === coat);

  const countOwnedApplicator = (coat: UnnaturalBaseCoat): number =>
    ownedApplicators.filter((a) => a.coat === coat).length;

  const commitRename = () => {
    if (renameDraft.trim()) {
      onRename(tiger.id, renameDraft.trim());
    }
    setEditingName(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Customize ${tiger.name}`}
      className="fixed inset-0 z-50 overflow-y-auto bg-[#1B2915]"
    >
      {/* Sunlit Forest Glade Backdrop */}
      <div className="fixed inset-0 pointer-events-none">
        <img
          src={TITLE_KEY_ART}
          alt=""
          className="h-full w-full object-cover opacity-55 blur-[2px] scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#23351C]/72 via-[#293E20]/40 to-[#182513]/82" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen max-w-[1320px] flex-col justify-between gap-4 px-4 py-4 sm:px-6">
        {/* TOP PARCHMENT BAR (matching Lioden tiger customizer concept) */}
        <header className="parchment-panel flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#C8A447] bg-[#46632E] text-[#F7E5A2]">
              <Leaf className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-serif text-lg font-bold leading-none tracking-tight text-[#2F4821]">
                STRIPEBOUND
              </p>
              <p className="text-[11px] font-medium text-[#6B5731]">
                Live as a Sanctuary Guardian
              </p>
            </div>
          </div>

          {/* Center Nameplate */}
          <div className="flex flex-col items-center">
            {editingName ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  commitRename();
                }}
                className="flex items-center gap-1.5"
              >
                <input
                  type="text"
                  autoFocus
                  maxLength={24}
                  value={renameDraft}
                  onChange={(e) => setRenameDraft(e.target.value)}
                  className="min-h-[32px] w-44 rounded-full border border-[#B59444] bg-[#FFFDF7] px-3 text-center font-serif text-base font-bold text-[#3A2D18] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#4F6D34] text-white cursor-pointer"
                  title="Save name"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            ) : (
              <div className="flex items-center gap-2">
                <h2 className="font-serif text-2xl font-bold leading-none text-[#3A2B16]">
                  {tiger.name}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setRenameDraft(tiger.name);
                    setEditingName(true);
                  }}
                  aria-label="Rename tiger"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#6E5933] hover:bg-[#E7D8AF] cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
            <p className="mt-0.5 text-xs font-semibold text-[#64502E]">
              {tiger.age} {tiger.sex} · {tiger.genetics.baseCoat}
            </p>
          </div>

          {/* Right Currencies & Close */}
          <div className="flex items-center gap-3 text-xs font-semibold text-[#3A2D18]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CEB267] bg-[#FBF6E5] px-3 py-1.5 font-mono tabular-nums">
              <Coins className="h-3.5 w-3.5 text-[#BA8D26]" aria-hidden="true" />
              {gameState.inventory.money}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CEB267] bg-[#FBF6E5] px-3 py-1.5 font-mono tabular-nums">
              <Utensils className="h-3.5 w-3.5 text-[#4E7434]" aria-hidden="true" />
              {gameState.inventory.meat}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close studio"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C9AC58] bg-[#46632E] text-[#F8EFC8] hover:bg-[#57793B] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* CENTER 3-COLUMN STUDIO */}
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          {/* LEFT PARCHMENT BOX: APPAREL FROM CHESTS */}
          <aside className="parchment-panel p-4 lg:col-span-3">
            <div className="mb-3 flex items-center justify-between">
              <div className="parchment-ribbon px-4 py-1 text-sm">APPAREL</div>
              <span className="text-[11px] font-semibold text-[#6F5C38]">
                {Object.keys(tiger.apparel).length} worn
              </span>
            </div>

            {/* Category Icon Tabs */}
            <div className="grid grid-cols-4 gap-1.5 mb-3">
              {APPAREL_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = apparelTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setApparelTab(tab.id)}
                    className={`flex flex-col items-center gap-1 rounded-[10px] border px-1.5 py-2 text-[11px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#C29732] bg-[#F5DE93] text-[#3A280E]'
                        : 'border-[#D5BE7D] bg-[#FAF3DE] text-[#665331] hover:bg-[#F3E6C3]'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span className="truncate w-full text-center">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Accessory Grid */}
            <div className="grid grid-cols-3 gap-2 max-h-[300px] overflow-y-auto pr-0.5">
              {/* Empty clear slot button if wearing something in this category */}
              {equippedInTab.map((item) => (
                <button
                  key={`eq-${item.id}`}
                  type="button"
                  onClick={() => onUnequipSlot(tiger.id, item.slot)}
                  title={`${item.name} (Click to unequip)`}
                  className="relative flex flex-col items-center justify-center gap-1 rounded-[10px] border-2 border-[#B38728] bg-[#F7E8BA] p-2 text-center cursor-pointer"
                >
                  <span className="absolute right-1 top-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#4F6D34] text-white">
                    <Check className="h-2.5 w-2.5" aria-hidden="true" />
                  </span>
                  <ApparelIcon item={item} className="h-12 w-12" />
                  <span className="line-clamp-1 text-[10px] font-bold text-[#3A2B16]">
                    {item.name}
                  </span>
                </button>
              ))}

              {/* Unworn matching accessories from chests */}
              {bagInTab.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onEquipApparel(tiger.id, item)}
                  title={`${item.name} · ${item.rarity} — Click to equip`}
                  className="flex flex-col items-center justify-center gap-1 rounded-[10px] border border-[#D4BD7C] bg-[#FDF8EA] p-2 text-center transition-colors hover:border-[#A87D22] hover:bg-[#F7ECC8] cursor-pointer"
                >
                  <ApparelIcon item={item} className="h-12 w-12" />
                  <span className="line-clamp-1 text-[10px] font-semibold text-[#4A3A20]">
                    {item.name}
                  </span>
                </button>
              ))}

              {equippedInTab.length === 0 && bagInTab.length === 0 && (
                <div className="col-span-3 rounded-[10px] border border-dashed border-[#CDB472] bg-[#FAF4E1] p-4 text-center text-xs text-[#6B5835]">
                  <p className="font-semibold text-[#46361D]">No chest items here yet</p>
                  <p className="mt-1 text-[11px]">
                    Buy &amp; open Chests to collect collars, flowers, scarves, wraps, and coat applicators.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onGoShop();
                    }}
                    className="mt-2.5 rounded-full border border-[#C8A447] bg-[#4F6D34] px-3 py-1 text-[11px] font-semibold text-[#FFFDF5] cursor-pointer"
                  >
                    Visit Shop
                  </button>
                </div>
              )}
            </div>

            <div className="mt-3 flex justify-center border-t border-[#D8C38A] pt-3">
              <button
                type="button"
                disabled={Object.keys(tiger.apparel).length === 0}
                onClick={() => onUnequipAll(tiger.id)}
                className="parchment-btn inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                <Leaf className="h-3.5 w-3.5 text-[#4E6D33]" aria-hidden="true" />
                Remove All
              </button>
            </div>
          </aside>

          {/* CENTER TIGER SPOTLIGHT */}
          <div className="flex flex-col items-center gap-3 lg:col-span-5">
            <div className="w-full overflow-hidden rounded-[16px] border-2 border-[#D7BD6E] bg-[#1C2A17] shadow-2xl">
              <TigerPortrait tiger={tiger} className="aspect-[4/3] border-none rounded-none" />
            </div>

            <div className="parchment-panel flex w-full flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-3 font-mono font-semibold tabular-nums text-[#3E3019]">
                <span>HP {tiger.health}/100</span>
                <span>Happy {tiger.happiness}/100</span>
                <span>Hunger {tiger.hunger}/100</span>
                <span>Bond {tiger.bond}/100</span>
              </div>

              {tiger.age === 'Adult' && (
                <button
                  type="button"
                  onClick={() => onToggleCompanion(tiger.id)}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                    gameState.companionTigerId === tiger.id
                      ? 'bg-[#4D6A33] text-[#F9EBB7] border border-[#D8BC66]'
                      : 'border border-[#C9AC58] bg-[#FDF7E4] text-[#46361D]'
                  }`}
                >
                  <Shield className="h-3 w-3" aria-hidden="true" />
                  {gameState.companionTigerId === tiger.id ? 'Battle Ally' : 'Set Ally'}
                </button>
              )}
            </div>
          </div>

          {/* RIGHT PARCHMENT BOX: GENETICS & CHEST COAT APPLICATORS */}
          <aside className="parchment-panel p-4 lg:col-span-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="parchment-ribbon px-4 py-1 text-sm">GENETICS &amp; COAT</div>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setRightInfoMode('coats')}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                    rightInfoMode === 'coats'
                      ? 'bg-[#4E6D33] text-[#FFF8DB]'
                      : 'bg-[#E9DCBA] text-[#5B492A]'
                  }`}
                >
                  Coats
                </button>
                <button
                  type="button"
                  onClick={() => setRightInfoMode('breed')}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                    rightInfoMode === 'breed'
                      ? 'bg-[#4E6D33] text-[#FFF8DB]'
                      : 'bg-[#E9DCBA] text-[#5B492A]'
                  }`}
                >
                  Details
                </button>
              </div>
            </div>

            {/* BASE GENETICS SUMMARY */}
            <div className="parchment-card p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#7A6640]">
                    Base Genetics
                  </p>
                  <p className="font-serif text-base font-bold text-[#2F2411]">
                    {tiger.genetics.baseCoat}
                  </p>
                </div>
                <span className="rounded-full bg-[#4F6D34] px-2.5 py-0.5 text-[11px] font-semibold text-[#F8EFC8]">
                  {isUnnatural ? 'Unnatural' : 'Wildtype'}
                </span>
              </div>
              <p className="text-[11px] text-[#635132]">
                {describeGenetics(tiger.genetics)}
              </p>
              <p className="text-[11px] text-[#7D6943]">
                Birth Coat: <strong>{naturalCoat}</strong>
              </p>
            </div>

            {rightInfoMode === 'coats' ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#7A6640]">
                    Unnatural Coat Variety (Chest Applicators)
                  </p>
                  <span className="font-mono text-[10px] text-[#5B492A]">
                    {ownedApplicators.length} owned
                  </span>
                </div>

                <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                  {/* Birth coat card */}
                  <div
                    className={`flex items-center justify-between gap-2 rounded-[10px] border p-2 ${
                      !isUnnatural
                        ? 'border-[#B68928] bg-[#F7E8BA]'
                        : 'border-[#D5BE7D] bg-[#FAF3DE]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <MiniTigerCoatBadge
                        coatColor={naturalSwatch.body}
                        stripeColor={naturalSwatch.stripe}
                      />
                      <div className="min-w-0">
                        <p className="truncate font-serif text-xs font-bold text-[#3A2B16]">
                          {naturalCoat} (Natural)
                        </p>
                        <p className="text-[10px] text-[#6A5736]">Inherited birth coat</p>
                      </div>
                    </div>
                    {!isUnnatural && (
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#B38728] text-white shrink-0">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    )}
                  </div>

                  {/* Unnatural coats requiring Chest Applicators */}
                  {COAT_APPLICATOR_POOL.map((app) => {
                    const active = tiger.genetics.baseCoat === app.coat;
                    const ownedItem = findOwnedApplicator(app.coat);
                    const ownedCount = countOwnedApplicator(app.coat);

                    return (
                      <div
                        key={app.coat}
                        className={`flex items-center justify-between gap-2 rounded-[10px] border p-2 transition-colors ${
                          active
                            ? 'border-[#B68928] bg-[#F7E8BA]'
                            : ownedItem
                              ? 'border-[#6E934A] bg-[#F5F9EB]'
                              : 'border-[#D5BE7D] bg-[#FAF3DE] opacity-85'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <MiniTigerCoatBadge
                            coatColor={app.swatch}
                            stripeColor={app.stripeSwatch}
                          />
                          <div className="min-w-0">
                            <p className="truncate font-serif text-xs font-bold text-[#3A2B16]">
                              {app.coat}
                            </p>
                            <p className="text-[10px] text-[#6A5736]">{app.subtitle}</p>
                            <div className="mt-0.5 flex items-center gap-0.5">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-2.5 w-2.5 ${
                                    i < app.stars
                                      ? 'fill-[#D4A027] text-[#D4A027]'
                                      : 'text-[#CFC29D]'
                                  }`}
                                  aria-hidden="true"
                                />
                              ))}
                            </div>
                          </div>
                        </div>

                        {active ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#B38728] px-2.5 py-1 text-[10px] font-bold text-white shrink-0">
                            <Check className="h-3 w-3" aria-hidden="true" />
                            Active
                          </span>
                        ) : ownedItem ? (
                          <button
                            type="button"
                            onClick={() => onApplyCoatApplicator(tiger.id, ownedItem.id)}
                            className="rounded-full border border-[#4F6D34] bg-[#4F6D34] px-2.5 py-1 text-[10px] font-semibold text-[#FFFDF5] hover:bg-[#5E823E] shrink-0 cursor-pointer"
                          >
                            Apply ({ownedCount})
                          </button>
                        ) : (
                          <span
                            title="Open Chests to find this Coat Applicator"
                            className="inline-flex items-center gap-1 rounded-full border border-[#CDB575] bg-[#EFE3BF] px-2 py-1 text-[10px] font-semibold text-[#7A6640] shrink-0"
                          >
                            <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                            Chest Only
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="parchment-card p-3 space-y-2.5 text-xs text-[#544326]">
                <p>
                  <strong>Origin:</strong> {tiger.origin}
                </p>
                {tiger.parentsSummary && (
                  <p>
                    <strong>Parents:</strong> {tiger.parentsSummary}
                  </p>
                )}
                {gameState.inventory.mutagenCharms > 0 && !tiger.genetics.mutation && (
                  <button
                    type="button"
                    onClick={() => onUseMutagenCharm(tiger.id)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#B38728] bg-[#F7E8BA] px-3 py-1.5 text-xs font-semibold text-[#4D360E] cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Use Genetic Charm ({gameState.inventory.mutagenCharms})
                  </button>
                )}
                {tiger.sex === 'Female' &&
                  tiger.age === 'Adult' &&
                  !tiger.inHeat &&
                  !tiger.pregnant &&
                  gameState.inventory.heatCatalysts > 0 && (
                    <button
                      type="button"
                      onClick={() => onUseHeatCatalyst(tiger.id)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#B38728] bg-[#F7E8BA] px-3 py-1.5 text-xs font-semibold text-[#4D360E] cursor-pointer"
                    >
                      <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                      Use Heat Catalyst ({gameState.inventory.heatCatalysts})
                    </button>
                  )}

                <div className="pt-2 border-t border-[#D5BE7D]">
                  <button
                    type="button"
                    onClick={() => {
                      if (confirmRelease) {
                        onRelease(tiger.id);
                        onClose();
                      } else {
                        setConfirmRelease(true);
                      }
                    }}
                    className={`text-xs cursor-pointer ${
                      confirmRelease
                        ? 'font-bold text-[#B3392D]'
                        : 'text-[#7A6640] hover:text-[#B3392D]'
                    }`}
                  >
                    {confirmRelease ? 'Confirm Release to Wild' : 'Release back to wild'}
                  </button>
                </div>
              </div>
            )}

            <p className="pt-1 text-center font-serif text-xs italic text-[#635132]">
              “Strength is not just in stripes, but in spirit.”
            </p>
          </aside>
        </div>

        {/* BOTTOM PARCHMENT ACTION BAR (matching concept screenshot) */}
        <footer className="flex flex-wrap items-center justify-center gap-3">
          <div className="parchment-panel flex flex-wrap items-center justify-center gap-2.5 px-4 py-2.5">
            <button
              type="button"
              onClick={() => {
                setRenameDraft(tiger.name);
                setEditingName(true);
              }}
              className="parchment-btn flex items-center gap-2.5 px-4 py-2 text-left cursor-pointer"
            >
              <Pencil className="h-4 w-4 text-[#7D6128]" aria-hidden="true" />
              <div>
                <p className="font-serif text-xs font-bold leading-none text-[#3A2B16]">Rename</p>
                <p className="text-[10px] text-[#6E5B39]">Change tiger’s name</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setApparelTab('neck')}
              className="parchment-btn flex items-center gap-2.5 px-4 py-2 text-left cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-[#B58624]" aria-hidden="true" />
              <div>
                <p className="font-serif text-xs font-bold leading-none text-[#3A2B16]">Dress Up</p>
                <p className="text-[10px] text-[#6E5B39]">Customize apparel</p>
              </div>
            </button>

            <button
              type="button"
              disabled={gameState.inventory.meat <= 0}
              onClick={() => onFeed(tiger.id)}
              className="parchment-btn flex items-center gap-2.5 px-4 py-2 text-left disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              <Utensils className="h-4 w-4 text-[#4F7434]" aria-hidden="true" />
              <div>
                <p className="font-serif text-xs font-bold leading-none text-[#3A2B16]">Feed</p>
                <p className="text-[10px] text-[#6E5B39]">Spend 1 Meat</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setRightInfoMode(rightInfoMode === 'coats' ? 'breed' : 'coats')}
              className="parchment-btn flex items-center gap-2.5 px-4 py-2 text-left cursor-pointer"
            >
              <Heart className="h-4 w-4 text-[#A94438]" aria-hidden="true" />
              <div>
                <p className="font-serif text-xs font-bold leading-none text-[#3A2B16]">
                  {rightInfoMode === 'coats' ? 'Details' : 'Coats'}
                </p>
                <p className="text-[10px] text-[#6E5B39]">
                  {tiger.inHeat ? 'Ready to breed' : 'Genetics & traits'}
                </p>
              </div>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 border-[#E2C368] bg-gradient-to-b from-[#557439] to-[#364E23] text-[#FBF4D8] shadow-xl hover:brightness-110 cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            <span className="font-serif text-xs font-semibold">Back</span>
          </button>
        </footer>
      </div>
    </div>
  );
}
