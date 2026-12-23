export type NaturalBaseCoat =
  | 'Classic Orange'
  | 'Golden'
  | 'White'
  | 'Red'
  | 'Black'
  | 'Snow'
  | 'Golden Tabby'
  | 'Golden Snow';

export type UnnaturalBaseCoat =
  | 'Snowfrost'
  | 'Celestial Indigo'
  | 'Jade Canopy'
  | 'Bloodmoon'
  | 'Rose Quartz'
  | 'Obsidian Eclipse';

export type BaseCoat = NaturalBaseCoat | UnnaturalBaseCoat;

export interface CoatApplicatorItem {
  id: string;
  coat: UnnaturalBaseCoat;
  name: string;
  rarity: ApparelRarity;
  subtitle: string;
  stars: number;
  swatch: string;
  stripeSwatch: string;
  description: string;
}

export type MarkingName =
  | 'Standard Stripes'
  | 'Heavy Stripes'
  | 'Soft Stripes'
  | 'Rosette'
  | 'Soft Rosette'
  | 'Shadow'
  | 'Underbelly'
  | 'Socks'
  | 'Ear Tips'
  | 'Tail Tip';

export type EyeColor = 'Gold' | 'Amber' | 'Green' | 'Blue' | 'Heterochromia';

export type TigerSex = 'Male' | 'Female';
export type TigerAge = 'Cub' | 'Young' | 'Adult';

export type ApparelSlot = 'head' | 'neck' | 'body' | 'legs' | 'atmosphere';

export type ApparelRarity = 'Common' | 'Fine' | 'Rare';

export interface ApparelItem {
  id: string;
  name: string;
  slot: ApparelSlot;
  rarity: ApparelRarity;
  color: string;
  accentColor?: string;
  description: string;
}

export interface TigerGenetics {
  baseCoat: BaseCoat;
  naturalCoat?: NaturalBaseCoat;
  markings: { name: MarkingName; opacity: number }[];
  eyeColor: EyeColor;
  heterochromiaRight?: EyeColor;
  mutation?: string | null;
}

export interface Tiger {
  id: string;
  name: string;
  sex: TigerSex;
  age: TigerAge;
  ageDays: number;
  health: number; // 0-100
  happiness: number; // 0-100
  hunger: number; // 0 (full) to 100 (starving)
  bond: number; // 0-100
  inHeat: boolean;
  heatDaysLeft: number;
  heatCooldown: number;
  pregnant: boolean;
  gestationDaysLeft: number;
  mateId?: string | null;
  mateGenetics?: TigerGenetics | null;
  genetics: TigerGenetics;
  apparel: Partial<Record<ApparelSlot, ApparelItem>>;
  origin: string;
  bornInDen?: boolean;
  parentsSummary?: string;
}

export type ExploreAreaId =
  | 'deep_forest'
  | 'poacher_trails'
  | 'broken_camps'
  | 'forest_edge'
  | 'circus_grounds'
  | 'black_market_compound';

export interface ExploreArea {
  id: ExploreAreaId;
  name: string;
  energyCost: number;
  subtitle: string;
  description: string;
  image: string;
  unlockNote?: string;
  unlockedByDefault: boolean;
}

export interface PlayerStats {
  strength: number;
  speed: number;
  agility: number;
  endurance: number;
  health: number;
  maxHealth: number;
  energy: number;
  maxEnergy: number;
  fury: number;
  xp: number;
  level: number;
}

export interface Inventory {
  ammo: number;
  bandages: number;
  meat: number;
  money: number;
  basicChests: number;
  fineChests: number;
  rareChests: number;
  heatCatalysts: number;
  mutagenCharms: number;
  apparelItems: ApparelItem[];
  coatApplicators: CoatApplicatorItem[];
}

export interface Enemy {
  id: string;
  name: string;
  weapon: 'Knife' | 'Rifle' | 'Club';
  health: number;
  maxHealth: number;
  strength: number;
  speed: number;
  bleedTurns: number;
  slowedTurns: number;
  moneyDrop: number;
  xpDrop: number;
  fled: boolean;
  defeated: boolean;
}

export interface BattleReward {
  money: number;
  xp: number;
  meat?: number;
  ammo?: number;
  bandages?: number;
  chest?: 'basic' | 'fine' | 'rare' | null;
  rescueTiger?: Tiger | null;
  leveledUp?: boolean;
}

export type HairStyle =
  | 'long_wavy'
  | 'wolf_cut'
  | 'hime_straight'
  | 'braid'
  | 'ponytail'
  | 'twin_tails'
  | 'short'
  | 'undercut'
  | 'messy_bun'
  | 'locs'
  | 'samurai_knot'
  | 'curtain_part'
  | 'shaved';

export type EyeShape = 'fierce' | 'calm' | 'sharp' | 'bright' | 'fox';

export type OutfitStyle =
  | 'leather_jacket'
  | 'ranger_cloak'
  | 'field_vest'
  | 'forest_tunic'
  | 'fur_mantle'
  | 'hunter_coat';

export type ScarStyle =
  | 'none'
  | 'brow_slash'
  | 'cheek_cut'
  | 'bridge_scar'
  | 'fang_mark';

export type AccessoryStyle =
  | 'none'
  | 'tiger_pendant'
  | 'bandana'
  | 'ear_rings'
  | 'war_paint'
  | 'hood';

export type WeaponStyle = 'dagger' | 'hatchet' | 'spear' | 'bow';

export type PortraitBackdrop = 'forest_dawn' | 'amber_dusk' | 'moon_pines' | 'hearth_fire';

