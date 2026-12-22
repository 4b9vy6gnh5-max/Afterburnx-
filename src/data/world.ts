import type { CastMember, GameState, LocationId, WorldLocation } from '../types/game';

export const TITLE_KEY_ART = '/src/assets/images/title_key_art_1797975340493.jpg';
export const DUO_KEY_ART = '/src/assets/images/duo_hero_scene_1797975484882.jpg';

export const CAST_MEMBERS: Record<'onyxfang' | 'blaze' | 'iris' | 'boss', CastMember> = {
  onyxfang: {
    id: 'onyxfang',
    name: 'Onyxfang',
    role: 'Player · Protector of the Tigers',
    portrait: '/src/assets/images/onyxfang_closeup_1797975486642.jpg',
    secondaryPortrait: '/src/assets/images/onyxfang_fullbody_1797975484474.jpg',
    appearance:
      'Tanish skin, vertical scar across her eye, long dark ginger hair with a loose strand in her face, orange eyes, black jacket, black combat shorts, dagger strap on thigh, black combat boots.',
    bio: 'Lean, heavily scarred, and relentless. Every tiger death is a catastrophe she answers with cold precision and her thigh-strapped dagger. Pain is background noise until her body gives out.',
  },
  blaze: {
    id: 'blaze',
    name: 'Blaze',
    role: 'Forest-Edge Caretaker · Slow-Burn Ally',
    portrait: '/src/assets/images/blaze_portrait_1797975487624.jpg',
    secondaryPortrait: '/src/assets/images/blaze_dynamic_1797975487911.jpg',
    appearance:
      'Warm tan skin, yellow eyes, messy short brown hair, understated dark matte jacket.',
    bio: 'Quiet, muscular, and older than Onyxfang. He finds her when she is nearly gone, stitches her wounds by fireplace light, and worries openly. His house at the forest edge is her only real refuge.',
  },
  iris: {
    id: 'iris',
    name: 'Iris',
    role: 'Tracker & Hunter · Fierce Ally',
    portrait: '/src/assets/images/iris_portrait_1797978820036.jpg',
    appearance:
      'Weathered olive skin, sharp gray-green eyes, dark brown hair in a messy low braid, faded green waxed field jacket.',
    bio: 'Hard-eyed, blunt, and just as willing to kill poachers as Onyxfang. After the capture ordeal, she hauls Onyxfang out of the dark, tightens tourniquets, and returns carrying whole game over her shoulders.',
  },
  boss: {
    id: 'boss',
    name: 'The Boss',
    role: 'Syndicate Leader · Primary Target',
    portrait: '/src/assets/images/boss_portrait_1797978818823.jpg',
    appearance:
      'Late 40s, cold narrow eyes, slicked-back graying hair, dark tailored wool trench coat over a black turtleneck.',
    bio: 'Cruel, calculating mastermind behind the fortified market compound. Trades living tigers in cages, runs interrogation equipment, and smirks right up until the blade finds his throat.',
  },
};

