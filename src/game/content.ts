import type {
  ApparelItem,
  ExploreArea,
  ExploreAreaId,
  LiodenGameState,
  ShopItem,
} from '../types/lioden';

export const TITLE_KEY_ART = '/src/assets/images/forest_menu_hero_1797983085903.jpg';
export const ONYXFANG_PORTRAIT = '/src/assets/images/onyxfang_anime_portrait_1797983083215.jpg';
export const ONYXFANG_FULLBODY = '/src/assets/images/onyxfang_anime_portrait_1797983083215.jpg';
export const BLAZE_PORTRAIT = '/src/assets/images/blaze_anime_portrait_1797983083789.jpg';
export const DEN_ART = '/src/assets/images/forest_menu_hero_1797983085903.jpg';

export const BATTLE_SCENES = {
  guardianForest: '/src/assets/images/battle_onyxfang_scene_1797983505916.jpg',
  tigerForest: '/src/assets/images/battle_tiger_scene_1797983504761.jpg',
  campClash: '/src/assets/images/battle_camp_scene_1797983529004.jpg',
};

import type { CoatApplicatorItem, UnnaturalBaseCoat } from '../types/lioden';

export const REALISTIC_TIGER_IMAGES: Record<
  import('../types/lioden').BaseCoat,
  { src: string; filter: string; tint?: string }
> = {
  'Classic Orange': { src: '/src/assets/images/tiger_realistic_classic_1797983501625.jpg', filter: 'none' },
  Golden: { src: '/src/assets/images/tiger_realistic_golden_1797983502619.jpg', filter: 'none' },
  'Golden Tabby': { src: '/src/assets/images/tiger_realistic_golden_1797983502619.jpg', filter: 'saturate(1.12) brightness(1.04)' },
  White: { src: '/src/assets/images/tiger_realistic_white_1797983502403.jpg', filter: 'none' },
  Snow: { src: '/src/assets/images/tiger_realistic_white_1797983502403.jpg', filter: 'brightness(1.08) saturate(0.75)' },
  'Golden Snow': { src: '/src/assets/images/tiger_realistic_white_1797983502403.jpg', filter: 'sepia(0.28) saturate(1.15) brightness(1.04)' },
  Red: { src: '/src/assets/images/tiger_realistic_red_1797983525834.jpg', filter: 'none' },
  Black: { src: '/src/assets/images/tiger_realistic_melanistic_1797983503990.jpg', filter: 'none' },
  // Unnatural Chest-Only Coat Applicators
  Snowfrost: {
    src: '/src/assets/images/tiger_realistic_white_1797983502403.jpg',
    filter: 'hue-rotate(175deg) saturate(1.55) brightness(1.04)',
    tint: 'rgba(116, 178, 232, 0.16)',
  },
  'Celestial Indigo': {
    src: '/src/assets/images/tiger_realistic_white_1797983502403.jpg',
    filter: 'hue-rotate(218deg) saturate(1.75) contrast(1.12) brightness(0.9)',
    tint: 'rgba(78, 70, 175, 0.24)',
  },
  'Jade Canopy': {
    src: '/src/assets/images/tiger_realistic_golden_1797983502619.jpg',
    filter: 'hue-rotate(84deg) saturate(1.35) brightness(0.98)',
    tint: 'rgba(74, 152, 92, 0.18)',
  },
  Bloodmoon: {
    src: '/src/assets/images/tiger_realistic_red_1797983525834.jpg',
    filter: 'saturate(1.55) contrast(1.16) hue-rotate(-14deg)',
    tint: 'rgba(170, 32, 32, 0.2)',
  },
  'Rose Quartz': {
    src: '/src/assets/images/tiger_realistic_white_1797983502403.jpg',
    filter: 'sepia(0.35) hue-rotate(295deg) saturate(1.55) brightness(1.02)',
    tint: 'rgba(224, 134, 172, 0.18)',
  },
  'Obsidian Eclipse': {
    src: '/src/assets/images/tiger_realistic_melanistic_1797983503990.jpg',
    filter: 'contrast(1.14) saturate(1.35) hue-rotate(235deg)',
    tint: 'rgba(104, 68, 168, 0.22)',
  },
};

