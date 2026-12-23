import type {
  ActiveEncounter,
  ExploreAreaId,
  LiodenGameState,
  MorningSummary,
} from '../types/lioden';
import { createBattleState } from './battle';
import { BATTLE_SCENES, EXPLORE_AREAS } from './content';
import { breedTigers, generateRandomTiger } from './genetics';
import { createTamingState } from './taming';

interface StoryChapter {
  title: string;
  narration: string;
  sceneImage: string;
  choices: {
    id: string;
    label: string;
    effect: string;
    hint?: string;
  }[];
}

const AREA_STORIES: Partial<Record<ExploreAreaId, StoryChapter[]>> = {
  deep_forest: [
    {
      title: 'Chapter I · Paw Prints by Moss Creek',
      narration:
        'Morning mist curls over clear cold water. Fresh broad tiger tracks press into pale moss beside a snapped hemp snare—small drops of crimson trail into the fern hollow ahead.',
      sceneImage: '/src/assets/images/loc_deep_forest_1797975341386.jpg',
      choices: [
        { id: 'df1_track', label: 'Follow the tracks quietly into the ferns', effect: 'tame_tiger', hint: 'Chance to tame a wounded tiger' },
        { id: 'df1_snare', label: 'Cut down the snare and inspect the bank', effect: 'loot_small', hint: '+22 Money, +1 Bandage' },
      ],
    },
    {
      title: 'Chapter II · The Hollow Cedar',
      narration:
        'Beneath ancient roots someone stashed dry canvas wrapped in pine boughs—inside lie clean bandages, fresh meat, and torn notes mapping poacher patrols near the trailhead.',
      sceneImage: '/src/assets/images/forest_menu_hero_1797983085903.jpg',
      choices: [
        { id: 'df2_take', label: 'Gather the supplies for your Den', effect: 'loot_rich', hint: '+2 Meat, +1 Bandage, +30 XP' },
        { id: 'df2_scout', label: 'Scout the ridge overlooking the notes', effect: 'unlock_fury', hint: '+20 Fury, +40 XP' },
      ],
    },
    {
      title: 'Chapter III · Song of the Sanctuary',
      narration:
        'Sunlight breaks golden over a quiet meadow where a rare wild tiger pauses calmly across the wildflowers. Its eyes hold steady on yours—neither fleeing nor attacking.',
      sceneImage: '/src/assets/images/tiger_realistic_golden_1797983502619.jpg',
      choices: [
        { id: 'df3_tame', label: 'Kneel in the clover and earn its trust', effect: 'tame_rare', hint: 'Rare tiger taming encounter' },
        { id: 'df3_watch', label: 'Leave fresh scent marks to guard the glade', effect: 'heal_peace', hint: '+20 Health, +1 Basic Chest' },
      ],
    },
  ],
  poacher_trails: [
    {
      title: 'Chapter I · Lanterns on the Ridge',
      narration:
        'Heavy boot treads cut sharp grooves along the muddy pass. Ahead, two silhouettes argue over rusted steel jaws while a terrified roar echoes faintly from the ravine below.',
      sceneImage: '/src/assets/images/loc_poacher_camp_1797975341166.jpg',
      choices: [
        { id: 'pt1_strike', label: 'Charge down into the ambush!', effect: 'battle_tiger_ally', hint: 'Battle with a tiger ally' },
        { id: 'pt1_circle', label: 'Circle around and raid their supply pack', effect: 'loot_money', hint: '+45 Money, +3 Ammo' },
      ],
    },
    {
      title: 'Chapter II · The Trapper’s Map',
      narration:
        'Pinned to a mossy oak sits a waterproof ledger listing bounty payouts and a hidden gate behind the Circus Grounds. A lone watchman whistles carelessly nearby.',
      sceneImage: '/src/assets/images/battle_onyxfang_scene_1797983505916.jpg',
      choices: [
        { id: 'pt2_fight', label: 'Take the watchman out and claim the map', effect: 'battle_normal', hint: 'Fight + Money + XP' },
        { id: 'pt2_copy', label: 'Copy the route silently and slip away', effect: 'unlock_circus', hint: '+35 XP & unlocks Circus Grounds' },
      ],
    },
  ],
  broken_camps: [
    {
      title: 'Chapter I · Cold Ash & Iron Bars',
      narration:
        'Torn olive canvas flaps beside smoldering coals. A half-buried iron lockbox glints beneath wooden crates while faint paw-scraping echoes from a shadow-draped cage.',
      sceneImage: '/src/assets/images/battle_camp_scene_1797983529004.jpg',
      choices: [
        { id: 'bc1_cage', label: 'Smash the padlock and calm the tiger inside', effect: 'tame_rare', hint: 'Tame a caged tiger' },
        { id: 'bc1_box', label: 'Pry open the lockbox before patrols return', effect: 'chest_fine', hint: '+1 Fine Chest, +30 Money' },
      ],
    },
  ],
};

