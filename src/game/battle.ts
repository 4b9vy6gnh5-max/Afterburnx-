import type {
  ActiveFighterMode,
  BattleReward,
  BattleState,
  Enemy,
  ExploreAreaId,
  LiodenGameState,
  Tiger,
} from '../types/lioden';
import { generateRandomTiger } from './genetics';

export type BattleMoveId =
  | 'throat_slash'
  | 'quick_stab'
  | 'vicious_flurry'
  | 'hamstring'
  | 'aimed_shot'
  | 'quick_draw'
  | 'tigers_wrath'
  | 'blood_for_blood'
  | 'protect_the_pride'
  | 'dodge'
  | 'bandage'
  | 'intimidate'
  // Tiger Fighter Moves
  | 'tiger_pounce'
  | 'tiger_rake'
  | 'tiger_bite'
  | 'tiger_roar'
  | 'tiger_guard';

export interface BattleMoveMeta {
  id: BattleMoveId;
  name: string;
  group: 'Dagger' | 'Pistol' | 'Fury' | 'Utility' | 'Tiger';
  detail: string;
}

export const BATTLE_MOVES: BattleMoveMeta[] = [
  { id: 'throat_slash', name: 'Throat Slash', group: 'Dagger', detail: 'High damage + bleed' },
  { id: 'quick_stab', name: 'Quick Stab', group: 'Dagger', detail: 'Fast, reliable damage' },
  { id: 'vicious_flurry', name: 'Vicious Flurry', group: 'Dagger', detail: '3 rapid strikes' },
  { id: 'hamstring', name: 'Hamstring', group: 'Dagger', detail: 'Damage + slows enemy' },
  { id: 'aimed_shot', name: 'Aimed Shot', group: 'Pistol', detail: 'High dmg (1 ammo)' },
  { id: 'quick_draw', name: 'Quick Draw', group: 'Pistol', detail: 'Fast shot (1 ammo)' },
  { id: 'tigers_wrath', name: 'Tiger’s Wrath', group: 'Fury', detail: 'Massive dmg (30 Fury)' },
  { id: 'blood_for_blood', name: 'Blood for Blood', group: 'Fury', detail: 'Scales w/ missing HP (15 Fury)' },
  { id: 'protect_the_pride', name: 'Protect the Pride', group: 'Fury', detail: 'Boosted w/ tiger (20 Fury)' },
  { id: 'dodge', name: 'Dodge', group: 'Utility', detail: 'Evade next strike' },
  { id: 'bandage', name: 'Bandage', group: 'Utility', detail: 'Heal +32 HP (1 bandage)' },
  { id: 'intimidate', name: 'Intimidate', group: 'Utility', detail: 'Scatter weaker foes' },
];

export const TIGER_MOVES: BattleMoveMeta[] = [
  { id: 'tiger_pounce', name: 'Sunlit Pounce', group: 'Tiger', detail: 'Heavy leap strike + stagger' },
  { id: 'tiger_rake', name: 'Claw Rake', group: 'Tiger', detail: 'Sharp slashes + bleed' },
  { id: 'tiger_bite', name: 'Crushing Bite', group: 'Tiger', detail: 'Massive damage (+10 Fury)' },
  { id: 'tiger_roar', name: 'Territory Roar', group: 'Tiger', detail: 'Shakes foes & can make them flee' },
  { id: 'tiger_guard', name: 'Guard Guardian', group: 'Tiger', detail: 'Shields next hit & heals +10 HP' },
];

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

