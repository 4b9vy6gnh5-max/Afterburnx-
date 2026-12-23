import type {
  ApparelItem,
  BaseCoat,
  ChestOpenResult,
  CoatApplicatorItem,
  EyeColor,
  MarkingName,
  NaturalBaseCoat,
  Tiger,
  TigerAge,
  TigerGenetics,
  TigerSex,
} from '../types/lioden';
import { APPAREL_POOL, COAT_APPLICATOR_POOL, UNNATURAL_COATS } from './content';

export const BASE_COAT_COLORS: Record<
  BaseCoat,
  { body: string; light: string; shade: string; stripe: string }
> = {
  'Classic Orange': { body: '#D97227', light: '#F3B778', shade: '#9A4414', stripe: '#1F1510' },
  Golden: { body: '#E1A43B', light: '#F7DC94', shade: '#A76D1B', stripe: '#2D1D0F' },
  White: { body: '#EAE6DE', light: '#FAF8F4', shade: '#C5BEB0', stripe: '#3A3530' },
  Red: { body: '#AD3924', light: '#DE8566', shade: '#6E1E10', stripe: '#1D0F0B' },
  Black: { body: '#232327', light: '#3E3E47', shade: '#101013', stripe: '#09090B' },
  Snow: { body: '#D5DEE6', light: '#F1F5F8', shade: '#A5B4C2', stripe: '#46525D' },
  'Golden Tabby': { body: '#E4B15C', light: '#F9E4BC', shade: '#B67B2E', stripe: '#8C4E22' },
  'Golden Snow': { body: '#EDE3CF', light: '#FAF6ED', shade: '#CFC0A2', stripe: '#8B6B44' },
  Snowfrost: { body: '#93BEE0', light: '#CFE7F7', shade: '#5A89B4', stripe: '#274363' },
  'Celestial Indigo': { body: '#6F72C9', light: '#B4B6F0', shade: '#3E408E', stripe: '#1B1B46' },
  'Jade Canopy': { body: '#5F9A66', light: '#A5D6AB', shade: '#36683D', stripe: '#1F3A26' },
  Bloodmoon: { body: '#B9342D', light: '#E67A73', shade: '#741A15', stripe: '#240B0B' },
  'Rose Quartz': { body: '#DF94AF', light: '#F5C7D8', shade: '#A65D78', stripe: '#5C2C43' },
  'Obsidian Eclipse': { body: '#3E3254', light: '#7A689C', shade: '#1F182E', stripe: '#D4AA4C' },
};

export const EYE_HEX: Record<Exclude<EyeColor, 'Heterochromia'>, string> = {
  Gold: '#F5C438',
  Amber: '#EA7A2E',
  Green: '#4DA167',
  Blue: '#58A6FF',
};

const ALL_MARKINGS: MarkingName[] = [
  'Standard Stripes',
  'Heavy Stripes',
  'Soft Stripes',
  'Rosette',
  'Soft Rosette',
  'Shadow',
  'Underbelly',
  'Socks',
  'Ear Tips',
  'Tail Tip',
];

const RARE_MUTATIONS = [
  'Embermane',
  'Spirit Streak',
  'Starlight Freckles',
  'Silver Fang Mark',
];

const TIGER_NAMES_MALE = [
  'Kael',
  'Asher',
  'Rokan',
  'Bram',
  'Torin',
  'Cinder',
  'Varek',
  'Dante',
  'Onyx',
  'Soren',
  'Talon',
  'Koda',
];