export const WORLD_LOCATIONS: Record<LocationId, WorldLocation> = {
  deep_forest: {
    id: 'deep_forest',
    name: 'The Deep Forest',
    shortName: 'Deep Forest',
    subtitle: 'Tiger Kingdom · Sacred Ground',
    description:
      'Dense ancient canopy turning daylight into green twilight. Wet earth, heavy tiger tracks, distant rolling roars. The forest protects Onyxfang and watches trespassers.',
    image: '/src/assets/images/loc_deep_forest_1797975341386.jpg',
    mapX: 46,
    mapY: 48,
    connectedTo: ['poacher_camp', 'blaze_house', 'open_graves', 'circus_grounds', 'boss_compound'],
  },
  poacher_camp: {
    id: 'poacher_camp',
    name: 'Poacher Camps',
    shortName: 'Poacher Camps',
    subtitle: 'Scattered Clearings · Active Threat',
    description:
      'Crude clearings hacked from the trees. Metal and wood cages, smoldering fires, cigarette butts, and boot prints leading into the undergrowth. Camps fall and new ones rise elsewhere.',
    image: '/src/assets/images/loc_poacher_camp_1797975341166.jpg',
    mapX: 72,
    mapY: 28,
    connectedTo: ['deep_forest', 'boss_compound', 'open_graves'],
  },
  circus_grounds: {
    id: 'circus_grounds',
    name: 'The Circus Grounds',
    shortName: 'Circus Grounds',
    subtitle: 'Forest Edge · Caged Backstage',
    description:
      'A bright scar of cheap lights and striped canvas. Behind the painted front sits a cramped backstage of iron cages where starved big cats pace in the dark.',
    image: '/src/assets/images/loc_circus_grounds_1797975343170.jpg',
    mapX: 20,
    mapY: 70,
    connectedTo: ['deep_forest', 'town_edge'],
  },
  town_edge: {
    id: 'town_edge',
    name: 'The Town Edge',
    shortName: 'Town Edge',
    subtitle: 'Concrete Border · Rumors & Brokers',
    description:
      'Cracked concrete, sodium streetlights, and shuttered alleys where the ancient treeline ends abruptly. Street brokers boast loudly about tiger buyers and prices.',
    image: '/src/assets/images/loc_town_edge_1797978821388.jpg',
    mapX: 16,
    mapY: 32,
    connectedTo: ['circus_grounds', 'blaze_house', 'deep_forest'],
  },
  blaze_house: {
    id: 'blaze_house',
    name: 'Blaze’s House',
    shortName: 'Blaze’s House',
    subtitle: 'Recovery Hub · Warm Sanctuary',
    description:
      'A solid timber house tucked at the forest edge. Fireplace heat, clean bandages, stitched sheets, and Blaze waiting up with quiet worry.',
    image: '/src/assets/images/loc_blaze_house_1797975343009.jpg',
    mapX: 34,
    mapY: 22,
    connectedTo: ['deep_forest', 'town_edge', 'open_graves'],
  },
  boss_compound: {
    id: 'boss_compound',
    name: 'Fortified Market Compound',
    shortName: 'Boss Compound',
    subtitle: 'Walled Stronghold · Syndicate Heart',
    description:
      'Watchtowers, razor wire, floodlights, and rows of iron cages lined up like a market. Buyers negotiate over living tigers while armed guards patrol the catwalks.',
    image: '/src/assets/images/loc_boss_compound_1797975343440.jpg',
    mapX: 80,
    mapY: 64,
    connectedTo: ['poacher_camp', 'deep_forest'],
  },
  open_graves: {
    id: 'open_graves',
    name: 'Open Fields & Graves',
    shortName: 'Open Graves',
    subtitle: 'Quiet Clearing · Memorial Ground',
    description:
      'A misty twilight meadow where Onyxfang buries every tiger she could not save. River stones, fresh-turned dark earth, wildflowers, and silence that turns grief into fury.',
    image: '/src/assets/images/loc_open_graves_1797978819818.jpg',
    mapX: 52,
    mapY: 80,
    connectedTo: ['deep_forest', 'poacher_camp', 'blaze_house'],
  },
};

export const LOCATION_ORDER: LocationId[] = [
  'deep_forest',
  'blaze_house',
  'town_edge',
  'circus_grounds',
  'poacher_camp',
  'boss_compound',
  'open_graves',
];

export const OPENING_NARRATION = `You stand a few feet from a mother tiger and her cub. The tigress’s coat is deep orange and black, muscles shifting under the stripes as she watches her cub bat at her tail. She chuffs once—low, soft, almost gentle. The forest around you is thick and green, the air cool and clean.

Then you hear it. Boot prints. Two sets. Maybe three. Moving with purpose.

Your hand is already on the dagger at your thigh.

What do you do?`;

export const INITIAL_GAME_STATE: GameState = {
  turn: 1,
  started: false,
  locationId: 'deep_forest',
  activeCharacter: 'onyxfang',
  sceneBeat: 'Boot Prints in the Moss',
  stats: {
    health: 86,
    injurySeverity: 24,
    fury: 32,
    stealth: 78,
    combat: 76,
    tigerBond: 68,
    reputation: 45,
  },
  wounds: [
    'Old knife scars across ribs and shoulder',
    'Tender stomach stab wound (stitched)',
    'Healed gunshot scar along side',
    'Old arrow scar between shoulder blades',
  ],
  tigersSaved: 0,
  tigersLost: 0,
  campsDestroyed: 0,
  activePoacherCamps: 3,
  worldScars: [],
  choices: [
    'Signal the tigress into the ferns and melt silently toward the approaching footsteps',
    'Circle wide above the game trail to count how many armed men are coming',
    'Step between the mother and the trail, drawing the dagger to ambush the lead poacher',
    'Lead the mother and cub back toward the deep ridge before circling to track the boots',
  ],
  blazeStatus: 'recovering_hub',
  irisStatus: 'unmet',
  bossStatus: 'active_enemy',
  captureArcCompleted: false,
  bossDefeated: false,
  isGameOver: false,
  locationStates: {
    deep_forest: 'Protected · Mother and cub nearby',
    poacher_camp: '3 active clearings detected in the eastern trees',
    circus_grounds: 'Bright canvas up · Backstage cages full',
    town_edge: 'Street brokers trading rumors after dusk',
    blaze_house: 'Fireplace lit · Supplies ready for recovery',
    boss_compound: 'Heavily guarded · Market auction active',
    open_graves: 'Two quiet mounds beneath the pines',
  },
  entries: [
    {
      id: 'opening-1',
      turn: 1,
      role: 'narrator',
      locationId: 'deep_forest',
      sceneBeat: 'Boot Prints in the Moss',
      speaker: 'onyxfang',
      text: OPENING_NARRATION,
    },
  ],
};