export const COAT_APPLICATOR_POOL: Omit<CoatApplicatorItem, 'id'>[] = [
  {
    coat: 'Jade Canopy',
    name: 'Jade Canopy Applicator',
    rarity: 'Fine',
    subtitle: 'Emerald & Sunlit Moss',
    stars: 4,
    swatch: '#5F9A66',
    stripeSwatch: '#1F3A26',
    description: 'Infuses a tiger’s pelt with shimmering jade-green canopy tones.',
  },
  {
    coat: 'Rose Quartz',
    name: 'Rose Quartz Applicator',
    rarity: 'Fine',
    subtitle: 'Blossom Rose & Cream',
    stars: 4,
    swatch: '#DF94AF',
    stripeSwatch: '#5C2C43',
    description: 'Soft rose-petal sheen unlocked from forest chests.',
  },
  {
    coat: 'Snowfrost',
    name: 'Snowfrost Coat Applicator',
    rarity: 'Rare',
    subtitle: 'Cool & Pale Glacier',
    stars: 5,
    swatch: '#93BEE0',
    stripeSwatch: '#274363',
    description: 'Transforms the tiger into an icy frost-blue unnatural coat.',
  },
  {
    coat: 'Celestial Indigo',
    name: 'Celestial Indigo Applicator',
    rarity: 'Rare',
    subtitle: 'Starlit Violet & Silver',
    stars: 5,
    swatch: '#6F72C9',
    stripeSwatch: '#1B1B46',
    description: 'Bestows a twilight indigo pelt dusted with silver highlights.',
  },
  {
    coat: 'Bloodmoon',
    name: 'Bloodmoon Coat Applicator',
    rarity: 'Rare',
    subtitle: 'Crimson Ember & Ash',
    stars: 5,
    swatch: '#B9342D',
    stripeSwatch: '#240B0B',
    description: 'Vibrant crimson fur forged under a scarlet eclipse.',
  },
  {
    coat: 'Obsidian Eclipse',
    name: 'Obsidian Eclipse Applicator',
    rarity: 'Rare',
    subtitle: 'Midnight Velvet & Gold',
    stars: 5,
    swatch: '#3E3254',
    stripeSwatch: '#D4AA4C',
    description: 'Deep midnight-violet coat rimmed with antique gold stripes.',
  },
];

export const UNNATURAL_COATS: UnnaturalBaseCoat[] = COAT_APPLICATOR_POOL.map((c) => c.coat);

export interface AnimeCharacterPreset {
  id: string;
  label: string;
  defaultName: string;
  defaultPronouns: string;
  defaultTitle: string;
  defaultArchetype: import('../types/lioden').PlayerArchetype;
  src: string;
  tags: string[];
  summary: string;
}