const TIGER_NAMES_FEMALE = [
  'Sable',
  'Ember',
  'Nyla',
  'Zara',
  'Kira',
  'Vesper',
  'Mira',
  'Rhea',
  'Lyra',
  'Tala',
  'Soraya',
  'Fawn',
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function rollWeightedBase(boostRare = false): NaturalBaseCoat {
  const r = Math.random() * 100;
  if (boostRare) {
    if (r < 12) return 'Black';
    if (r < 24) return 'Golden Snow';
    if (r < 36) return 'Golden Tabby';
    if (r < 50) return 'White';
    if (r < 64) return 'Red';
    if (r < 76) return 'Snow';
    if (r < 88) return 'Golden';
    return 'Classic Orange';
  }
  if (r < 4) return 'Black';
  if (r < 9) return 'Golden Snow';
  if (r < 17) return 'Golden Tabby';
  if (r < 26) return 'Snow';
  if (r < 38) return 'White';
  if (r < 52) return 'Red';
  if (r < 74) return 'Golden';
  return 'Classic Orange';
}

function rollEyeColor(boostRare = false): { eyeColor: EyeColor; heterochromiaRight?: EyeColor } {
  const r = Math.random() * 100;
  if (r < (boostRare ? 16 : 6)) {
    const leftOptions: Exclude<EyeColor, 'Heterochromia'>[] = ['Gold', 'Amber', 'Green', 'Blue'];
    const second = pick(leftOptions.filter((e) => e !== 'Gold'));
    return { eyeColor: 'Heterochromia', heterochromiaRight: second };
  }
  if (r < 28) return { eyeColor: 'Blue' };
  if (r < 48) return { eyeColor: 'Green' };
  if (r < 74) return { eyeColor: 'Amber' };
  return { eyeColor: 'Gold' };
}

export function generateRandomTiger(options?: {
  sex?: TigerSex;
  age?: TigerAge;
  boostRare?: boolean;
  origin?: string;
}): Tiger {
  const sex: TigerSex = options?.sex ?? (Math.random() < 0.5 ? 'Male' : 'Female');
  const age: TigerAge =
    options?.age ?? (Math.random() < 0.18 ? 'Cub' : Math.random() < 0.35 ? 'Young' : 'Adult');
  const boostRare = Boolean(options?.boostRare);

  const markingCount = 2 + Math.floor(Math.random() * 3);
  const shuffled = [...ALL_MARKINGS].sort(() => Math.random() - 0.5);
  const chosenMarkings = shuffled.slice(0, markingCount).map((name) => ({
    name,
    opacity: Math.round((0.45 + Math.random() * 0.5) * 100) / 100,
  }));

  const eyes = rollEyeColor(boostRare);
  const hasMutation = Math.random() < (boostRare ? 0.25 : 0.08);
  const name = sex === 'Male' ? pick(TIGER_NAMES_MALE) : pick(TIGER_NAMES_FEMALE);

  const inHeat = sex === 'Female' && age === 'Adult' && Math.random() < 0.45;
  const ageDays = age === 'Cub' ? 0 : age === 'Young' ? 3 : 8 + Math.floor(Math.random() * 10);

  const naturalCoat = rollWeightedBase(boostRare);

  return {
    id: `tiger-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    sex,
    age,
    ageDays,
    health: options?.origin?.includes('Wounded') ? 68 : 88 + Math.floor(Math.random() * 13),
    happiness: 62 + Math.floor(Math.random() * 25),
    hunger: 15 + Math.floor(Math.random() * 25),
    bond: 22 + Math.floor(Math.random() * 20),
    inHeat,
    heatDaysLeft: inHeat ? 3 : 0,
    heatCooldown: 0,
    pregnant: false,
    gestationDaysLeft: 0,
    genetics: {
      baseCoat: naturalCoat,
      naturalCoat,
      markings: chosenMarkings,
      eyeColor: eyes.eyeColor,
      heterochromiaRight: eyes.heterochromiaRight,
      mutation: hasMutation ? pick(RARE_MUTATIONS) : null,
    },
    apparel: {},
    origin: options?.origin ?? 'Rescued from the wild',
  };
}

export function breedTigers(
  mother: Tiger,
  father: Tiger
): { cubs: Tiger[]; summary: string } {
  const litterCount = 1 + Math.floor(Math.random() * 4);
  const cubs: Tiger[] = [];
  const inheritedNotes: string[] = [];

  for (let i = 0; i < litterCount; i++) {
    const sex: TigerSex = Math.random() < 0.5 ? 'Male' : 'Female';
    const momNatural: NaturalBaseCoat =
      mother.genetics.naturalCoat ??
      (UNNATURAL_COATS.includes(mother.genetics.baseCoat as never)
        ? 'Classic Orange'
        : (mother.genetics.baseCoat as NaturalBaseCoat));
    const dadNatural: NaturalBaseCoat =
      father.genetics.naturalCoat ??
      (UNNATURAL_COATS.includes(father.genetics.baseCoat as never)
        ? 'Classic Orange'
        : (father.genetics.baseCoat as NaturalBaseCoat));

    const baseRoll = Math.random();
    let baseCoat: BaseCoat;
    if (baseRoll < 0.42) {
      baseCoat = momNatural;
    } else if (baseRoll < 0.84) {
      baseCoat = dadNatural;
    } else {
      baseCoat = rollWeightedBase(true);
    }

    // Mix markings from both parents + slight variation
    const combinedPool = [
      ...mother.genetics.markings,
      ...father.genetics.markings,
    ];
    const uniqueNames = Array.from(new Set(combinedPool.map((m) => m.name)));
    const selected = uniqueNames
      .sort(() => Math.random() - 0.5)
      .slice(0, 2 + Math.floor(Math.random() * 3))
      .map((name) => {
        const parentRef = combinedPool.find((m) => m.name === name);
        const op = parentRef
          ? Math.max(0.35, Math.min(1, parentRef.opacity + (Math.random() * 0.2 - 0.1)))
          : 0.65;
        return { name, opacity: Math.round(op * 100) / 100 };
      });

    if (Math.random() < 0.35) {
      const surprise = pick(ALL_MARKINGS.filter((m) => !selected.some((s) => s.name === m)));
      if (surprise) {
        selected.push({ name: surprise, opacity: Math.round((0.4 + Math.random() * 0.4) * 100) / 100 });
      }
    }

    // Eyes
    const eyeRoll = Math.random();
    let eyeColor: EyeColor;
    let heterochromiaRight: EyeColor | undefined;
    if (eyeRoll < 0.4) {
      eyeColor = mother.genetics.eyeColor;
      heterochromiaRight = mother.genetics.heterochromiaRight;
    } else if (eyeRoll < 0.8) {
      eyeColor = father.genetics.eyeColor;
      heterochromiaRight = father.genetics.heterochromiaRight;
    } else {
      const rolled = rollEyeColor(true);
      eyeColor = rolled.eyeColor;
      heterochromiaRight = rolled.heterochromiaRight;
    }

    // Mutation inheritance / surprise
    const parentMut = mother.genetics.mutation || father.genetics.mutation;
    let mutation: string | null = null;
    if (parentMut && Math.random() < 0.35) {
      mutation = parentMut;
    } else if (Math.random() < 0.14) {
      mutation = pick(RARE_MUTATIONS);
    }

    const name = sex === 'Male' ? pick(TIGER_NAMES_MALE) : pick(TIGER_NAMES_FEMALE);

    cubs.push({
      id: `cub-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      sex,
      age: 'Cub',
      ageDays: 0,
      health: 95,
      happiness: 85,
      hunger: 10,
      bond: 50,
      inHeat: false,
      heatDaysLeft: 0,
      heatCooldown: 0,
      pregnant: false,
      gestationDaysLeft: 0,
      genetics: {
        baseCoat,
        naturalCoat: baseCoat as NaturalBaseCoat,
        markings: selected,
        eyeColor,
        heterochromiaRight,
        mutation,
      },
      apparel: {},
      origin: `Born in Den (${mother.name} × ${father.name})`,
      bornInDen: true,
      parentsSummary: `${mother.name} (${mother.genetics.baseCoat}) × ${father.name} (${father.genetics.baseCoat})`,
    });

    const mutText = mutation ? `, Mutation: ${mutation}` : '';
    inheritedNotes.push(
      `${name} (${sex} · ${baseCoat}, ${eyeColor} eyes${mutText})`
    );
  }

  return {
    cubs,
    summary: `${mother.name} gave birth to ${litterCount} ${litterCount === 1 ? 'cub' : 'cubs'}: ${inheritedNotes.join('; ')}.`,
  };
}