export type PlayerGender = 'female' | 'male' | 'nonbinary';

export interface CustomAppearance {
  gender?: PlayerGender;
  skinTone: string;
  hairStyle: HairStyle;
  hairColor: string;
  eyeColor: string;
  eyeShape: EyeShape;
  outfitStyle: OutfitStyle;
  outfitColor: string;
  accentColor: string;
  scar: ScarStyle;
  accessory: AccessoryStyle;
  weapon: WeaponStyle;
  backdrop: PortraitBackdrop;
  stubble?: boolean;
  eyeScale?: number;
  browTilt?: number;
  blushOpacity?: number;
  hueShift?: number; // -180 to 180
  saturation?: number; // 70 to 145
  brightness?: number; // 85 to 120
  warmth?: number; // 0 to 45
  portraitFocus?: 'style' | 'hair' | 'skin';
}

export type PlayerArchetype = 'balanced' | 'bruiser' | 'stalker' | 'warden';

export type PortraitMood = 'dawn' | 'dusk' | 'moon' | 'ember' | 'clear';

export interface AllocatedStats {
  strength: number;
  speed: number;
  agility: number;
  endurance: number;
  vitality: number; // maxHealth = 40 + vitality * 6
}

export interface PlayerCharacter {
  mode: 'onyxfang' | 'custom';
  gender?: PlayerGender;
  name: string;
  title: string;
  pronouns: string;
  bio: string;
  archetype: PlayerArchetype;
  allocatedStats?: AllocatedStats;
  portraitSrc?: string;
  portraitMood?: PortraitMood;
  appearance?: CustomAppearance;
}

export type TigerTemperament = 'Skittish' | 'Wary' | 'Fierce' | 'Injured' | 'Gentle' | 'Proud';

export interface TamingState {
  tiger: Tiger;
  temperament: TigerTemperament;
  trust: number; // 0-100
  patience: number; // turns left before tiger bolts
  maxPatience: number;
  lastReaction: string;
  outcome: 'ongoing' | 'tamed' | 'fled';
}

export type ActiveFighterMode = 'guardian' | 'tiger';

export interface BattleAnimationEvent {
  id: number;
  attacker: 'guardian' | 'tiger' | 'enemy';
  targetEnemyId?: string;
  damageText: string;
  isCrit?: boolean;
  isHeal?: boolean;
}

export interface BattleState {
  areaId: ExploreAreaId;
  enemies: Enemy[];
  log: string[];
  turn: number;
  phase: 'player' | 'enemy_pending' | 'over';
  activeFighter: ActiveFighterMode;
  lastAnimation?: BattleAnimationEvent | null;
  dodging: boolean;
  tigerPresent: Tiger | null;
  wildAllyTiger?: boolean;
  tigerThreatened: boolean;
  pendingRescueTiger: Tiger | null;
  outcome: 'ongoing' | 'victory' | 'fled' | 'defeat';
  rewards?: BattleReward;
  blazeJoined?: boolean;
  onyxfangJoined?: boolean;
}

export interface EncounterChoice {
  id: string;
  label: string;
  effect: string;
  hint?: string;
}

export interface ActiveEncounter {
  id: string;
  areaId: ExploreAreaId;
  title: string;
  narration: string;
  type: 'tiger_rescue' | 'loot' | 'peaceful' | 'blaze' | 'onyxfang_npc' | 'choice_event' | 'unlock';
  sceneImage?: string;
  storyArcId?: string;
  storyStep?: number;
  tiger?: Tiger;
  taming?: TamingState;
  moneyGain?: number;
  meatGain?: number;
  ammoGain?: number;
  bandageGain?: number;
  chestGain?: { tier: 'basic' | 'fine' | 'rare'; count: number };
  furyGain?: number;
  healthChange?: number;
  xpGain?: number;
  unlockedArea?: ExploreAreaId;
  resolved?: boolean;
  choices?: EncounterChoice[];
}

export interface ShopItem {
  id:
    | 'basic_chest'
    | 'fine_chest'
    | 'rare_chest'
    | 'fresh_meat'
    | 'meat_bundle'
    | 'medical_supplies'
    | 'pistol_ammo';
  name: string;
  price: number;
  description: string;
  category: 'Chests' | 'Supplies';
}

export interface ChestOpenResult {
  tier: 'basic' | 'fine' | 'rare';
  apparel: ApparelItem[];
  coatApplicators?: CoatApplicatorItem[];
  bonusItem?: string;
}

export interface MorningSummary {
  day: number;
  events: string[];
  births: { motherName: string; cubs: Tiger[]; summary: string }[];
}

export type ActiveTab = 'explore' | 'den' | 'shop' | 'inventory';

export interface LiodenGameState {
  started: boolean;
  player: PlayerCharacter;
  day: number;
  location: ExploreAreaId;
  stats: PlayerStats;
  inventory: Inventory;
  den: Tiger[];
  companionTigerId: string | null;
  unlockedAreas: ExploreAreaId[];
  poachersDefeated: number;
  tigersRescuedTotal: number;
  activeBattle: BattleState | null;
  activeEncounter: ActiveEncounter | null;
  storyProgress?: Partial<Record<ExploreAreaId, number>>;
  exploreStepsInArea?: Partial<Record<ExploreAreaId, number>>;
  exploreFeed?: string[];
  morningSummary: MorningSummary | null;
  lastChestResult: ChestOpenResult | null;
  statusMessage: string | null;
  totalExploreCount: number;
  gameOver: boolean;
  gameOverReason?: string;
  logHistory: string[];
}