export const ANIME_CHARACTER_PRESETS: AnimeCharacterPreset[] = [
  {
    id: 'silver_warden',
    label: 'Silver Cloak',
    defaultName: 'Freya',
    defaultPronouns: 'she/her',
    defaultTitle: 'Forest Guardian',
    defaultArchetype: 'warden',
    src: '/src/assets/images/anime_hero_silver_female_1797983288491.jpg',
    tags: ['silver', 'white', 'braid', 'emerald', 'green eye', 'scar', 'cheek', 'cloak', 'hood', 'woman', 'female', 'girl'],
    summary: 'Silver braid, emerald eyes, hooded moss cloak.',
  },
  {
    id: 'gold_tracker',
    label: 'Locs & Blade',
    defaultName: 'Zara',
    defaultPronouns: 'she/her',
    defaultTitle: 'Trail Tracker',
    defaultArchetype: 'stalker',
    src: '/src/assets/images/anime_hero_ebony_female_1797983288275.jpg',
    tags: ['dark skin', 'black woman', 'locs', 'dread', 'gold', 'amber', 'hoop', 'earring', 'vest', 'dagger', 'blade', 'woman', 'female', 'girl'],
    summary: 'Gold-beaded locs, amber eyes, field vest & dagger.',
  },
  {
    id: 'blue_archer',
    label: 'Shadow Archer',
    defaultName: 'Kael',
    defaultPronouns: 'he/him',
    defaultTitle: 'Ridge Scout',
    defaultArchetype: 'stalker',
    src: '/src/assets/images/anime_hero_dark_male_1797983290212.jpg',
    tags: ['black hair', 'dark hair', 'blue eye', 'fur', 'coat', 'bow', 'archer', 'nose', 'bridge', 'scar', 'man', 'male', 'boy'],
    summary: 'Jet-black hair, sky-blue eyes, fur coat & bow.',
  },
  {
    id: 'golden_scout',
    label: 'Sunlit Scout',
    defaultName: 'Rowan',
    defaultPronouns: 'they/them',
    defaultTitle: 'Glade Scout',
    defaultArchetype: 'balanced',
    src: '/src/assets/images/anime_hero_blonde_nonbinary_1797983291169.jpg',
    tags: ['blonde', 'gold hair', 'undercut', 'hazel', 'green eye', 'bandana', 'red scarf', 'leather', 'jacket', 'nonbinary', 'androgynous', 'they'],
    summary: 'Blonde undercut, hazel eyes, crimson bandana.',
  },
  {
    id: 'auburn_brawler',
    label: 'Fang Protector',
    defaultName: 'Ronan',
    defaultPronouns: 'he/him',
    defaultTitle: 'Den Champion',
    defaultArchetype: 'bruiser',
    src: '/src/assets/images/anime_hero_crimson_male_1797983289087.jpg',
    tags: ['auburn', 'red hair', 'brown hair', 'ponytail', 'bronze', 'tan', 'brow', 'scar', 'fang', 'necklace', 'vest', 'strong', 'man', 'male', 'boy'],
    summary: 'Auburn ponytail, amber eyes, fang necklace.',
  },
  {
    id: 'flower_keeper',
    label: 'Blossom Warden',
    defaultName: 'Yuki',
    defaultPronouns: 'she/her',
    defaultTitle: 'Sanctuary Keeper',
    defaultArchetype: 'warden',
    src: '/src/assets/images/anime_hero_violet_female_1797983292011.jpg',
    tags: ['purple', 'plum', 'black hair', 'long', 'flower', 'marigold', 'yellow eye', 'gold eye', 'spear', 'cloak', 'gentle', 'mystic', 'woman', 'female', 'girl'],
    summary: 'Dark flowing hair, marigold flowers & spear.',
  },
];

export const PORTRAIT_MOOD_FILTERS: Record<
  import('../types/lioden').PortraitMood,
  { label: string; filter: string }
> = {
  clear: { label: 'Natural', filter: 'none' },
  dawn: { label: 'Morning Sun', filter: 'brightness(1.06) saturate(1.08) sepia(0.08)' },
  dusk: { label: 'Golden Dusk', filter: 'sepia(0.24) saturate(1.22) hue-rotate(-8deg)' },
  moon: { label: 'Moonlit Mist', filter: 'brightness(0.95) saturate(0.82) hue-rotate(18deg)' },
  ember: { label: 'Warm Hearth', filter: 'contrast(1.06) saturate(1.18) sepia(0.16)' },
};