export function spawnEnemiesForArea(areaId: ExploreAreaId, level: number): Enemy[] {
  const scale = 1 + (level - 1) * 0.14;
  const make = (
    name: string,
    weapon: Enemy['weapon'],
    hp: number,
    str: number,
    spd: number,
    money: number,
    xp: number
  ): Enemy => ({
    id: `enemy-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    weapon,
    health: Math.round(hp * scale),
    maxHealth: Math.round(hp * scale),
    strength: Math.round(str * scale),
    speed: spd,
    bleedTurns: 0,
    slowedTurns: 0,
    moneyDrop: Math.round(money * (0.85 + Math.random() * 0.3)),
    xpDrop: xp,
    fled: false,
    defeated: false,
  });

  if (areaId === 'deep_forest') {
    return [make('Poacher Scout', 'Knife', 36, 8, 10, 28, 22)];
  }
  if (areaId === 'poacher_trails') {
    const count = Math.random() < 0.6 ? 2 : 1;
    const list = [make('Trail Poacher', 'Rifle', 42, 11, 10, 38, 28)];
    if (count === 2) list.push(make('Snare Trapper', 'Knife', 36, 9, 11, 32, 24));
    return list;
  }
  if (areaId === 'broken_camps') {
    return [
      make('Camp Bruiser', 'Club', 48, 12, 8, 42, 30),
      make('Scavenger Guard', 'Knife', 38, 10, 12, 34, 24),
    ];
  }
  if (areaId === 'forest_edge') {
    return [
      make('Black Market Broker', 'Knife', 44, 11, 12, 55, 34),
      make('Hired Gun', 'Rifle', 46, 13, 10, 48, 32),
    ];
  }
  if (areaId === 'circus_grounds') {
    return [
      make('Circus Handler', 'Club', 54, 13, 10, 56, 38),
      make('Cage Enforcer', 'Knife', 46, 12, 12, 48, 32),
    ];
  }
  return [
    make('Syndicate Guard', 'Rifle', 64, 16, 12, 85, 50),
    make('Market Overseer', 'Knife', 60, 15, 13, 95, 55),
  ];
}

export function createBattleState(
  gameState: LiodenGameState,
  areaId: ExploreAreaId,
  options?: {
    tigerThreatened?: boolean;
    wildAllyTiger?: boolean;
    rescueTiger?: Tiger | null;
    introLine?: string;
  }
): BattleState {
  const enemies = spawnEnemiesForArea(areaId, gameState.stats.level);
  const companion =
    gameState.companionTigerId
      ? gameState.den.find((t) => t.id === gameState.companionTigerId && t.age === 'Adult') ?? null
      : null;

  const names = enemies.map((e) => `${e.name} (${e.weapon})`).join(' and ');
  const intro =
    options?.introLine ??
    `Hostiles step out from the brush: ${names}. Choose your Guardian or switch to Tiger combat!`;

  return {
    areaId,
    enemies,
    log: [intro],
    turn: 1,
    phase: 'player',
    activeFighter: 'guardian',
    lastAnimation: null,
    dodging: false,
    tigerPresent: companion,
    wildAllyTiger: Boolean(options?.wildAllyTiger || companion),
    tigerThreatened: Boolean(options?.tigerThreatened),
    pendingRescueTiger: options?.rescueTiger ?? null,
    outcome: 'ongoing',
  };
}

export function switchBattleFighter(
  state: LiodenGameState,
  mode: ActiveFighterMode
): LiodenGameState {
  const battle = state.activeBattle;
  if (!battle || battle.outcome !== 'ongoing' || battle.phase !== 'player') return state;
  if (mode === 'tiger' && !battle.tigerPresent && !battle.wildAllyTiger) return state;
  return {
    ...state,
    activeBattle: {
      ...battle,
      activeFighter: mode,
      log: [
        ...battle.log,
        mode === 'tiger'
          ? `You whistle low—${battle.tigerPresent?.name ?? 'a fierce sanctuary tigress'} leaps forward to take the front line!`
          : `${state.player.name} steps back onto the trail, steel ready!`,
      ].slice(-14),
    },
  };
}

function finalizeVictory(
  state: LiodenGameState,
  battle: BattleState,
  enemies: Enemy[],
  stats: LiodenGameState['stats'],
  inventory: LiodenGameState['inventory'],
  logs: string[],
  blazeJoined: boolean,
  onyxfangJoined: boolean
): LiodenGameState {
  const killed = enemies.filter((e) => e.defeated);
  const totalMoney = killed.reduce((sum, e) => sum + e.moneyDrop, 0);
  const totalXp = killed.reduce((sum, e) => sum + e.xpDrop, 0);

  inventory.money += totalMoney;
  stats.xp += totalXp;

  let leveledUp = false;
  const xpNeeded = stats.level * 100;
  if (stats.xp >= xpNeeded) {
    stats.xp -= xpNeeded;
    stats.level += 1;
    stats.strength += 2;
    stats.speed += 1;
    stats.agility += 1;
    stats.endurance += 1;
    stats.maxHealth += 10;
    stats.health = Math.min(stats.maxHealth, stats.health + 18);
    leveledUp = true;
    logs.push(`Level Up! Now Level ${stats.level} (+10 Max HP, +2 Strength).`);
  }

  const reward: BattleReward = {
    money: totalMoney,
    xp: totalXp,
    leveledUp,
  };

  if (Math.random() < 0.45) {
    inventory.meat += 1;
    reward.meat = 1;
  }
  if (Math.random() < 0.35) {
    inventory.ammo += 3;
    reward.ammo = 3;
  }
  if (Math.random() < 0.25) {
    inventory.bandages += 1;
    reward.bandages = 1;
  }
  if (Math.random() < (battle.areaId === 'black_market_compound' ? 0.5 : 0.22)) {
    const tier =
      battle.areaId === 'black_market_compound'
        ? 'rare'
        : battle.areaId === 'circus_grounds' || battle.areaId === 'broken_camps'
          ? 'fine'
          : 'basic';
    if (tier === 'rare') inventory.rareChests += 1;
    else if (tier === 'fine') inventory.fineChests += 1;
    else inventory.basicChests += 1;
    reward.chest = tier;
  }

  if (battle.pendingRescueTiger) {
    reward.rescueTiger = battle.pendingRescueTiger;
  } else if (battle.tigerThreatened) {
    reward.rescueTiger = generateRandomTiger({
      boostRare: battle.areaId === 'black_market_compound' || battle.areaId === 'circus_grounds',
      origin: `Rescued from ${battle.areaId.replace(/_/g, ' ')}`,
    });
  }

  const poachersDefeated = state.poachersDefeated + killed.length;
  const unlockedAreas = [...state.unlockedAreas];
  if (poachersDefeated >= 6 && !unlockedAreas.includes('black_market_compound')) {
    unlockedAreas.push('black_market_compound');
    logs.push('Intel pulled from a fallen coat unlocks the Black Market Compound!');
  }

  logs.push(`Victory! Looted +${totalMoney} Money and +${totalXp} XP.`);

  return {
    ...state,
    stats,
    inventory,
    poachersDefeated,
    unlockedAreas,
    activeBattle: {
      ...battle,
      enemies,
      log: [...battle.log, ...logs].slice(-14),
      turn: battle.turn + 1,
      phase: 'over',
      dodging: false,
      outcome: 'victory',
      rewards: reward,
      blazeJoined,
      onyxfangJoined,
    },
  };
}

/**
 * Phase 1: Execute Player (or Tiger) attack. Sets phase to 'enemy_pending' if foes remain
 * so the UI displays a clear visual pause before poachers take their turn!
 */
export function resolvePlayerBattleMove(
  state: LiodenGameState,
  moveId: BattleMoveId,
  targetEnemyId: string
): LiodenGameState {
  const battle = state.activeBattle;
  if (!battle || battle.outcome !== 'ongoing' || battle.phase !== 'player') return state;

  const living = battle.enemies.filter((e) => !e.defeated && !e.fled);
  if (living.length === 0) return state;

  const target = living.find((e) => e.id === targetEnemyId) ?? living[0];
  const stats = { ...state.stats };
  const inventory = { ...state.inventory };
  const enemies = battle.enemies.map((e) => ({ ...e }));
  const targetRef = enemies.find((e) => e.id === target.id)!;

  const logs: string[] = [];
  let dodging = false;
  let blazeJoined = battle.blazeJoined ?? false;
  let onyxfangJoined = battle.onyxfangJoined ?? false;
  const isCustom = state.player?.mode === 'custom';
  const tigerName = battle.tigerPresent?.name ?? 'Sanctuary Tigress';
  const strBonus = stats.strength + (stats.level - 1) * 2;
  const hitAccuracyBase = Math.min(96, 78 + stats.agility);
  let damageText = '';
  let isCrit = false;
  let isHeal = false;
  const attackerType = battle.activeFighter;

  switch (moveId) {
    // --- TIGER MOVES ---
    case 'tiger_pounce': {
      const dmg = Math.round(24 + strBonus * 0.9 + randInt(5, 11) + (battle.tigerPresent?.bond ?? 0) * 0.12);
      targetRef.health = Math.max(0, targetRef.health - dmg);
      targetRef.slowedTurns = 2;
      damageText = `-${dmg}!`;
      isCrit = true;
      logs.push(`${tigerName} launches through the ferns in a Sunlit Pounce, slamming ${targetRef.name} for ${dmg} damage!`);
      break;
    }
    case 'tiger_rake': {
      const dmg = Math.round(18 + strBonus * 0.75 + randInt(4, 9));
      targetRef.health = Math.max(0, targetRef.health - dmg);
      if (targetRef.health > 0) targetRef.bleedTurns = 3;
      damageText = `-${dmg} BLEED`;
      logs.push(`${tigerName} tears across ${targetRef.name} with fierce claws for ${dmg} damage (Bleeding!).`);
      break;
    }
    case 'tiger_bite': {
      const dmg = Math.round(30 + strBonus * 0.95 + randInt(4, 12));
      targetRef.health = Math.max(0, targetRef.health - dmg);
      stats.fury = Math.min(100, stats.fury + 10);
      damageText = `-${dmg} CRIT!`;
      isCrit = true;
      logs.push(`${tigerName} clamps down with a Crushing Bite for ${dmg} massive damage (+10 Fury)!`);
      break;
    }
    case 'tiger_roar': {
      const weak = enemies.filter((e) => !e.defeated && !e.fled && e.health <= e.maxHealth * 0.6);
      if (weak.length > 0 && Math.random() < 0.75) {
        weak[0].fled = true;
        damageText = 'FLED!';
        logs.push(`${tigerName} unleashes a thunderous Territory Roar! ${weak[0].name} drops his weapon and runs!`);
      } else {
        targetRef.slowedTurns = 2;
        damageText = 'SHAKEN';
        logs.push(`${tigerName}'s roar rattles the pines, shaking the poachers' aim!`);
      }
      break;
    }
    case 'tiger_guard': {
      dodging = true;
      stats.health = Math.min(stats.maxHealth, stats.health + 10);
      damageText = '+10 HP';
      isHeal = true;
      logs.push(`${tigerName} stands protectively in front of you, blocking the next strike (+10 HP).`);
      break;
    }

    // --- GUARDIAN / ONYXFANG MOVES ---
    case 'throat_slash': {
      const dmg = Math.round(strBonus * 1.45 + randInt(5, 11));
      targetRef.health = Math.max(0, targetRef.health - dmg);
      const bleedApplied = Math.random() < 0.72;
      if (bleedApplied && targetRef.health > 0) targetRef.bleedTurns = 3;
      damageText = bleedApplied ? `-${dmg} BLEED` : `-${dmg}`;
      isCrit = dmg >= 28;
      logs.push(`You strike low with a Throat Slash against ${targetRef.name} for ${dmg} damage${bleedApplied ? ' (Bleeding!)' : ''}.`);
      break;
    }
    case 'quick_stab': {
      const dmg = Math.round(strBonus * 1.05 + randInt(4, 8));
      targetRef.health = Math.max(0, targetRef.health - dmg);
      damageText = `-${dmg}`;
      logs.push(`Your blade flashes fast into ${targetRef.name} for ${dmg} damage.`);
      break;
    }
    case 'vicious_flurry': {
      let total = 0;
      const hits: number[] = [];
      for (let i = 0; i < 3; i++) {
        const h = Math.round(strBonus * 0.52 + randInt(2, 5));
        hits.push(h);
        total += h;
      }
      targetRef.health = Math.max(0, targetRef.health - total);
      damageText = `-${total}!`;
      isCrit = true;
      logs.push(`Vicious Flurry (${hits.join(' + ')} = ${total} damage) drives ${targetRef.name} back!`);
      break;
    }
    case 'hamstring': {
      const dmg = Math.round(strBonus * 0.95 + randInt(3, 6));
      targetRef.health = Math.max(0, targetRef.health - dmg);
      targetRef.slowedTurns = 3;
      damageText = `-${dmg} SLOW`;
      logs.push(`You slice across ${targetRef.name}'s tendon for ${dmg} damage—slowed!`);
      break;
    }
    case 'aimed_shot': {
      if (inventory.ammo <= 0) {
        logs.push('Click—the pistol cylinder is empty!');
        damageText = 'EMPTY';
        break;
      }
      inventory.ammo -= 1;
      if (Math.random() * 100 <= hitAccuracyBase + 10) {
        const dmg = Math.round(28 + stats.agility * 0.6 + randInt(4, 12));
        targetRef.health = Math.max(0, targetRef.health - dmg);
        damageText = `-${dmg} SHOT!`;
        isCrit = true;
        logs.push(`Your Aimed Shot echoes through the canopy—${targetRef.name} takes ${dmg} heavy damage!`);
      } else {
        damageText = 'MISS';
        logs.push(`The shot punches splintered bark inches past ${targetRef.name}.`);
      }
      break;
    }
    case 'quick_draw': {
      if (inventory.ammo <= 0) {
        logs.push('Empty cylinder! No ammo left.');
        damageText = 'EMPTY';
        break;
      }
      inventory.ammo -= 1;
      if (Math.random() * 100 <= Math.min(92, 62 + stats.speed)) {
        const dmg = Math.round(20 + stats.speed * 0.5 + randInt(2, 9));
        targetRef.health = Math.max(0, targetRef.health - dmg);
        damageText = `-${dmg}`;
        logs.push(`Quick Draw snaps from your hip—${dmg} damage to ${targetRef.name}!`);
      } else {
        damageText = 'MISS';
        logs.push('Your hurried shot skims wide across the wet dirt.');
      }
      break;
    }
    case 'tigers_wrath': {
      if (stats.fury < 30) {
        logs.push('Not enough Fury (need 30).');
        break;
      }
      stats.fury -= 30;
      const dmg = Math.round(38 + strBonus * 1.4 + randInt(6, 14));
      targetRef.health = Math.max(0, targetRef.health - dmg);
      damageText = `-${dmg} WRATH!`;
      isCrit = true;
      logs.push(`Tiger’s Wrath drops ${targetRef.name} for ${dmg} devastating damage!`);
      break;
    }
    case 'blood_for_blood': {
      if (stats.fury < 15) {
        logs.push('Not enough Fury (need 15).');
        break;
      }
      stats.fury -= 15;
      const dmg = Math.round(18 + (stats.maxHealth - stats.health) * 0.65 + strBonus * 0.7);
      targetRef.health = Math.max(0, targetRef.health - dmg);
      damageText = `-${dmg}!`;
      isCrit = true;
      logs.push(`Blood for Blood drives through ${targetRef.name} for ${dmg} furious damage!`);
      break;
    }
    case 'protect_the_pride': {
      if (stats.fury < 20) {
        logs.push('Not enough Fury (need 20).');
        break;
      }
      stats.fury -= 20;
      const boost = battle.tigerPresent || battle.tigerThreatened || battle.wildAllyTiger ? 1.75 : 1.1;
      const dmg = Math.round((20 + strBonus * 1.1) * boost);
      targetRef.health = Math.max(0, targetRef.health - dmg);
      damageText = `-${dmg}!`;
      isCrit = true;
      logs.push(`Refusing to let a single tiger fall, you strike ${targetRef.name} for ${dmg} damage!`);
      break;
    }
    case 'dodge': {
      dodging = true;
      stats.fury = Math.min(100, stats.fury + 5);
      damageText = 'EVADE';
      logs.push('You drop low and roll sideways into the ferns, ready to evade.');
      break;
    }
    case 'bandage': {
      if (inventory.bandages <= 0) {
        logs.push('You reach for a bandage—none left!');
        break;
      }
      inventory.bandages -= 1;
      stats.health = Math.min(stats.maxHealth, stats.health + 32);
      damageText = '+32 HP';
      isHeal = true;
      logs.push('You pack clean gauze tight over your cut (+32 Health).');
      break;
    }
    case 'intimidate': {
      const weaker = enemies.filter((e) => !e.defeated && !e.fled && e.health <= e.maxHealth * 0.55);
      if (weaker.length > 0 && Math.random() < 0.68) {
        weaker[0].fled = true;
        damageText = 'FLED!';
        logs.push(`${weaker[0].name} drops his weapon and flees into the dark!`);
      } else {
        damageText = 'HELD';
        logs.push('They hesitate, knuckles white, but hold their ground.');
      }
      break;
    }
  }

  // NPC assists when HP drops low
  if (isCustom && !onyxfangJoined && stats.health <= 36 && Math.random() < 0.3) {
    onyxfangJoined = true;
    const activeTarget = enemies.find((e) => !e.defeated && !e.fled && e.health > 0);
    if (activeTarget) {
      activeTarget.health = Math.max(0, activeTarget.health - 24);
      stats.health = Math.min(stats.maxHealth, stats.health + 18);
      logs.push(`Onyxfang drops from the pines! She slashes ${activeTarget.name} (24 dmg) and tosses you gauze (+18 HP).`);
    }
  }

  if (!blazeJoined && stats.health <= 32 && Math.random() < 0.25) {
    blazeJoined = true;
    const activeTarget = enemies.find((e) => !e.defeated && !e.fled && e.health > 0);
    if (activeTarget) {
      activeTarget.health = Math.max(0, activeTarget.health - 22);
      stats.health = Math.min(stats.maxHealth, stats.health + 18);
      logs.push(`Blaze charges from the treeline! He slams ${activeTarget.name} (22 dmg) and hands you gauze (+18 HP).`);
    }
  }

  // Apply bleed ticks & check defeats
  for (const e of enemies) {
    if (!e.defeated && !e.fled) {
      if (e.bleedTurns > 0 && e.health > 0) {
        const bDmg = randInt(4, 7);
        e.health = Math.max(0, e.health - bDmg);
        e.bleedTurns -= 1;
        logs.push(`${e.name} loses ${bDmg} HP from bleeding.`);
      }
      if (e.health <= 0) {
        e.defeated = true;
        logs.push(`${e.name} drops defeated on the trail.`);
        stats.fury = Math.min(100, stats.fury + 8);
      }
    }
  }

  const remaining = enemies.filter((e) => !e.defeated && !e.fled);
  if (remaining.length === 0) {
    return finalizeVictory(state, battle, enemies, stats, inventory, logs, blazeJoined, onyxfangJoined);
  }

  return {
    ...state,
    stats,
    inventory,
    activeBattle: {
      ...battle,
      enemies,
      log: [...battle.log, ...logs].slice(-14),
      phase: 'enemy_pending',
      dodging,
      blazeJoined,
      onyxfangJoined,
      lastAnimation: {
        id: Date.now(),
        attacker: attackerType,
        targetEnemyId: targetRef.id,
        damageText,
        isCrit,
        isHeal,
      },
    },
  };
}

