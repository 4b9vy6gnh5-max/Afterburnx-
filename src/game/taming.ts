import type { LiodenGameState, TamingState, Tiger, TigerTemperament } from '../types/lioden';

export type TamingActionId =
  | 'offer_meat'
  | 'speak_softly'
  | 'hold_ground'
  | 'approach_slowly'
  | 'tend_wound'
  | 'back_away';

const TEMPERAMENTS: TigerTemperament[] = [
  'Skittish',
  'Wary',
  'Fierce',
  'Injured',
  'Gentle',
  'Proud',
];

export function createTamingState(tiger: Tiger, preferred?: TigerTemperament): TamingState {
  const temperament = preferred ?? TEMPERAMENTS[Math.floor(Math.random() * TEMPERAMENTS.length)];
  const startTrust = temperament === 'Gentle' ? 32 : temperament === 'Injured' ? 24 : temperament === 'Fierce' ? 12 : 20;
  const maxPatience = temperament === 'Skittish' ? 4 : 5;

  const openers: Record<TigerTemperament, string> = {
    Skittish: `The ${tiger.genetics.baseCoat.toLowerCase()} tiger's ears flick sharply at every rustling leaf. One sudden step and it will bolt.`,
    Wary: `Golden eyes track every shift of your boots through the moss. It waits silently to see if you are hunter or friend.`,
    Fierce: `A low rumbling growl vibrates up through the ferns. It bares its teeth, guarding its ground proudly.`,
    Injured: `The tiger curls defensively around a shallow snare scrape, breathing hard. Pain makes it cautious of hands.`,
    Gentle: `Calm whiskers twitch toward the morning breeze as the tiger watches you with quiet, curious stillness.`,
    Proud: `Chin raised high in the dappled sunbeams, the tiger measures your nerve without flinching.`,
  };

  return {
    tiger,
    temperament,
    trust: startTrust,
    patience: maxPatience,
    maxPatience,
    lastReaction: openers[temperament],
    outcome: 'ongoing',
  };
}

export function applyTamingAction(
  state: LiodenGameState,
  action: TamingActionId
): LiodenGameState {
  const enc = state.activeEncounter;
  if (!enc || !enc.taming || enc.taming.outcome !== 'ongoing') return state;

  const t = { ...enc.taming };
  const inv = { ...state.inventory };
  const stats = { ...state.stats };
  let trustGain = 0;
  let patienceCost = 1;
  let reaction = '';

  if (action === 'back_away') {
    return {
      ...state,
      activeEncounter: null,
      statusMessage: 'You stepped back slowly, letting the wild tiger vanish into the ferns.',
    };
  }

  switch (action) {
    case 'offer_meat': {
      if (inv.meat <= 0) {
        return {
          ...state,
          statusMessage: 'You have no Meat left in your satchel! Try another approach.',
        };
      }
      inv.meat -= 1;
      trustGain = t.temperament === 'Fierce' ? 38 : t.temperament === 'Wary' ? 34 : 30;
      patienceCost = 0;
      reaction =
        'You toss a strip of fresh meat gently into the moss. The tiger sniffs cautiously, eats in two quiet swallows, and softens its stance toward you.';
      break;
    }
    case 'tend_wound': {
      if (inv.bandages <= 0) {
        return {
          ...state,
          statusMessage: 'You have no Bandages left! Visit the Shop to restock.',
        };
      }
      inv.bandages -= 1;
      trustGain = t.temperament === 'Injured' ? 46 : 24;
      patienceCost = t.temperament === 'Injured' ? 0 : 1;
      t.tiger = { ...t.tiger, health: Math.min(100, t.tiger.health + 25) };
      reaction =
        t.temperament === 'Injured'
          ? 'Kneeling low, you ease the rusted wire free and press clean gauze over the scrape. The tiger exhales deeply, leaning into your steadying hand.'
          : 'You offer clean linen calmly—the tiger studies the gesture, appreciating the gentleness.';
      break;
    }
    case 'speak_softly': {
      if (t.temperament === 'Skittish' || t.temperament === 'Gentle' || t.temperament === 'Injured') {
        trustGain = 28 + Math.floor(Math.random() * 10);
        reaction =
          'Your quiet voice slips smoothly beneath the canopy. Its ears relax forward, drawn by the steady warmth of your tone.';
      } else {
        trustGain = 14 + Math.floor(Math.random() * 8);
        reaction =
          'The tiger listens with twitching whiskers, still cautious, yet it does not retreat.';
      }
      break;
    }
    case 'hold_ground': {
      if (t.temperament === 'Fierce' || t.temperament === 'Proud') {
        trustGain = 30 + Math.floor(Math.random() * 12);
        reaction =
          'You stay rooted and gently lower your gaze. Recognizing quiet respect rather than fear, the tiger lets out a low, approving chuff.';
      } else {
        trustGain = 12 + Math.floor(Math.random() * 8);
        reaction =
          'Your stillness steadies the clearing, though a softer approach may reach this tiger faster.';
      }
      break;
    }
    case 'approach_slowly': {
      if (t.temperament === 'Wary' || t.temperament === 'Gentle') {
        trustGain = 28 + Math.floor(Math.random() * 10);
        reaction =
          'You crouch and take two measured paces through the clover. The tiger stays put, nose lifting to scent your sleeve.';
      } else if (t.temperament === 'Skittish') {
        trustGain = 10 + Math.floor(Math.random() * 8);
        reaction =
          'Dry leaves crackle lightly beneath your boot—the tiger tenses and shifts a step backward.';
      } else {
        trustGain = 18 + Math.floor(Math.random() * 8);
        reaction =
          'Slowly you close the distance. The tiger watches your hands intently, unblinking.';
      }
      break;
    }
  }

  t.trust = Math.min(100, t.trust + trustGain);
  t.patience = Math.max(0, t.patience - patienceCost);
  t.lastReaction = `${reaction} (+${trustGain}% Trust)`;

  if (t.trust >= 100) {
    t.outcome = 'tamed';
    t.lastReaction =
      'With a soft resonant chuff, the tiger steps freely beside you—trust earned completely! Name your new pride member below to guide it home to the Den.';
    stats.xp += 25;
  } else if (t.patience <= 0) {
    t.outcome = 'fled';
    t.lastReaction =
      'Its patience finally breaks. With a startled bound through the sunlit ferns, the tiger vanishes safely into the deep woods.';
  }

  return {
    ...state,
    inventory: inv,
    stats,
    activeEncounter: {
      ...enc,
      taming: t,
      tiger: t.tiger,
    },
  };
}