export const EXPLORE_AREAS: Record<ExploreAreaId, ExploreArea> = {
  deep_forest: {
    id: 'deep_forest',
    name: 'Deep Forest',
    energyCost: 2,
    subtitle: 'Tiger Sanctuary · Lower Poacher Density',
    description:
      'Green twilight under ancient canopy. Cool wet earth, fern trails, peaceful tiger sightings, and wounded strays hiding from snares.',
    image: '/src/assets/images/loc_deep_forest_1797975341386.jpg',
    unlockedByDefault: true,
  },
  poacher_trails: {
    id: 'poacher_trails',
    name: 'Poacher Trails',
    energyCost: 3,
    subtitle: 'Heavy Boots · Frequent Fights, Money & Fury',
    description:
      'Mud churned deep with boot prints, copper smell on the wind, and armed patrols moving traps along the ridge.',
    image: '/src/assets/images/loc_poacher_camp_1797975341166.jpg',
    unlockedByDefault: true,
  },
  broken_camps: {
    id: 'broken_camps',
    name: 'Broken Camps',
    energyCost: 3,
    subtitle: 'Abandoned Fires · Chests, Cages & Ambushes',
    description:
      'Torn canvas tarps, iron cages half-buried in leaves, smoldering fire pits, and left-behind lockboxes guarded by desperate stragglers.',
    image: '/src/assets/images/loc_open_graves_1797978819818.jpg',
    unlockedByDefault: true,
  },
  forest_edge: {
    id: 'forest_edge',
    name: 'Forest Edge',
    energyCost: 3,
    subtitle: 'Brokers & Sellers · High Risk, High Payout',
    description:
      'Where cracked pavement meets dark pine roots. Loud buyers negotiate beneath sodium lights—recognition comes fast here.',
    image: '/src/assets/images/loc_town_edge_1797978821388.jpg',
    unlockedByDefault: true,
  },
  circus_grounds: {
    id: 'circus_grounds',
    name: 'Circus Grounds',
    energyCost: 4,
    subtitle: 'Backstage Cages · Rare Rescues',
    description:
      'Bright striped tents masking cramped rusted boxes behind the curtain. Starved big cats pace in the dark while crowds applaud out front.',
    image: '/src/assets/images/loc_circus_grounds_1797975343170.jpg',
    unlockedByDefault: false,
    unlockNote: 'Unlocks after rescuing 2 tigers or reaching Day 3',
  },
  black_market_compound: {
    id: 'black_market_compound',
    name: 'Black Market Compound',
    energyCost: 4,
    subtitle: 'Walled Stronghold · Late-Game Hunts & Rare Chests',
    description:
      'Watchtowers, razor wire, blazing floodlights, and rows of steel cages packed for illegal auction. Biggest bounties—and deadliest fights.',
    image: '/src/assets/images/loc_boss_compound_1797975343440.jpg',
    unlockedByDefault: false,
    unlockNote: 'Unlocks after defeating 6 poachers or reaching Day 5',
  },
};

export const EXPLORE_ORDER: ExploreAreaId[] = [
  'deep_forest',
  'poacher_trails',
  'broken_camps',
  'forest_edge',
  'circus_grounds',
  'black_market_compound',
];

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: 'basic_chest',
    name: 'Basic Chest',
    price: 40,
    description: 'Common apparel & decor for your tigers (1–2 items).',
    category: 'Chests',
  },
  {
    id: 'fine_chest',
    name: 'Fine Chest',
    price: 90,
    description: 'Better collars, wraps, bone jewelry & rare chance (2 items).',
    category: 'Chests',
  },
  {
    id: 'rare_chest',
    name: 'Rare Chest',
    price: 180,
    description: 'High-quality armor, atmosphere effects & chance of genetic items (2–3 items).',
    category: 'Chests',
  },
  {
    id: 'fresh_meat',
    name: 'Fresh Meat (1)',
    price: 15,
    description: 'Feeds one tiger to raise Happiness and restore Health.',
    category: 'Supplies',
  },
  {
    id: 'meat_bundle',
    name: 'Meat Bundle (5)',
    price: 60,
    description: 'Discount bundle of 5 portions of fresh meat for your pride.',
    category: 'Supplies',
  },
  {
    id: 'medical_supplies',
    name: 'Medical Supplies',
    price: 50,
    description: 'Clean gauze & stitches: adds 3 Basic Bandages.',
    category: 'Supplies',
  },
  {
    id: 'pistol_ammo',
    name: 'Pistol Ammo (6 rounds)',
    price: 35,
    description: 'Full cylinder reload for your sidearm.',
    category: 'Supplies',
  },
];