/**
 * Phase 2: Poachers visibly take their turn!
 */
export function resolveEnemyBattleTurn(state: LiodenGameState): LiodenGameState {
  const battle = state.activeBattle;
  if (!battle || battle.outcome !== 'ongoing' || battle.phase !== 'enemy_pending') return state;

  const stats = { ...state.stats };
  const inventory = { ...state.inventory };
  const enemies = battle.enemies.map((e) => ({ ...e }));
  const remaining = enemies.filter((e) => !e.defeated && !e.fled);
  const logs: string[] = [];
  let totalDamageTaken = 0;
  const isCustom = state.player?.mode === 'custom';

  for (const e of remaining) {
    const evadeChance = battle.dodging
      ? Math.min(0.92, 0.72 + stats.speed * 0.008)
      : Math.min(0.18, Math.max(0, (stats.speed - 11) * 0.015));
    if (Math.random() < evadeChance) {
      logs.push(`Cleanly evaded ${e.name}'s ${e.weapon.toLowerCase()} swing!`);
      continue;
    }
    const rawDmg = Math.max(3, e.strength + randInt(-2, 4) - Math.floor(stats.endurance * 0.2));
    stats.health = Math.max(0, stats.health - rawDmg);
    totalDamageTaken += rawDmg;
    stats.fury = Math.min(100, stats.fury + (battle.tigerThreatened ? 10 : 6));
    logs.push(
      e.weapon === 'Rifle'
        ? `${e.name} fires—${rawDmg} damage!`
        : `${e.name} swings his ${e.weapon.toLowerCase()} for ${rawDmg} damage!`
    );
  }

  if (stats.health <= 0) {
    if (Math.random() < 0.65) {
      stats.health = 28;
      inventory.bandages += 1;
      const rescuer = isCustom && Math.random() < 0.55 ? 'onyxfang' : 'blaze';
      return {
        ...state,
        stats,
        inventory,
        activeBattle: null,
        activeEncounter: {
          id: `${rescuer}-rescue-${Date.now()}`,
          areaId: battle.areaId,
          title: 'Pulled from the Dark',
          narration:
            rescuer === 'onyxfang'
              ? 'Onyxfang dragged you clear before the poachers returned, bandaged your wounds, and kept watch by the glowing fire (+28 HP, +1 Bandage).'
              : 'Blaze found you in the wet leaves, carried you miles to safety, and stitched you shut (+28 HP, +1 Bandage).',
          type: rescuer === 'onyxfang' ? 'onyxfang_npc' : 'blaze',
          bandageGain: 1,
        },
      };
    }
    return {
      ...state,
      stats,
      inventory,
      gameOver: true,
      gameOverReason:
        'You fought until your strength gave out beneath the canopy. The pride you rescued remembers your name.',
      activeBattle: {
        ...battle,
        enemies,
        log: [...battle.log, ...logs].slice(-14),
        phase: 'over',
        outcome: 'defeat',
      },
    };
  }

  return {
    ...state,
    stats,
    inventory,
    activeBattle: {
      ...battle,
      enemies,
      log: [...battle.log, ...logs].slice(-14),
      turn: battle.turn + 1,
      phase: 'player',
      dodging: false,
      lastAnimation: {
        id: Date.now(),
        attacker: 'enemy',
        damageText: totalDamageTaken > 0 ? `-${totalDamageTaken}` : 'BLOCKED',
      },
    },
  };
}