function appendFeed(state: LiodenGameState, line: string): string[] {
  const prev = state.exploreFeed ?? [];
  return [`[Day ${state.day}] ${line}`, ...prev].slice(0, 6);
}

export function runExplore(state: LiodenGameState, areaId: ExploreAreaId): LiodenGameState {
  const area = EXPLORE_AREAS[areaId];
  if (!area || !state.unlockedAreas.includes(areaId)) return state;
  if (state.stats.energy < area.energyCost) {
    return {
      ...state,
      statusMessage: `Not enough Energy (${state.stats.energy}/${state.stats.maxEnergy}). Rollover Day to rest and restore Energy.`,
    };
  }

  const nextStats = {
    ...state.stats,
    energy: state.stats.energy - area.energyCost,
  };
  const stepsMap = { ...(state.exploreStepsInArea ?? {}) };
  stepsMap[areaId] = (stepsMap[areaId] ?? 0) + 1;

  const baseState: LiodenGameState = {
    ...state,
    location: areaId,
    stats: nextStats,
    totalExploreCount: state.totalExploreCount + 1,
    exploreStepsInArea: stepsMap,
    statusMessage: null,
    activeEncounter: null,
  };

  // Trigger branching Lioden-style Storyline chapter every few steps!
  const chapters = AREA_STORIES[areaId];
  const progressIdx = state.storyProgress?.[areaId] ?? 0;
  if (chapters && progressIdx < chapters.length && (stepsMap[areaId] === 1 || Math.random() < 0.36)) {
    const ch = chapters[progressIdx];
    const nextProgress = { ...(state.storyProgress ?? {}), [areaId]: progressIdx + 1 };
    return {
      ...baseState,
      storyProgress: nextProgress,
      exploreFeed: appendFeed(baseState, `${area.name}: ${ch.title}`),
      activeEncounter: {
        id: `story-${areaId}-${progressIdx}-${Date.now()}`,
        areaId,
        title: ch.title,
        narration: ch.narration,
        type: 'choice_event',
        sceneImage: ch.sceneImage,
        storyArcId: areaId,
        storyStep: progressIdx + 1,
        choices: ch.choices,
      },
    };
  }

  const roll = Math.random() * 100;
  const isCustom = state.player?.mode === 'custom';

  // Rare Onyxfang NPC encounter when playing a custom character
  if (isCustom && roll < 13) {
    const heal = 20;
    return {
      ...baseState,
      stats: {
        ...nextStats,
        health: Math.min(nextStats.maxHealth, nextStats.health + heal),
        fury: Math.min(100, nextStats.fury + 10),
      },
      inventory: {
        ...baseState.inventory,
        bandages: baseState.inventory.bandages + 1,
        ammo: baseState.inventory.ammo + 2,
      },
      exploreFeed: appendFeed(baseState, 'Met Onyxfang (NPC) on the trail (+20 HP, supplies).'),
      activeEncounter: {
        id: `onyxfang-npc-${Date.now()}`,
        areaId,
        title: 'Onyxfang Steps from the Pines',
        narration:
          'A branch snaps quiet behind the ferns. Onyxfang—long fiery-red hair catching the morning sunlight, dark amber eyes calm and sharp—steps silently onto the trail beside you. She inspects your gear with a quiet nod, presses fresh gauze and two rounds into your hand, and murmurs softly: "Poachers doubled traps near the ridge. Keep your pride close, and don’t hesitate to cut deep."',
        type: 'onyxfang_npc',
        sceneImage: '/src/assets/images/forest_menu_hero_1797983085903.jpg',
        healthChange: heal,
        bandageGain: 1,
        ammoGain: 2,
        furyGain: 10,
      },
    };
  }

  // Rare Blaze helpful event
  if ((isCustom && roll < 22) || (!isCustom && roll < 9)) {
    const heal = 22;
    return {
      ...baseState,
      stats: {
        ...nextStats,
        health: Math.min(nextStats.maxHealth, nextStats.health + heal),
      },
      inventory: {
        ...baseState.inventory,
        bandages: baseState.inventory.bandages + 1,
        ammo: baseState.inventory.ammo + 2,
      },
      exploreFeed: appendFeed(baseState, 'Met Blaze on the trail (+22 HP, +1 Bandage, +2 Ammo).'),
      activeEncounter: {
        id: `blaze-${Date.now()}`,
        areaId,
        title: 'Blaze on the Trail',
        narration: isCustom
          ? 'Heavy boots step quietly off the timber path. Blaze—a rough-voiced ranger with warm yellow eyes—spots your bandages, cleans the worst scrape without a lecture, and slips two extra rounds into your palm. "Onyxfang speaks well of anyone keeping tigers alive. Watch your back out here."'
          : 'You catch familiar boots stepping quietly off the timber path. Blaze glances immediately at the damp stain on your jacket, yellow eyes softening with worry. Without a lecture, he cleans the cut, wraps it firm, and slips extra rounds into your palm. "Watch your back out here."',
        type: 'blaze',
        sceneImage: area.image,
        healthChange: heal,
        bandageGain: 1,
        ammoGain: 2,
      },
    };
  }

  // Deep Forest favors wild tiger taming & peaceful events
  if (areaId === 'deep_forest') {
    if (roll < 52) {
      const tiger = generateRandomTiger({
        boostRare: Math.random() < 0.22,
        origin: 'Tamed in the sunlit Deep Forest',
      });
      return {
        ...baseState,
        stats: { ...nextStats, fury: Math.min(100, nextStats.fury + 8) },
        exploreFeed: appendFeed(baseState, `Encountered a wild ${tiger.genetics.baseCoat} tiger!`),
        activeEncounter: {
          id: `tame-${Date.now()}`,
          areaId,
          title: 'A Wild Tiger Emerges',
          narration: `Sunbeams pool over soft moss as a ${tiger.age.toLowerCase()} ${tiger.sex.toLowerCase()} ${tiger.genetics.baseCoat} tiger steps into the clearing. Earn its trust before it slips away!`,
          type: 'tiger_rescue',
          tiger,
          taming: createTamingState(tiger),
        },
      };
    }
    if (roll < 74) {
      return {
        ...baseState,
        stats: { ...nextStats, health: Math.min(nextStats.maxHealth, nextStats.health + 10) },
        inventory: { ...baseState.inventory, meat: baseState.inventory.meat + 1 },
        exploreFeed: appendFeed(baseState, 'Quiet canopy rest (+10 HP, +1 Meat).'),
        activeEncounter: {
          id: `peace-${Date.now()}`,
          areaId,
          title: 'A Quiet Glade Under the Canopy',
          narration:
            'Sunlight spears softly through the green leaves. Fresh paw prints cross the stream beside clean venison tucked among river stones. Your breathing steadies (+10 Health, +1 Meat).',
          type: 'peaceful',
          sceneImage: area.image,
          healthChange: 10,
          meatGain: 1,
        },
      };
    }
    return {
      ...baseState,
      exploreFeed: appendFeed(baseState, 'Ambushed by a Poacher Scout in the Deep Forest!'),
      activeBattle: createBattleState(baseState, areaId, {
        wildAllyTiger: true,
        introLine: 'A poacher scout freezes with a wire snare in his hand—and a wild tigress snarls from the ferns behind you!',
      }),
    };
  }

  // Poacher Trails
  if (areaId === 'poacher_trails') {
    if (roll < 76) {
      const tigerThreat = Math.random() < 0.45;
      const rescueTiger = tigerThreat
        ? generateRandomTiger({ boostRare: false, origin: 'Freed on Poacher Trails' })
        : null;
      return {
        ...baseState,
        stats: { ...nextStats, fury: Math.min(100, nextStats.fury + (tigerThreat ? 18 : 8)) },
        exploreFeed: appendFeed(baseState, 'Engaged poachers on the Poacher Trails!'),
        activeBattle: createBattleState(baseState, areaId, {
          tigerThreatened: tigerThreat,
          wildAllyTiger: true,
          rescueTiger,
          introLine: tigerThreat
            ? 'Loud laughter cuts through the pines—two poachers are trapping a tiger along the trail! Switch between Guardian and Tiger to strike back!'
            : 'Fresh boot tracks lead straight into an armed patrol checking steel traps.',
        }),
      };
    }
    return {
      ...baseState,
      inventory: {
        ...baseState.inventory,
        money: baseState.inventory.money + 28,
        ammo: baseState.inventory.ammo + 2,
      },
      exploreFeed: appendFeed(baseState, 'Found dropped satchel (+28 Money, +2 Ammo).'),
      activeEncounter: {
        id: `loot-${Date.now()}`,
        areaId,
        title: 'Dropped Supply Satchel',
        narration:
          'You find an oilskin pack tangled in thorns beside a cold fire—cash and two dry pistol cartridges left behind in a panic (+28 Money, +2 Ammo).',
        type: 'loot',
        sceneImage: area.image,
        moneyGain: 28,
        ammoGain: 2,
      },
    };
  }

  // Broken Camps
  if (areaId === 'broken_camps') {
    if (roll < 36) {
      const tier = Math.random() < 0.35 ? 'fine' : 'basic';
      return {
        ...baseState,
        inventory: {
          ...baseState.inventory,
          basicChests: baseState.inventory.basicChests + (tier === 'basic' ? 1 : 0),
          fineChests: baseState.inventory.fineChests + (tier === 'fine' ? 1 : 0),
        },
        exploreFeed: appendFeed(baseState, `Salvaged a ${tier} chest at Broken Camps.`),
        activeEncounter: {
          id: `chest-${Date.now()}`,
          areaId,
          title: tier === 'fine' ? 'Fine Lockbox Salvaged' : 'Basic Supply Chest Found',
          narration: `Beneath collapsed canvas sits an intact ${tier === 'fine' ? 'Fine Chest' : 'Basic Chest'}. You haul it safely back to your Hoard.`,
          type: 'loot',
          sceneImage: area.image,
          chestGain: { tier, count: 1 },
        },
      };
    }
    if (roll < 64) {
      const tiger = generateRandomTiger({ boostRare: true, origin: 'Tamed after Broken Camp rescue' });
      return {
        ...baseState,
        stats: { ...nextStats, fury: Math.min(100, nextStats.fury + 14) },
        exploreFeed: appendFeed(baseState, `Opened cage holding a ${tiger.genetics.baseCoat} tiger!`),
        activeEncounter: {
          id: `cage-${Date.now()}`,
          areaId,
          title: 'Forgotten Iron Cage',
          narration: `You smash the padlock clean off a rusted cage. Inside, a ${tiger.genetics.baseCoat} tiger blinks warily at the sunlight. Earn its trust to bring it home.`,
          type: 'tiger_rescue',
          tiger,
          taming: createTamingState(tiger, 'Injured'),
        },
      };
    }
    return {
      ...baseState,
      exploreFeed: appendFeed(baseState, 'Camp ambush! Battle started.'),
      activeBattle: createBattleState(baseState, areaId, {
        wildAllyTiger: true,
        introLine: 'A creaking tent pole gives them away—scavengers spring from the ash pit with clubs and knives!',
      }),
    };
  }

  // Circus Grounds rescue
  if (areaId === 'circus_grounds' && roll < 48) {
    const tiger = generateRandomTiger({ boostRare: true, origin: 'Tamed behind the Circus Grounds' });
    return {
      ...baseState,
      stats: { ...nextStats, fury: Math.min(100, nextStats.fury + 16) },
      exploreFeed: appendFeed(baseState, `Found rare ${tiger.genetics.baseCoat} tiger backstage!`),
      activeEncounter: {
        id: `circus-rescue-${Date.now()}`,
        areaId,
        title: 'Behind the Striped Curtain',
        narration: `Slipping behind bright striped tents you cut the rusted chain on an iron box. A stunning ${tiger.genetics.baseCoat} tiger stares up nervously—gain its trust!`,
        type: 'tiger_rescue',
        tiger,
        taming: createTamingState(tiger, 'Skittish'),
      },
    };
  }

  // Black Market Compound rare chest
  if (areaId === 'black_market_compound' && roll < 30) {
    return {
      ...baseState,
      inventory: {
        ...baseState.inventory,
        rareChests: baseState.inventory.rareChests + 1,
        money: baseState.inventory.money + 50,
      },
      exploreFeed: appendFeed(baseState, 'Vault loot: +1 Rare Chest, +50 Money.'),
      activeEncounter: {
        id: `compound-chest-${Date.now()}`,
        areaId,
        title: 'Auction Vault Stash',
        narration:
          'You lift the latch on a dark steel lockbox behind the buyer’s wagon—a Rare Chest and bounty cash left unguarded (+1 Rare Chest, +50 Money).',
        type: 'loot',
        sceneImage: BATTLE_SCENES.campClash,
        chestGain: { tier: 'rare', count: 1 },
        moneyGain: 50,
      },
    };
  }

  // Fallback combat
  const tigerThreat = Math.random() < (areaId === 'black_market_compound' ? 0.55 : 0.32);
  const rescueTiger = tigerThreat
    ? generateRandomTiger({
        boostRare: areaId === 'black_market_compound' || areaId === 'circus_grounds',
        origin: `Rescued from ${area.name}`,
      })
    : null;

  return {
    ...baseState,
    stats: { ...nextStats, fury: Math.min(100, nextStats.fury + (tigerThreat ? 16 : 6)) },
    exploreFeed: appendFeed(baseState, `Battle in ${area.name}!`),
    activeBattle: createBattleState(baseState, areaId, {
      tigerThreatened: tigerThreat,
      wildAllyTiger: true,
      rescueTiger,
      introLine: isCustom
        ? `Beneath harsh light at ${area.name}, armed men spot your weapon and reach for steel.`
        : `Beneath harsh light at ${area.name}, armed men spot your blade and lunge forward.`,
    }),
  };
}