export const APPAREL_POOL: ApparelItem[] = [
  // Common Collars, Flowers, Scarves, Wraps
  {
    id: 'paw-leather-collar',
    name: 'Leather Paw Collar',
    slot: 'neck',
    rarity: 'Common',
    color: '#6E4528',
    accentColor: '#E5B94C',
    description: 'Supple stitched collar stamped with a brass paw tag.',
  },
  {
    id: 'rope-collar',
    name: 'Braided Rope Collar',
    slot: 'neck',
    rarity: 'Common',
    color: '#9C7A54',
    description: 'Simple hemp cord knotted neatly with wood beads.',
  },
  {
    id: 'crimson-scarf',
    name: 'Worn Crimson Scarf',
    slot: 'neck',
    rarity: 'Common',
    color: '#9F2F2A',
    description: 'Soft dyed cloth that catches the wind.',
  },
  {
    id: 'linen-leg-wraps',
    name: 'Linen Leg Wraps',
    slot: 'legs',
    rarity: 'Common',
    color: '#D7CEBE',
    description: 'Clean protective wraps around the front paws.',
  },
  {
    id: 'marigold-crown',
    name: 'Sunlit Marigold Flowers',
    slot: 'head',
    rarity: 'Common',
    color: '#F59E28',
    accentColor: '#5B7A4A',
    description: 'Bright orange petals tucked gently behind the ear.',
  },
  {
    id: 'jasmine-blossoms',
    name: 'White Jasmine Blossoms',
    slot: 'head',
    rarity: 'Common',
    color: '#F7F4E8',
    accentColor: '#698D4F',
    description: 'Fresh ivory forest blossoms braided above the brow.',
  },
  {
    id: 'forest-knit-scarf',
    name: 'Forest Moss Scarf',
    slot: 'body',
    rarity: 'Common',
    color: '#466939',
    accentColor: '#769857',
    description: 'Soft woven moss-green scarf with fringed ends.',
  },
  {
    id: 'moss-fern-wrap',
    name: 'Fern & Vine Wrap',
    slot: 'body',
    rarity: 'Common',
    color: '#4B6B46',
    description: 'Supple forest vines draped across the shoulders.',
  },
  {
    id: 'leather-wrist-bands',
    name: 'Oiled Leather Wraps',
    slot: 'legs',
    rarity: 'Common',
    color: '#4B3626',
    description: 'Sturdy straps cut from salvaged camp leather.',
  },

  // Fine
  {
    id: 'jade-pendant-collar',
    name: 'Emerald Gem Collar',
    slot: 'neck',
    rarity: 'Fine',
    color: '#2F663C',
    accentColor: '#4ADE80',
    description: 'Forest-green leather collar cradling a glowing jade cabochon.',
  },
  {
    id: 'lavender-sprigs',
    name: 'Wild Lavender Sprigs',
    slot: 'head',
    rarity: 'Fine',
    color: '#9174C2',
    accentColor: '#5D7D47',
    description: 'Fragrant violet mountain flowers woven gently along the crown.',
  },
  {
    id: 'ivory-fringed-scarf',
    name: 'Ivory Silk Scarf',
    slot: 'body',
    rarity: 'Fine',
    color: '#EFE5CA',
    accentColor: '#C8A349',
    description: 'Warm cream silk edged with delicate gold tassels.',
  },
  {
    id: 'bone-necklace',
    name: 'Carved Bone Jewelry',
    slot: 'neck',
    rarity: 'Fine',
    color: '#EAE3D2',
    accentColor: '#2E251F',
    description: 'Smooth ivory teeth strung on dark sinew.',
  },
  {
    id: 'amber-silk-scarf',
    name: 'Amber Gold Scarf',
    slot: 'body',
    rarity: 'Fine',
    color: '#D97B29',
    accentColor: '#F5C438',
    description: 'Warm ochre woven wrap salvaged from a trader’s chest.',
  },
  {
    id: 'silver-ear-ring',
    name: 'Tarnished Feather Headdress',
    slot: 'head',
    rarity: 'Fine',
    color: '#C7CFD4',
    accentColor: '#7A331C',
    description: 'Crow and hawk feathers resting across the brow.',
  },
  {
    id: 'iron-stud-collar',
    name: 'Studded Black Collar',
    slot: 'neck',
    rarity: 'Fine',
    color: '#202127',
    accentColor: '#9AA0A6',
    description: 'Matte leather lined with dull iron rivets.',
  },
  {
    id: 'red-cloth-harness',
    name: 'Battle Cloth Wrap',
    slot: 'body',
    rarity: 'Fine',
    color: '#7E2424',
    accentColor: '#E8D8BA',
    description: 'Tight woven warrior cloth layered across the flanks.',
  },
  {
    id: 'firefly-mist',
    name: 'Dusk Firefly Glow',
    slot: 'atmosphere',
    rarity: 'Fine',
    color: '#F5C438',
    description: 'Warm drifting specks of twilight light around the tiger.',
  },

  // Rare
  {
    id: 'onyx-shoulder-armor',
    name: 'Onyx Plate Armor',
    slot: 'body',
    rarity: 'Rare',
    color: '#1C1D22',
    accentColor: '#EA6B2E',
    description: 'Forged dark steel shoulder plates etched with claw marks.',
  },
  {
    id: 'golden-crown',
    name: 'Sovereign Bone Crown',
    slot: 'head',
    rarity: 'Rare',
    color: '#EAB308',
    accentColor: '#F4F3EF',
    description: 'Gilded circlet crowned with curved antler tips.',
  },
  {
    id: 'ember-sparks',
    name: 'Ember Ash Aura',
    slot: 'atmosphere',
    rarity: 'Rare',
    color: '#EA6B2E',
    description: 'Glowing floating embers drifting off the coat.',
  },
  {
    id: 'moon-mist',
    name: 'Moonlit Forest Mist',
    slot: 'atmosphere',
    rarity: 'Rare',
    color: '#93C5FD',
    description: 'Silver twilight fog curling low around the paws.',
  },
  {
    id: 'gilded-war-collar',
    name: 'Gilded Fang Collar',
    slot: 'neck',
    rarity: 'Rare',
    color: '#B45309',
    accentColor: '#FDE68A',
    description: 'Heavy dark leather bound with gold-rimmed fang charms.',
  },
  {
    id: 'shadow-leg-guards',
    name: 'Ironclaw Leg Guards',
    slot: 'legs',
    rarity: 'Rare',
    color: '#27272F',
    accentColor: '#F5B731',
    description: 'Articulated dark bracers forged for fearless pride guardians.',
  },
];