export function describeGenetics(g: TigerGenetics): string {
  const markingList = g.markings.map((m) => m.name).join(', ') || 'None';
  const mut = g.mutation ? ` · Mutation: ${g.mutation}` : '';
  return `${g.baseCoat} base · ${markingList} · ${g.eyeColor} eyes${mut}`;
}

export function rollChestLoot(tier: 'basic' | 'fine' | 'rare'): ChestOpenResult {
  const poolFor = (rarity: 'Common' | 'Fine' | 'Rare') =>
    APPAREL_POOL.filter((item) => item.rarity === rarity);

  const cloneItem = (item: ApparelItem): ApparelItem => ({
    ...item,
    id: `${item.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  });

  const cloneApplicator = (app: Omit<CoatApplicatorItem, 'id'>): CoatApplicatorItem => ({
    ...app,
    id: `app-${app.coat.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
  });

  const fineApps = COAT_APPLICATOR_POOL.filter((c) => c.rarity === 'Fine');
  const rareApps = COAT_APPLICATOR_POOL.filter((c) => c.rarity === 'Rare');

  const apparel: ApparelItem[] = [];
  const coatApplicators: CoatApplicatorItem[] = [];
  let bonusItem: string | undefined;

  if (tier === 'basic') {
    apparel.push(cloneItem(pick(poolFor('Common'))));
    if (Math.random() < 0.72) {
      apparel.push(cloneItem(pick(poolFor('Common'))));
    }
    if (Math.random() < 0.22) {
      apparel.push(cloneItem(pick(poolFor('Fine'))));
    }
    if (Math.random() < 0.22) {
      coatApplicators.push(cloneApplicator(pick(fineApps)));
    }
  } else if (tier === 'fine') {
    apparel.push(cloneItem(pick(poolFor('Fine'))));
    apparel.push(cloneItem(pick(Math.random() < 0.4 ? poolFor('Rare') : poolFor('Common'))));
    if (Math.random() < 0.48) {
      coatApplicators.push(
        cloneApplicator(pick(Math.random() < 0.4 ? rareApps : fineApps))
      );
    }
    if (Math.random() < 0.22) {
      bonusItem = 'heat_catalyst';
    }
  } else {
    apparel.push(cloneItem(pick(poolFor('Rare'))));
    apparel.push(cloneItem(pick(poolFor('Fine'))));
    if (Math.random() < 0.6) {
      apparel.push(cloneItem(pick(poolFor('Rare'))));
    }
    // Rare chest always rewards an Unnatural Coat Applicator!
    coatApplicators.push(cloneApplicator(pick(rareApps)));
    if (Math.random() < 0.45) {
      bonusItem = 'mutagen_charm';
    } else if (Math.random() < 0.5) {
      bonusItem = 'heat_catalyst';
    }
  }

  return { tier, apparel, coatApplicators, bonusItem };
}