export function resolveStoryChoice(state: LiodenGameState, effect: string): LiodenGameState {
  const enc = state.activeEncounter;
  if (!enc) return state;

  const inv = { ...state.inventory };
  const stats = { ...state.stats };
  const areaId = enc.areaId;

  switch (effect) {
    case 'tame_tiger': {
      const tiger = generateRandomTiger({ boostRare: false, origin: 'Followed tracks in Deep Forest' });
      return {
        ...state,
        activeEncounter: {
          ...enc,
          title: 'Found in the Mossy Ferns',
          narration: `Quiet steps bring you beside a wild ${tiger.genetics.baseCoat} tiger. Work calmly to earn its trust!`,
          type: 'tiger_rescue',
          tiger,
          taming: createTamingState(tiger, 'Injured'),
          choices: undefined,
        },
      };
    }
    case 'tame_rare': {
      const tiger = generateRandomTiger({ boostRare: true, origin: `Story discovery in ${EXPLORE_AREAS[areaId].name}` });
      return {
        ...state,
        activeEncounter: {
          ...enc,
          title: 'A Rare Meeting',
          narration: `The magnificent ${tiger.genetics.baseCoat} tiger holds its ground beneath golden light. Earn its trust before it slips away!`,
          type: 'tiger_rescue',
          tiger,
          taming: createTamingState(tiger, 'Proud'),
          choices: undefined,
        },
      };
    }
    case 'loot_small': {
      inv.money += 22;
      inv.bandages += 1;
      return {
        ...state,
        inventory: inv,
        exploreFeed: appendFeed(state, 'Cut snare (+22 Money, +1 Bandage).'),
        activeEncounter: {
          ...enc,
          title: 'Snare Cleared',
          narration: 'You slice the rusted snare clean and recover usable cash and cloth tucked by the trap (+22 Money, +1 Bandage).',
          type: 'loot',
          choices: undefined,
        },
      };
    }
    case 'loot_rich': {
      inv.meat += 2;
      inv.bandages += 1;
      stats.xp += 30;
      return {
        ...state,
        inventory: inv,
        stats,
        exploreFeed: appendFeed(state, 'Hollow Cedar stash (+2 Meat, +1 Bandage, +30 XP).'),
        activeEncounter: {
          ...enc,
          title: 'Supplies Claimed',
          narration: 'Clean meat and fresh bandages packed neatly beneath pine boughs—everything your Den needs (+2 Meat, +1 Bandage, +30 XP).',
          type: 'loot',
          choices: undefined,
        },
      };
    }
    case 'loot_money': {
      inv.money += 45;
      inv.ammo += 3;
      return {
        ...state,
        inventory: inv,
        exploreFeed: appendFeed(state, 'Raided poacher pack (+45 Money, +3 Ammo).'),
        activeEncounter: {
          ...enc,
          title: 'Clean Heist',
          narration: 'While the poachers argue near the ledge, you slip their canvas pack clean off a stump and vanish (+45 Money, +3 Ammo).',
          type: 'loot',
          choices: undefined,
        },
      };
    }
    case 'unlock_fury': {
      stats.fury = Math.min(100, stats.fury + 20);
      stats.xp += 40;
      return {
        ...state,
        stats,
        exploreFeed: appendFeed(state, 'Scouted poacher ridge (+20 Fury, +40 XP).'),
        activeEncounter: {
          ...enc,
          title: 'Patrol Routes Learned',
          narration: 'Watching from the high moss ridge sharpens your focus and stokes quiet resolve (+20 Fury, +40 XP).',
          type: 'peaceful',
          choices: undefined,
        },
      };
    }
    case 'heal_peace': {
      stats.health = Math.min(stats.maxHealth, stats.health + 20);
      inv.basicChests += 1;
      return {
        ...state,
        stats,
        inventory: inv,
        exploreFeed: appendFeed(state, 'Guarded glade (+20 HP, +1 Basic Chest).'),
        activeEncounter: {
          ...enc,
          title: 'Sanctuary Blessed',
          narration: 'Morning peace steadies your wounds, and tucked behind mossy bark sits a forgotten supply chest (+20 Health, +1 Basic Chest).',
          type: 'peaceful',
          choices: undefined,
        },
      };
    }
    case 'chest_fine': {
      inv.fineChests += 1;
      inv.money += 30;
      return {
        ...state,
        inventory: inv,
        exploreFeed: appendFeed(state, 'Opened camp lockbox (+1 Fine Chest, +30 Money).'),
        activeEncounter: {
          ...enc,
          title: 'Lockbox Recovered',
          narration: 'You lift a heavy Fine Chest free from the ash pit along with loose bounty coins (+1 Fine Chest, +30 Money).',
          type: 'loot',
          choices: undefined,
        },
      };
    }
    case 'unlock_circus': {
      stats.xp += 35;
      const unlocked = [...state.unlockedAreas];
      if (!unlocked.includes('circus_grounds')) unlocked.push('circus_grounds');
      return {
        ...state,
        stats,
        unlockedAreas: unlocked,
        exploreFeed: appendFeed(state, 'Copied map: Circus Grounds unlocked!'),
        activeEncounter: {
          ...enc,
          title: 'Secret Route Unlocked',
          narration: 'You copy the lantern-lit back gate route straight into the Circus Grounds (+35 XP, Circus Grounds unlocked!).',
          type: 'unlock',
          choices: undefined,
        },
      };
    }
    case 'battle_tiger_ally':
    case 'battle_normal': {
      return {
        ...state,
        activeEncounter: null,
        activeBattle: createBattleState(state, areaId, {
          wildAllyTiger: effect === 'battle_tiger_ally' || true,
          tigerThreatened: effect === 'battle_tiger_ally',
          introLine: 'Steel flashes in the sunlit canopy—take turns striking with your Guardian or switch to Tiger combat!',
        }),
      };
    }
    default:
      return { ...state, activeEncounter: null };
  }
}