export const OPENING_TEXT = `Dawn light filters through the trees.
You stand at the entrance of your hidden Den. It is still empty, waiting for the tigers you will save.

Dagger rests against your thigh.
Energy: 20/20
Money: 0
Meat: 2

Where do you want to explore?`;

export const ONYXFANG_PLAYER: import('../types/lioden').PlayerCharacter = {
  mode: 'onyxfang',
  gender: 'female',
  name: 'Onyxfang',
  title: 'Protector of the Tigers',
  pronouns: 'she/her',
  bio: 'Scarred and relentless toward poachers, soft-voiced only with the tigers she shelters.',
  archetype: 'balanced',
};

export const STAT_BASE_VALUE = 8;
export const STAT_MAX_VALUE = 20;
export const STAT_POINT_POOL = 20;

export function vitalityToMaxHealth(vitality: number): number {
  return 40 + vitality * 6;
}

export const ARCHETYPE_STATS: Record<
  import('../types/lioden').PlayerArchetype,
  {
    label: string;
    summary: string;
    strength: number;
    speed: number;
    agility: number;
    endurance: number;
    vitality: number;
    maxHealth: number;
  }
> = {
  balanced: {
    label: 'Trail Guardian',
    summary: 'Well-rounded fighter and tracker.',
    strength: 12,
    speed: 13,
    agility: 13,
    endurance: 12,
    vitality: 10,
    maxHealth: 100,
  },
  bruiser: {
    label: 'Fierce Bruiser',
    summary: 'Heavy strikes and thicker skin.',
    strength: 16,
    speed: 10,
    agility: 10,
    endurance: 12,
    vitality: 12,
    maxHealth: 112,
  },
  stalker: {
    label: 'Silent Stalker',
    summary: 'Fast dodges and sharp aim.',
    strength: 11,
    speed: 16,
    agility: 16,
    endurance: 8,
    vitality: 9,
    maxHealth: 94,
  },
  warden: {
    label: 'Den Warden',
    summary: 'High stamina built to endure ambushes.',
    strength: 11,
    speed: 11,
    agility: 11,
    endurance: 14,
    vitality: 13,
    maxHealth: 118,
  },
};

