import { useEffect, useState } from 'react';
import { Lock, Moon, PawPrint, RotateCcw, X } from 'lucide-react';
import { ArtworkImage } from './components/ArtworkImage';
import { BattlePanel } from './components/BattlePanel';
import { CharacterCreator } from './components/CharacterCreator';
import { CharacterPortrait } from './components/CharacterPortrait';
import { DenPanel } from './components/DenPanel';
import { InventoryPanel } from './components/InventoryPanel';
import { ShopPanel } from './components/ShopPanel';
import { TamingPanel } from './components/TamingPanel';
import { TigerPortrait } from './components/TigerPortrait';
import {
  resolveEnemyBattleTurn,
  resolvePlayerBattleMove,
  switchBattleFighter,
  type BattleMoveId,
} from './game/battle';
import {
  ARCHETYPE_STATS,
  BLAZE_PORTRAIT,
  EXPLORE_AREAS,
  EXPLORE_ORDER,
  INITIAL_LIODEN_STATE,
  ONYXFANG_BASE_APPEARANCE,
  ONYXFANG_PLAYER,
  ONYXFANG_PORTRAIT,
  OPENING_TEXT,
  PORTRAIT_MOOD_FILTERS,
  TITLE_KEY_ART,
  vitalityToMaxHealth,
} from './game/content';
import { resolveStoryChoice, restForNewDay, runExplore } from './game/explore';
import { rollChestLoot } from './game/genetics';
import { applyTamingAction, type TamingActionId } from './game/taming';
import type {
  ActiveFighterMode,
  ActiveTab,
  ApparelItem,
  ApparelSlot,
  ExploreAreaId,
  LiodenGameState,
  PlayerCharacter,
  ShopItem,
  Tiger,
} from './types/lioden';

const SAVE_KEY = 'stripebound-save-v1';

function loadSaved(): LiodenGameState | null {
  try {
    const raw =
      localStorage.getItem(SAVE_KEY) ??
      localStorage.getItem('tigers-blade-forest-save-v1');
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LiodenGameState;
    if (!parsed || !parsed.stats || !parsed.inventory || !Array.isArray(parsed.den)) {
      return null;
    }
    return {
      ...parsed,
      player: parsed.player ?? ONYXFANG_PLAYER,
      inventory: {
        ...parsed.inventory,
        coatApplicators: parsed.inventory.coatApplicators ?? [],
      },
      activeBattle: parsed.activeBattle
        ? {
            ...parsed.activeBattle,
            phase: parsed.activeBattle.phase ?? 'player',
            activeFighter: parsed.activeBattle.activeFighter ?? 'guardian',
          }
        : null,
    };
  } catch {
    return null;
  }
}