export function restForNewDay(state: LiodenGameState): LiodenGameState {
  const nextDay = state.day + 1;
  const events: string[] = [];
  const births: MorningSummary['births'] = [];
  const newCubs: typeof state.den = [];

  const updatedDen = state.den.map((tiger) => {
    const t = { ...tiger };
    t.ageDays += 1;

    if (t.age === 'Cub' && t.ageDays >= 3) {
      t.age = 'Young';
      events.push(`${t.name} grew into a Young ${t.sex}.`);
    } else if (t.age === 'Young' && t.ageDays >= 7) {
      t.age = 'Adult';
      events.push(`${t.name} is now a full Adult ${t.sex}!`);
    }

    t.hunger = Math.min(100, t.hunger + 18);
    if (t.hunger >= 60) {
      t.happiness = Math.max(10, t.happiness - 14);
      t.health = Math.max(20, t.health - 6);
      events.push(`${t.name} is hungry—feed Meat in the Den.`);
    } else {
      t.health = Math.min(100, t.health + 10);
      t.happiness = Math.min(100, t.happiness + 4);
    }

    if (t.sex === 'Female' && t.age === 'Adult' && !t.pregnant) {
      if (t.inHeat) {
        t.heatDaysLeft -= 1;
        if (t.heatDaysLeft <= 0) {
          t.inHeat = false;
          t.heatCooldown = 3;
        }
      } else if (t.heatCooldown > 0) {
        t.heatCooldown -= 1;
      } else if (Math.random() < 0.35) {
        t.inHeat = true;
        t.heatDaysLeft = 3;
        events.push(`${t.name} entered Heat and can now breed.`);
      }
    }

    if (t.pregnant) {
      t.gestationDaysLeft -= 1;
      if (t.gestationDaysLeft <= 0) {
        const fakeFather =
          state.den.find((d) => d.id === t.mateId) ?? {
            ...t,
            name: 'Sire',
            genetics: t.mateGenetics ?? t.genetics,
          };
        const result = breedTigers(t, fakeFather);
        newCubs.push(...result.cubs);
        births.push({
          motherName: t.name,
          cubs: result.cubs,
          summary: result.summary,
        });
        events.push(result.summary);
        t.pregnant = false;
        t.gestationDaysLeft = 0;
        t.mateId = null;
        t.mateGenetics = null;
        t.heatCooldown = 4;
      } else {
        events.push(`${t.name} is expecting (${t.gestationDaysLeft} ${t.gestationDaysLeft === 1 ? 'day' : 'days'} left).`);
      }
    }

    return t;
  });

  const unlockedAreas = [...state.unlockedAreas];
  if ((nextDay >= 3 || state.tigersRescuedTotal >= 2) && !unlockedAreas.includes('circus_grounds')) {
    unlockedAreas.push('circus_grounds');
    events.push('New area unlocked: Circus Grounds!');
  }
  if ((nextDay >= 5 || state.poachersDefeated >= 6) && !unlockedAreas.includes('black_market_compound')) {
    unlockedAreas.push('black_market_compound');
    events.push('New area unlocked: Black Market Compound!');
  }

  return {
    ...state,
    day: nextDay,
    stats: {
      ...state.stats,
      energy: state.stats.maxEnergy,
      health: Math.min(state.stats.maxHealth, state.stats.health + 20),
    },
    den: [...updatedDen, ...newCubs],
    unlockedAreas,
    activeBattle: null,
    activeEncounter: null,
    morningSummary: {
      day: nextDay,
      events,
      births,
    },
    statusMessage: null,
  };
}