export const DEFAULT_CUSTOM_APPEARANCE: import('../types/lioden').CustomAppearance = {
  gender: 'female',
  skinTone: '#E0B896',
  hairStyle: 'long_wavy',
  hairColor: '#8C4A27',
  eyeColor: '#C96828',
  eyeShape: 'fierce',
  outfitStyle: 'leather_jacket',
  outfitColor: '#23201D',
  accentColor: '#B8742E',
  scar: 'none',
  accessory: 'tiger_pendant',
  weapon: 'dagger',
  backdrop: 'forest_dawn',
  stubble: false,
  eyeScale: 1,
  browTilt: 0,
  blushOpacity: 0.24,
};

export const ONYXFANG_BASE_APPEARANCE: import('../types/lioden').CustomAppearance = {
  gender: 'female',
  skinTone: '#F1D4BA',
  hairStyle: 'long_wavy',
  hairColor: '#B84418',
  eyeColor: '#9E3118',
  eyeShape: 'fierce',
  outfitStyle: 'leather_jacket',
  outfitColor: '#23201D',
  accentColor: '#6B5939',
  scar: 'none',
  accessory: 'none',
  weapon: 'dagger',
  backdrop: 'forest_dawn',
  stubble: false,
  eyeScale: 1,
  browTilt: -0.5,
  blushOpacity: 0.26,
};

export const INITIAL_LIODEN_STATE: LiodenGameState = {
  started: false,
  player: ONYXFANG_PLAYER,
  day: 1,
  location: 'deep_forest',
  stats: {
    strength: 12,
    speed: 14,
    agility: 15,
    endurance: 11,
    health: 100,
    maxHealth: 100,
    energy: 20,
    maxEnergy: 20,
    fury: 0,
    xp: 0,
    level: 1,
  },
  inventory: {
    ammo: 6,
    bandages: 3,
    meat: 2,
    money: 0,
    basicChests: 0,
    fineChests: 0,
    rareChests: 0,
    heatCatalysts: 0,
    mutagenCharms: 0,
    apparelItems: [],
    coatApplicators: [],
  },
  den: [],
  companionTigerId: null,
  unlockedAreas: ['deep_forest', 'poacher_trails', 'broken_camps', 'forest_edge'],
  poachersDefeated: 0,
  tigersRescuedTotal: 0,
  activeBattle: null,
  activeEncounter: null,
  morningSummary: null,
  lastChestResult: null,
  statusMessage: null,
  totalExploreCount: 0,
  gameOver: false,
  logHistory: [OPENING_TEXT],
};