function SidebarBar({
  label,
  value,
  max,
  color,
}: {
  label: string;
  value: number;
  max: number;
  color: string;
}) {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[11px]">
        <span className="font-semibold text-[#D6E3B8]">{label}</span>
        <span className="font-mono tabular-nums text-[#F5F2E4]">
          {value}/{max}
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full border border-[#566E41] bg-[#162013]">
        <div
          className="h-full rounded-full transition-all duration-200"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

function GoldFlourish({ width = 'w-56' }: { width?: string }) {
  return (
    <div className={`mx-auto flex items-center justify-center gap-2 ${width}`} aria-hidden="true">
      <div className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent via-[#D8BC66] to-[#F4DF8F]" />
      <span className="h-2 w-2 rotate-45 border border-[#F4DF8F] bg-[#5C793D]" />
      <div className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent via-[#D8BC66] to-[#F4DF8F]" />
    </div>
  );
}

export default function App() {
  const [savedSnapshot, setSavedSnapshot] = useState<LiodenGameState | null>(loadSaved);
  const [gameState, setGameState] = useState<LiodenGameState>(INITIAL_LIODEN_STATE);
  const [showCreator, setShowCreator] = useState(false);
  const [editingTab, setEditingTab] = useState<null | 'customize' | 'equip'>(null);
  const [menuModal, setMenuModal] = useState<'lore' | 'credits' | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('explore');
  const [rescueNameInput, setRescueNameInput] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!gameState.started) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(gameState));
      setSavedSnapshot(gameState);
    } catch {
      // Ignore storage errors
    }
  }, [gameState]);

  useEffect(() => {
    if (gameState.activeEncounter?.type === 'tiger_rescue' && gameState.activeEncounter.tiger) {
      setRescueNameInput(gameState.activeEncounter.tiger.name);
    }
  }, [gameState.activeEncounter?.id]);

  // Execute the poachers' turn visibly after the player/tiger strike animation
  useEffect(() => {
    if (
      gameState.activeBattle?.outcome === 'ongoing' &&
      gameState.activeBattle.phase === 'enemy_pending'
    ) {
      const timer = window.setTimeout(() => {
        setGameState((prev) => resolveEnemyBattleTurn(prev));
      }, 720);
      return () => window.clearTimeout(timer);
    }
  }, [gameState.activeBattle?.phase, gameState.activeBattle?.outcome, gameState.activeBattle?.turn]);

  const handleStartAsOnyxfang = (initialTab: ActiveTab = 'explore') => {
    setGameState({ ...INITIAL_LIODEN_STATE, player: ONYXFANG_PLAYER, started: true });
    setShowCreator(false);
    setMenuModal(null);
    setActiveTab(initialTab);
    setConfirmReset(false);
  };

  const handleStartAsCustom = (character: PlayerCharacter) => {
    const arch = ARCHETYPE_STATS[character.archetype];
    const alloc = character.allocatedStats;
    const maxHealth = alloc ? vitalityToMaxHealth(alloc.vitality) : arch.maxHealth;
    setGameState({
      ...INITIAL_LIODEN_STATE,
      player: character,
      started: true,
      stats: {
        ...INITIAL_LIODEN_STATE.stats,
        strength: alloc?.strength ?? arch.strength,
        speed: alloc?.speed ?? arch.speed,
        agility: alloc?.agility ?? arch.agility,
        endurance: alloc?.endurance ?? arch.endurance,
        health: maxHealth,
        maxHealth,
      },
    });
    setShowCreator(false);
    setMenuModal(null);
    setActiveTab('explore');
    setConfirmReset(false);
  };

  const handleContinue = (tab?: ActiveTab) => {
    if (savedSnapshot) {
      setGameState({ ...savedSnapshot, started: true });
      setShowCreator(false);
      setMenuModal(null);
      setActiveTab(tab ?? 'den');
    }
  };

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      window.setTimeout(() => setConfirmReset(false), 3500);
      return;
    }
    setGameState({ ...INITIAL_LIODEN_STATE, started: false });
    setConfirmReset(false);
  };

  const handleExplore = (areaId: ExploreAreaId) => {
    setGameState((prev) => runExplore(prev, areaId));
    setActiveTab('explore');
  };

  const handleBattleMove = (moveId: BattleMoveId, targetEnemyId: string) => {
    setGameState((prev) => resolvePlayerBattleMove(prev, moveId, targetEnemyId));
  };

  const handleSwitchFighter = (mode: ActiveFighterMode) => {
    setGameState((prev) => switchBattleFighter(prev, mode));
  };

  const handleTamingAction = (action: TamingActionId) => {
    setGameState((prev) => applyTamingAction(prev, action));
  };

  const handleStoryChoice = (effect: string) => {
    setGameState((prev) => resolveStoryChoice(prev, effect));
  };

  const handleClaimVictory = (renamedTiger?: { tiger: Tiger; name: string }) => {
    setGameState((prev) => {
      if (!renamedTiger) return { ...prev, activeBattle: null };
      const saved: Tiger = { ...renamedTiger.tiger, name: renamedTiger.name };
      const unlocked = [...prev.unlockedAreas];
      const nextCount = prev.tigersRescuedTotal + 1;
      if (nextCount >= 2 && !unlocked.includes('circus_grounds')) {
        unlocked.push('circus_grounds');
      }
      return {
        ...prev,
        activeBattle: null,
        den: [...prev.den, saved],
        tigersRescuedTotal: nextCount,
        unlockedAreas: unlocked,
        statusMessage: `${saved.name} is now safe in your Den.`,
      };
    });
  };

  const handleSaveEncounterTiger = () => {
    setGameState((prev) => {
      const tiger = prev.activeEncounter?.tiger;
      if (!tiger) return prev;
      const finalName = rescueNameInput.trim() || tiger.name;
      const saved: Tiger = { ...tiger, name: finalName };
      const unlocked = [...prev.unlockedAreas];
      const nextCount = prev.tigersRescuedTotal + 1;
      if (nextCount >= 2 && !unlocked.includes('circus_grounds')) {
        unlocked.push('circus_grounds');
      }
      return {
        ...prev,
        den: [...prev.den, saved],
        tigersRescuedTotal: nextCount,
        unlockedAreas: unlocked,
        activeEncounter: null,
        statusMessage: `${saved.name} was brought back to your Den.`,
      };
    });
  };

  const handleBuy = (item: ShopItem) => {
    setGameState((prev) => {
      if (prev.inventory.money < item.price) return prev;
      const inv = { ...prev.inventory, money: prev.inventory.money - item.price };
      if (item.id === 'basic_chest') inv.basicChests += 1;
      if (item.id === 'fine_chest') inv.fineChests += 1;
      if (item.id === 'rare_chest') inv.rareChests += 1;
      if (item.id === 'fresh_meat') inv.meat += 1;
      if (item.id === 'meat_bundle') inv.meat += 5;
      if (item.id === 'medical_supplies') inv.bandages += 3;
      if (item.id === 'pistol_ammo') inv.ammo += 6;
      return { ...prev, inventory: inv, statusMessage: `Purchased ${item.name}.` };
    });
  };

  const handleOpenChest = (tier: 'basic' | 'fine' | 'rare') => {
    setGameState((prev) => {
      const inv = { ...prev.inventory };
      if (tier === 'basic') {
        if (inv.basicChests <= 0) return prev;
        inv.basicChests -= 1;
      } else if (tier === 'fine') {
        if (inv.fineChests <= 0) return prev;
        inv.fineChests -= 1;
      } else {
        if (inv.rareChests <= 0) return prev;
        inv.rareChests -= 1;
      }
      const loot = rollChestLoot(tier);
      inv.apparelItems = [...loot.apparel, ...inv.apparelItems];
      if (loot.coatApplicators && loot.coatApplicators.length > 0) {
        inv.coatApplicators = [...loot.coatApplicators, ...(inv.coatApplicators ?? [])];
      }
      if (loot.bonusItem === 'heat_catalyst') inv.heatCatalysts += 1;
      if (loot.bonusItem === 'mutagen_charm') inv.mutagenCharms += 1;
      const appMsg =
        loot.coatApplicators && loot.coatApplicators.length > 0
          ? ` Unlocked Coat Applicator: ${loot.coatApplicators.map((a) => a.name).join(', ')}!`
          : '';
      return {
        ...prev,
        inventory: inv,
        lastChestResult: loot,
        statusMessage: `Opened a ${tier} chest!${appMsg}`,
      };
    });
  };

  const handleRenameTiger = (tigerId: string, newName: string) => {
    setGameState((prev) => ({
      ...prev,
      den: prev.den.map((t) => (t.id === tigerId ? { ...t, name: newName } : t)),
      statusMessage: `Renamed tiger to ${newName}.`,
    }));
  };

  const handleFeedTiger = (tigerId: string) => {
    setGameState((prev) => {
      if (prev.inventory.meat <= 0) return prev;
      return {
        ...prev,
        inventory: { ...prev.inventory, meat: prev.inventory.meat - 1 },
        den: prev.den.map((t) =>
          t.id === tigerId
            ? {
                ...t,
                hunger: Math.max(0, t.hunger - 40),
                happiness: Math.min(100, t.happiness + 18),
                health: Math.min(100, t.health + 15),
                bond: Math.min(100, t.bond + 8),
              }
            : t
        ),
        statusMessage: 'Fed tiger (+Health, +Happiness, +Bond).',
      };
    });
  };

  const handleEquipApparel = (tigerId: string, item: ApparelItem) => {
    setGameState((prev) => {
      const tiger = prev.den.find((t) => t.id === tigerId);
      if (!tiger) return prev;
      const existing = tiger.apparel[item.slot];
      const nextBag = prev.inventory.apparelItems.filter((i) => i.id !== item.id);
      if (existing) nextBag.push(existing);
      return {
        ...prev,
        inventory: { ...prev.inventory, apparelItems: nextBag },
        den: prev.den.map((t) =>
          t.id === tigerId ? { ...t, apparel: { ...t.apparel, [item.slot]: item } } : t
        ),
        statusMessage: `Equipped ${item.name} on ${tiger.name}.`,
      };
    });
  };

  const handleUnequipSlot = (tigerId: string, slot: ApparelSlot) => {
    setGameState((prev) => {
      const tiger = prev.den.find((t) => t.id === tigerId);
      if (!tiger) return prev;
      const removed = tiger.apparel[slot];
      if (!removed) return prev;
      const nextApparel = { ...tiger.apparel };
      delete nextApparel[slot];
      return {
        ...prev,
        inventory: { ...prev.inventory, apparelItems: [removed, ...prev.inventory.apparelItems] },
        den: prev.den.map((t) => (t.id === tigerId ? { ...t, apparel: nextApparel } : t)),
      };
    });
  };

  const handleUnequipAll = (tigerId: string) => {
    setGameState((prev) => {
      const tiger = prev.den.find((t) => t.id === tigerId);
      if (!tiger) return prev;
      const removedItems = Object.values(tiger.apparel).filter(
        (x): x is ApparelItem => Boolean(x)
      );
      if (removedItems.length === 0) return prev;
      return {
        ...prev,
        inventory: {
          ...prev.inventory,
          apparelItems: [...removedItems, ...prev.inventory.apparelItems],
        },
        den: prev.den.map((t) => (t.id === tigerId ? { ...t, apparel: {} } : t)),
        statusMessage: `Removed all apparel from ${tiger.name}.`,
      };
    });
  };

  const handleApplyCoatApplicator = (tigerId: string, applicatorId: string) => {
    setGameState((prev) => {
      const tiger = prev.den.find((t) => t.id === tigerId);
      const applicator = (prev.inventory.coatApplicators ?? []).find(
        (a) => a.id === applicatorId
      );
      if (!tiger || !applicator) return prev;
      const remainingApps = (prev.inventory.coatApplicators ?? []).filter(
        (a) => a.id !== applicatorId
      );
      return {
        ...prev,
        inventory: { ...prev.inventory, coatApplicators: remainingApps },
        den: prev.den.map((t) =>
          t.id === tigerId
            ? {
                ...t,
                genetics: {
                  ...t.genetics,
                  naturalCoat:
                    t.genetics.naturalCoat ??
                    (t.genetics.baseCoat as import('./types/lioden').NaturalBaseCoat),
                  baseCoat: applicator.coat,
                },
              }
            : t
        ),
        statusMessage: `Applied ${applicator.name} to ${tiger.name}!`,
      };
    });
  };

  const handleToggleCompanion = (tigerId: string) => {
    setGameState((prev) => ({
      ...prev,
      companionTigerId: prev.companionTigerId === tigerId ? null : tigerId,
    }));
  };

  const handleBreedPair = (motherId: string, fatherId: string) => {
    setGameState((prev) => {
      const father = prev.den.find((t) => t.id === fatherId);
      if (!father) return prev;
      const gestation = 2 + Math.floor(Math.random() * 2);
      return {
        ...prev,
        den: prev.den.map((t) =>
          t.id === motherId
            ? {
                ...t,
                inHeat: false,
                pregnant: true,
                gestationDaysLeft: gestation,
                mateId: father.id,
                mateGenetics: father.genetics,
              }
            : t
        ),
        statusMessage: `Pairing confirmed! Cubs will arrive in ${gestation} days.`,
      };
    });
  };

  const handleUseHeatCatalyst = (tigerId: string) => {
    setGameState((prev) => {
      if (prev.inventory.heatCatalysts <= 0) return prev;
      return {
        ...prev,
        inventory: { ...prev.inventory, heatCatalysts: prev.inventory.heatCatalysts - 1 },
        den: prev.den.map((t) =>
          t.id === tigerId ? { ...t, inHeat: true, heatDaysLeft: 3, heatCooldown: 0 } : t
        ),
        statusMessage: 'Heat Catalyst used—she is now In Heat!',
      };
    });
  };

  const handleUseMutagenCharm = (tigerId: string) => {
    const mutations = ['Embermane', 'Spirit Streak', 'Starlight Freckles', 'Silver Fang Mark'];
    const picked = mutations[Math.floor(Math.random() * mutations.length)];
    setGameState((prev) => {
      if (prev.inventory.mutagenCharms <= 0) return prev;
      return {
        ...prev,
        inventory: { ...prev.inventory, mutagenCharms: prev.inventory.mutagenCharms - 1 },
        den: prev.den.map((t) =>
          t.id === tigerId ? { ...t, genetics: { ...t.genetics, mutation: picked } } : t
        ),
        statusMessage: `Rare Mutation awakened: ${picked}!`,
      };
    });
  };

  const handleReleaseFromDen = (tigerId: string) => {
    setGameState((prev) => ({
      ...prev,
      den: prev.den.filter((t) => t.id !== tigerId),
      companionTigerId: prev.companionTigerId === tigerId ? null : prev.companionTigerId,
      statusMessage: 'Released back into the sunlit canopy.',
    }));
  };

  const handleRest = () => {
    setGameState((prev) => restForNewDay(prev));
    setActiveTab('explore');
  };

  // Character Creator Screen (or Live Mid-Game Re-Customizer)
  if (!gameState.started && showCreator) {
    return (
      <CharacterCreator
        onBack={() => setShowCreator(false)}
        onCreate={handleStartAsCustom}
      />
    );
  }

  if (gameState.started && editingTab) {
    const seededPlayer: PlayerCharacter =
      gameState.player.mode === 'onyxfang' && !gameState.player.appearance
        ? {
            ...gameState.player,
            appearance: ONYXFANG_BASE_APPEARANCE,
          }
        : gameState.player;
    return (
      <CharacterCreator
        initialCharacter={seededPlayer}
        initialTab={editingTab}
        isEditingExisting
        onBack={() => setEditingTab(null)}
        onCreate={(updated) => {
          setGameState((prev) => ({
            ...prev,
            player: updated,
            statusMessage: `Updated ${updated.name}’s clothes and anime portrait!`,
          }));
          setEditingTab(null);
        }}
      />
    );
  }

  // Sunlit Light-Green & Forest Tiger Title Menu (inspired directly by the concept image)
  if (!gameState.started) {
    return (
      <div className="relative min-h-screen w-full overflow-hidden bg-[#23331C] text-[#FBF7E8]">
        {/* Full-Bleed Sunlit Forest Glade Artwork */}
        <div className="fixed inset-0">
          <ArtworkImage
            src={TITLE_KEY_ART}
            alt="A regal orange tigress and two cubs in a sunlit light-green forest glade beside Onyxfang."
            objectPosition="center 40%"
          />
          {/* Gentle soft-green readability scrims (keeps scene bright & airy!) */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#1D2D17]/65 via-transparent to-[#162311]/72" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1A2914]/60 via-transparent to-transparent" />
        </div>

        {/* Overlay Layout */}
        <div className="relative z-10 flex min-h-screen flex-col justify-between px-6 py-7 sm:px-10 lg:px-14">
          {/* Top Centered Ornate Gold Title */}
          <header className="mx-auto text-center pt-1 sm:pt-3">
            <h1 className="forest-title-gold font-serif text-[clamp(2.9rem,7.2vw,5.6rem)] font-bold leading-[0.98] tracking-tight">
              Stripebound
            </h1>
            <div className="mt-2">
              <GoldFlourish width="w-64 sm:w-80" />
            </div>
            <p
              className="mt-2 font-serif text-lg sm:text-2xl font-medium tracking-[0.06em] text-[#FFF7DA]"
              style={{ textShadow: '0 2px 10px rgba(16, 26, 12, 0.92)' }}
            >
              ✦ Onyxfang’s Fury ✦
            </p>
          </header>

          {/* Left-Side Vertical Ornate Moss-Green & Gold Pill Menu */}
          <div className="my-auto flex w-full max-w-[1260px] mx-auto items-center py-6">
            <nav
              aria-label="Title menu"
              className="flex w-full max-w-[260px] flex-col gap-3"
            >
              {savedSnapshot && (
                <button
                  type="button"
                  onClick={() => handleContinue()}
                  className="forest-menu-btn forest-menu-btn-primary inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 px-6 font-serif text-lg font-semibold cursor-pointer"
                >
                  <PawPrint className="h-4.5 w-4.5 text-[#F6E299]" aria-hidden="true" />
                  <span>Continue</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowCreator(true)}
                className={`forest-menu-btn ${
                  !savedSnapshot ? 'forest-menu-btn-primary' : ''
                } inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 px-6 font-serif text-lg font-semibold cursor-pointer`}
              >
                {!savedSnapshot && (
                  <PawPrint className="h-4.5 w-4.5 text-[#F6E299]" aria-hidden="true" />
                )}
                <span>Create Character</span>
              </button>

              <button
                type="button"
                onClick={() => handleStartAsOnyxfang('explore')}
                className="forest-menu-btn inline-flex min-h-[48px] w-full items-center justify-center px-6 font-serif text-lg font-semibold cursor-pointer"
              >
                Play as Onyxfang
              </button>

              <button
                type="button"
                onClick={() => setMenuModal('lore')}
                className="forest-menu-btn inline-flex min-h-[44px] w-full items-center justify-center px-6 font-serif text-base font-semibold cursor-pointer"
              >
                Lore
              </button>

              <button
                type="button"
                onClick={() => setMenuModal('credits')}
                className="forest-menu-btn inline-flex min-h-[44px] w-full items-center justify-center px-6 font-serif text-base font-semibold cursor-pointer"
              >
                Sanctuary Guide
              </button>
            </nav>
          </div>

          {/* Bottom Ornate Moss & Gold Bar */}
          <footer className="mx-auto w-full max-w-xl">
            <div className="flex items-center justify-center gap-4 rounded-full border border-[#D9BF6B]/85 bg-[#23321D]/82 px-6 py-2.5 text-sm font-serif text-[#F5ECD1] shadow-lg backdrop-blur-xs sm:gap-7">
              <PawPrint className="h-4 w-4 shrink-0 text-[#F2D985]" aria-hidden="true" />
              <button
                type="button"
                onClick={() =>
                  savedSnapshot ? handleContinue('explore') : handleStartAsOnyxfang('explore')
                }
                className="hover:text-[#FFF3B8] cursor-pointer"
              >
                Explore
              </button>
              <span className="text-[#8DA667]">|</span>
              <button
                type="button"
                onClick={() =>
                  savedSnapshot ? handleContinue('den') : handleStartAsOnyxfang('den')
                }
                className="hover:text-[#FFF3B8] cursor-pointer"
              >
                Den
              </button>
              <span className="text-[#8DA667]">|</span>
              <button
                type="button"
                onClick={() =>
                  savedSnapshot ? handleContinue('shop') : handleStartAsOnyxfang('shop')
                }
                className="hover:text-[#FFF3B8] cursor-pointer"
              >
                Shop
              </button>
            </div>
          </footer>
        </div>

        {/* Lore / Sanctuary Guide Modal */}
        {menuModal && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#121C10]/78 p-4 backdrop-blur-sm"
            onClick={() => setMenuModal(null)}
          >
            <div
              className="lioden-panel w-full max-w-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="lioden-panel-header flex items-center justify-between px-5 py-3 text-lg">
                <span>
                  {menuModal === 'lore' ? 'Sanctuary Lore' : 'Sanctuary Guide'}
                </span>
                <button
                  type="button"
                  onClick={() => setMenuModal(null)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#F2E9C9] hover:bg-[#496336] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="space-y-3 p-6 text-sm leading-relaxed text-[#E3EAD3]">
                {menuModal === 'lore' ? (
                  <>
                    <p>
                      Hidden beneath sunlit green canopy lies a quiet sanctuary where tigers still
                      walk free. Poachers creep closer from the outer trails, setting traps and
                      cages for the black market.
                    </p>
                    <p>
                      <strong className="text-[#F4DF8F]">Onyxfang</strong> guards these pines with a
                      quiet heart for the pride and fierce steel for anyone who harms them. Create
                      your own guardian to walk beside her as an NPC ally, or step directly into
                      Onyxfang’s boots.
                    </p>
                    <p>
                      Rescue wounded tigers, raise and breed rare coats and markings, and unlock
                      deeper territory from the Circus Grounds to the Black Market Compound.
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      <strong className="text-[#F4DF8F]">Explore:</strong> Patrol 6 forest areas
                      using daily Energy to find rescues, chests, Blaze, Onyxfang (as NPC), or
                      poachers.
                    </p>
                    <p>
                      <strong className="text-[#F4DF8F]">Battle:</strong> Use 12 Dagger, Pistol,
                      Fury, and Utility moves in turn-based combat to win bounty Money and XP.
                    </p>
                    <p>
                      <strong className="text-[#F4DF8F]">Den &amp; Shop:</strong> Feed tigers Meat,
                      dress them with apparel from chests, and breed adult pairs to inherit rare
                      coats, markings, eye colors, and mutations.
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const player = gameState.player ?? ONYXFANG_PLAYER;
  const currentArea = EXPLORE_AREAS[gameState.location];
  const unopenedCount =
    gameState.inventory.basicChests +
    gameState.inventory.fineChests +
    gameState.inventory.rareChests;
  const companionTiger = gameState.companionTigerId
    ? gameState.den.find((t) => t.id === gameState.companionTigerId)
    : null;
  const activeNpcEncounter =
    gameState.activeEncounter?.type === 'blaze'
      ? 'blaze'
      : gameState.activeEncounter?.type === 'onyxfang_npc'
        ? 'onyxfang'
        : null;
  const sidebarName =
    activeNpcEncounter === 'blaze'
      ? 'Blaze (NPC)'
      : activeNpcEncounter === 'onyxfang'
        ? 'Onyxfang (NPC)'
        : player.name;

  const navTabs: { id: ActiveTab; label: string }[] = [
    { id: 'den', label: `Den (${gameState.den.length})` },
    { id: 'explore', label: 'Explore' },
    { id: 'shop', label: 'Shop' },
    { id: 'inventory', label: unopenedCount > 0 ? `Hoard (${unopenedCount})` : 'Hoard' },
  ];

  return (
    <div className="min-h-screen bg-[#1F2B1C] text-[#F5F2E4]">
      {/* Sunlit Forest Top Masthead Banner */}
      <div className="mx-auto max-w-[1260px] px-0 sm:px-4 sm:pt-3">
        <div className="overflow-hidden border-b border-[#6E8554] sm:rounded-t-[10px] sm:border sm:border-b-0">
          <div className="relative h-28 w-full overflow-hidden bg-[#2A3C23] sm:h-36">
            <ArtworkImage
              src={TITLE_KEY_ART}
              alt="Stripebound sunlit forest sanctuary"
              objectPosition="center 36%"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#1A2914]/88 via-[#1E2E18]/45 to-[#1A2914]/45" />
            <div className="absolute inset-0 flex items-center justify-between px-5 sm:px-7">
              <button
                type="button"
                onClick={() => setGameState((p) => ({ ...p, started: false }))}
                className="text-left cursor-pointer"
              >
                <p className="forest-title-gold font-serif text-2xl font-bold tracking-tight sm:text-4xl">
                  Stripebound
                </p>
                <p className="text-xs font-medium tracking-wide text-[#F5ECD1] drop-shadow">
                  Onyxfang’s Fury · {player.mode === 'onyxfang' ? 'Onyxfang’s Den' : `${player.name}’s Den`}
                </p>
              </button>

              <div className="hidden text-right sm:block">
                <p className="font-serif text-sm font-semibold text-[#FFF7DA] drop-shadow">
                  Day <span className="tabular-nums">{gameState.day}</span> · Morning
                </p>
                <p className="mt-0.5 text-xs text-[#E2EBD0]">{currentArea.name}</p>
                <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#F4DF8F]">
                  Money: {gameState.inventory.money} · Meat: {gameState.inventory.meat}
                </p>
              </div>
            </div>
          </div>

          {/* Horizontal Light-Green Moss & Gold Nav Bar */}
          <nav
            aria-label="Primary game menu"
            className="lioden-nav flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 sm:px-5"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              {navTabs.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[34px] rounded-full px-4 text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'border border-[#F0D67C] bg-[#21301B] text-[#F9E7A2]'
                        : 'text-[#EDF2DF] hover:bg-[#5B7A43] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={Boolean(gameState.activeBattle)}
                onClick={handleRest}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#F5E096] bg-[#C8A447] px-3.5 text-xs font-semibold text-[#182413] transition-colors hover:bg-[#DFBE61] disabled:opacity-45 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                Rollover Day
              </button>
              <button
                type="button"
                onClick={handleReset}
                className={`inline-flex min-h-[34px] items-center gap-1 rounded-full px-3 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  confirmReset
                    ? 'bg-[#B24739] text-white'
                    : 'border border-[#92AD6B] text-[#EEF3E1] hover:bg-[#5B7A43]'
                }`}
                title="Main menu"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{confirmReset ? 'Confirm?' : 'Menu'}</span>
              </button>
            </div>
          </nav>
        </div>
      </div>

      {/* Classic Lioden Two-Column Portal Body in Forest Green */}
      <main className="mx-auto grid max-w-[1260px] grid-cols-1 gap-5 px-4 py-5 lg:grid-cols-12">
        {/* LEFT SIDEBAR */}
        <aside className="space-y-4 lg:col-span-3">
          <div className="lioden-panel">
            <div className="lioden-panel-header flex items-center justify-between px-3.5 py-2 text-sm">
              <span className="truncate pr-2">{sidebarName}</span>
              <span className="font-mono text-[11px] font-normal text-[#E2EBD0] shrink-0">
                Lvl {gameState.stats.level}
              </span>
            </div>
            <div className="space-y-3 p-3.5">
              {activeNpcEncounter === 'blaze' ? (
                <div className="aspect-square w-full overflow-hidden rounded-[8px] border-2 border-[#8EA862] bg-[#1A2516]">
                  <ArtworkImage src={BLAZE_PORTRAIT} alt="Blaze" objectPosition="center 15%" />
                </div>
              ) : activeNpcEncounter === 'onyxfang' ||
                (player.mode === 'onyxfang' && !player.portraitSrc) ? (
                <div className="aspect-square w-full overflow-hidden rounded-[8px] border-2 border-[#8EA862] bg-[#1A2516]">
                  <ArtworkImage src={ONYXFANG_PORTRAIT} alt="Onyxfang" objectPosition="center 15%" />
                </div>
              ) : player.portraitSrc ? (
                <div className="aspect-square w-full overflow-hidden rounded-[8px] border-2 border-[#8EA862] bg-[#1A2516]">
                  <div
                    className="h-full w-full"
                    style={{
                      filter:
                        PORTRAIT_MOOD_FILTERS[player.portraitMood ?? 'clear']?.filter ?? 'none',
                    }}
                  >
                    <ArtworkImage
                      src={player.portraitSrc}
                      alt={player.name}
                      objectPosition="center 15%"
                    />
                  </div>
                </div>
              ) : player.appearance ? (
                <CharacterPortrait
                  appearance={player.appearance}
                  alt={player.name}
                  className="aspect-square w-full border-2 border-[#8EA862]"
                />
              ) : (
                <div className="aspect-square w-full overflow-hidden rounded-[8px] border-2 border-[#8EA862] bg-[#1A2516]">
                  <ArtworkImage src={ONYXFANG_PORTRAIT} alt={player.name} objectPosition="center 15%" />
                </div>
              )}

              {!activeNpcEncounter && (
                <div className="text-center space-y-2">
                  <p className="text-[11px] font-semibold text-[#F2D985]">
                    {player.title} · {player.pronouns}
                  </p>
                  {player.mode === 'custom' && (
                    <p className="text-[10px] text-[#B8CAA0]">Onyxfang roams as NPC ally</p>
                  )}
                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditingTab('equip')}
                      className="rounded-full border border-[#D4B96A]/85 bg-[#3A532C] px-3 py-1 text-[10px] font-semibold text-[#FFF7DA] hover:border-[#F2D985] cursor-pointer"
                    >
                      Change Clothes
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingTab('customize')}
                      className="rounded-full border border-[#8EA862] bg-[#2D4224] px-3 py-1 text-[10px] font-semibold text-[#F5ECD1] hover:border-[#F2D985] cursor-pointer"
                    >
                      Customize Look
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-2.5 pt-1">
                <SidebarBar label="Health" value={gameState.stats.health} max={gameState.stats.maxHealth} color="#CF5645" />
                <SidebarBar label="Energy" value={gameState.stats.energy} max={gameState.stats.maxEnergy} color="#E6C25A" />
                <SidebarBar label="Fury" value={gameState.stats.fury} max={100} color="#E38A3E" />
                <SidebarBar label="XP" value={gameState.stats.xp} max={gameState.stats.level * 100} color="#82BA66" />
              </div>
            </div>
          </div>

          <div className="lioden-panel">
            <div className="lioden-panel-header px-3.5 py-2 text-sm">Account &amp; Stats</div>
            <div className="divide-y divide-[#33462B] px-3.5 py-1 text-xs">
              <div className="flex justify-between py-2">
                <span className="text-[#BED0A7]">Money</span>
                <span className="font-mono font-semibold tabular-nums text-[#F4DF8F]">
                  {gameState.inventory.money}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-[#BED0A7]">Meat</span>
                <span className="font-mono tabular-nums text-[#F5F2E4]">{gameState.inventory.meat}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-[#BED0A7]">Pistol Ammo</span>
                <span className="font-mono tabular-nums text-[#F5F2E4]">{gameState.inventory.ammo}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-[#BED0A7]">Bandages</span>
                <span className="font-mono tabular-nums text-[#F5F2E4]">{gameState.inventory.bandages}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-[#BED0A7]">Strength / Speed</span>
                <span className="font-mono tabular-nums text-[#F5F2E4]">
                  {gameState.stats.strength} / {gameState.stats.speed}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-[#BED0A7]">Agility / Endur.</span>
                <span className="font-mono tabular-nums text-[#F5F2E4]">
                  {gameState.stats.agility} / {gameState.stats.endurance}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-[#BED0A7]">Pride Size</span>
                <span className="font-mono tabular-nums text-[#F5F2E4]">{gameState.den.length}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-[#BED0A7]">Poachers Slain</span>
                <span className="font-mono tabular-nums text-[#F5F2E4]">{gameState.poachersDefeated}</span>
              </div>
            </div>
          </div>

          {companionTiger && (
            <div className="lioden-panel">
              <div className="lioden-panel-header px-3.5 py-2 text-sm">Battle Companion</div>
              <div className="space-y-2 p-3">
                <TigerPortrait tiger={companionTiger} className="aspect-[6/5] border-[#6E8554]" />
                <div className="text-center">
                  <p className="font-serif text-sm font-semibold text-[#F5F2E4]">
                    {companionTiger.name}
                  </p>
                  <p className="text-[11px] text-[#BED0A7]">
                    Bond {companionTiger.bond} · {companionTiger.genetics.baseCoat}
                  </p>
                </div>
              </div>
            </div>
          )}
        </aside>

        {/* RIGHT MAIN CONTENT */}
        <section className="space-y-4 lg:col-span-9">
          {gameState.statusMessage && (
            <div className="flex items-center justify-between rounded-[8px] border border-[#96B066] bg-[#304526] px-4 py-2.5 text-xs text-[#F5F2E4]">
              <span>{gameState.statusMessage}</span>
              <button
                type="button"
                onClick={() => setGameState((p) => ({ ...p, statusMessage: null }))}
                className="font-semibold text-[#F2D985] hover:underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {gameState.gameOver && (
            <div className="lioden-panel">
              <div className="lioden-panel-header px-5 py-3 text-base">Collapsed</div>
              <div className="space-y-4 p-8 text-center">
                <p className="mx-auto max-w-md text-sm text-[#E2EBD0]">{gameState.gameOverReason}</p>
                <button
                  type="button"
                  onClick={() => setGameState({ ...INITIAL_LIODEN_STATE, started: false })}
                  className="forest-menu-btn forest-menu-btn-primary min-h-[42px] px-6 text-sm font-semibold cursor-pointer"
                >
                  Return to Play Menu
                </button>
              </div>
            </div>
          )}

          {!gameState.gameOver && activeTab === 'explore' && (
            <div className="space-y-4">
              {gameState.morningSummary && !gameState.activeBattle && (
                <div className="lioden-panel">
                  <div className="lioden-panel-header flex items-center justify-between px-4 py-2.5 text-sm">
                    <span>Morning Rollover · Day {gameState.morningSummary.day}</span>
                    <button
                      type="button"
                      onClick={() => setGameState((p) => ({ ...p, morningSummary: null }))}
                      className="text-xs font-normal text-[#E2EBD0] hover:text-white cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  <div className="space-y-2 p-4 text-xs text-[#DCE6C9]">
                    <p>
                      Energy restored to {gameState.stats.maxEnergy}/{gameState.stats.maxEnergy}. Pride size: {gameState.den.length}.
                    </p>
                    {gameState.morningSummary.events.map((ev, i) => (
                      <p key={i} className="text-[#F5F2E4]">• {ev}</p>
                    ))}
                  </div>
                </div>
              )}

              {gameState.activeBattle ? (
                <BattlePanel
                  gameState={gameState}
                  battle={gameState.activeBattle}
                  onMove={handleBattleMove}
                  onSwitchFighter={handleSwitchFighter}
                  onClaimVictory={handleClaimVictory}
                />
              ) : gameState.activeEncounter ? (
                <div className="lioden-panel overflow-hidden">
                  <div className="lioden-panel-header flex items-center justify-between px-5 py-2.5 text-base">
                    <span>
                      {currentArea.name} — {gameState.activeEncounter.title}
                    </span>
                    {gameState.activeEncounter.storyStep && (
                      <span className="font-mono text-[11px] font-normal text-[#F4DF8F]">
                        Story Step {gameState.activeEncounter.storyStep}
                      </span>
                    )}
                  </div>

                  {gameState.activeEncounter.sceneImage &&
                    gameState.activeEncounter.type !== 'tiger_rescue' && (
                      <div className="relative h-48 w-full overflow-hidden border-b border-[#5D7544] bg-[#162013] sm:h-60">
                        <ArtworkImage
                          src={gameState.activeEncounter.sceneImage}
                          alt={gameState.activeEncounter.title}
                          objectPosition="center 40%"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1A2616] via-transparent to-transparent" />
                      </div>
                    )}

                  <div className="space-y-5 p-6">
                    <p className="font-serif text-[17px] leading-[1.7] text-[#F5F2E4]">
                      {gameState.activeEncounter.narration}
                    </p>

                    {gameState.activeEncounter.type === 'tiger_rescue' &&
                    gameState.activeEncounter.taming ? (
                      <TamingPanel
                        gameState={gameState}
                        taming={gameState.activeEncounter.taming}
                        rescueNameInput={rescueNameInput}
                        onNameChange={setRescueNameInput}
                        onAction={handleTamingAction}
                        onSaveToDen={handleSaveEncounterTiger}
                        onDismissFled={() =>
                          setGameState((p) => ({ ...p, activeEncounter: null }))
                        }
                      />
                    ) : gameState.activeEncounter.type === 'choice_event' &&
                      gameState.activeEncounter.choices &&
                      gameState.activeEncounter.choices.length > 0 ? (
                      <div className="space-y-2.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#BED0A7]">
                          Choose your path
                        </p>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {gameState.activeEncounter.choices.map((choice) => (
                            <button
                              key={choice.id}
                              type="button"
                              onClick={() => handleStoryChoice(choice.effect)}
                              className="flex flex-col items-start gap-1 rounded-[10px] border border-[#8EA862] bg-[#23341D] px-4 py-3 text-left transition-colors hover:border-[#F2D985] hover:bg-[#2F4627] cursor-pointer"
                            >
                              <span className="font-serif text-sm font-semibold text-[#FFFDF5]">
                                {choice.label}
                              </span>
                              {choice.hint && (
                                <span className="text-[11px] text-[#D6E89F]">
                                  {choice.hint}
                                </span>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setGameState((p) => ({ ...p, activeEncounter: null }))}
                        className="min-h-[40px] rounded-full border border-[#F0D67C] bg-[#5C7D3D] px-5 text-sm font-semibold text-[#FFFDF5] hover:bg-[#6E934A] cursor-pointer"
                      >
                        Continue Exploring
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="lioden-panel">
                    <div className="lioden-panel-header px-5 py-2.5 text-base">
                      Explore Territory
                    </div>
                    <div className="space-y-5 p-5">
                      {gameState.totalExploreCount === 0 && (
                        <div className="rounded-[8px] border border-[#6E8554] bg-[#1C2819] p-5 whitespace-pre-line font-serif text-[16px] leading-[1.7] text-[#F5F2E4]">
                          {OPENING_TEXT}
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {EXPLORE_ORDER.map((id) => {
                          const area = EXPLORE_AREAS[id];
                          const unlocked = gameState.unlockedAreas.includes(id);
                          const canAfford = gameState.stats.energy >= area.energyCost;
                          const storyCount =
                            id === 'deep_forest'
                              ? 3
                              : id === 'poacher_trails'
                                ? 2
                                : id === 'broken_camps'
                                  ? 1
                                  : 0;
                          const storyDone = Math.min(
                            storyCount,
                            gameState.storyProgress?.[id] ?? 0
                          );
                          const steps = gameState.exploreStepsInArea?.[id] ?? 0;

                          return (
                            <button
                              key={id}
                              type="button"
                              disabled={!unlocked || !canAfford}
                              onClick={() => handleExplore(id)}
                              className={`group overflow-hidden rounded-[8px] border text-left transition-colors ${
                                unlocked
                                  ? canAfford
                                    ? 'border-[#6E8554] bg-[#1C2819] hover:border-[#F2D985] cursor-pointer'
                                    : 'border-[#495C3A] bg-[#1A2416] opacity-60 cursor-not-allowed'
                                  : 'border-[#3B4C2F] bg-[#162013] opacity-55 cursor-not-allowed'
                              }`}
                            >
                              <div className="relative aspect-[16/8] w-full overflow-hidden">
                                <ArtworkImage
                                  src={area.image}
                                  alt={area.name}
                                  className="transition-transform duration-300 group-hover:scale-[1.03]"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-[#1C2819] via-[#1C2819]/25 to-transparent" />
                                <div className="absolute inset-x-0 bottom-0 flex items-baseline justify-between gap-2 p-3.5">
                                  <h3 className="font-serif text-lg font-semibold text-[#FFFDF5]">
                                    {area.name}
                                  </h3>
                                  <span className="font-mono text-xs font-semibold tabular-nums text-[#F4DF8F]">
                                    {unlocked ? `-${area.energyCost} EN` : 'Locked'}
                                  </span>
                                </div>
                              </div>
                              <div className="p-3.5">
                                <div className="flex items-center justify-between gap-2">
                                  <p className="text-[11px] font-semibold text-[#D6E89F]">
                                    {area.subtitle}
                                  </p>
                                  {unlocked && (storyCount > 0 || steps > 0) && (
                                    <span className="font-mono text-[10px] text-[#E6CE7D] shrink-0">
                                      {storyCount > 0
                                        ? `Story ${storyDone}/${storyCount}`
                                        : `${steps} ${steps === 1 ? 'step' : 'steps'}`}
                                    </span>
                                  )}
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-[#BED0A7]">
                                  {unlocked ? (
                                    area.description
                                  ) : (
                                    <span className="inline-flex items-center gap-1">
                                      <Lock className="h-3 w-3" aria-hidden="true" />
                                      {area.unlockNote}
                                    </span>
                                  )}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {gameState.exploreFeed && gameState.exploreFeed.length > 0 && (
                    <div className="lioden-panel">
                      <div className="lioden-panel-header flex items-center justify-between px-4 py-2 text-sm">
                        <span>Recent Explore Log</span>
                        <span className="font-mono text-[11px] font-normal text-[#DCE6C9]">
                          {gameState.totalExploreCount} total steps
                        </span>
                      </div>
                      <ul className="divide-y divide-[#33462B] px-4 py-1 text-xs text-[#DCE6C9]">
                        {gameState.exploreFeed.map((entry, idx) => (
                          <li key={idx} className="py-2 font-serif">
                            {entry}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'den' && (
            <DenPanel
              gameState={gameState}
              onRename={handleRenameTiger}
              onFeed={handleFeedTiger}
              onEquipApparel={handleEquipApparel}
              onUnequipSlot={handleUnequipSlot}
              onUnequipAll={handleUnequipAll}
              onApplyCoatApplicator={handleApplyCoatApplicator}
              onToggleCompanion={handleToggleCompanion}
              onBreedPair={handleBreedPair}
              onUseHeatCatalyst={handleUseHeatCatalyst}
              onUseMutagenCharm={handleUseMutagenCharm}
              onRelease={handleReleaseFromDen}
              onGoExplore={() => setActiveTab('explore')}
              onGoShop={() => setActiveTab('shop')}
            />
          )}

          {activeTab === 'shop' && (
            <ShopPanel
              gameState={gameState}
              onBuy={handleBuy}
              onGoInventory={() => setActiveTab('inventory')}
            />
          )}

          {activeTab === 'inventory' && (
            <InventoryPanel gameState={gameState} onOpenChest={handleOpenChest} />
          )}
        </section>
      </main>
    </div>
  );
}
