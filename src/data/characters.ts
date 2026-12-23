import type { CharacterProfile, ReferencePlate } from '../types/characters';

export const REFERENCE_PLATES: ReferencePlate[] = [
  {
    id: 'duo-rooftop',
    title: 'Dusk Rooftop Key Art',
    subtitle: 'Blaze & Onyxfang · Wide Framing',
    category: 'duo',
    aspectRatio: '16:9',
    src: '/src/assets/images/duo_hero_scene_1797975484882.jpg',
    alt: 'Blaze and Onyxfang standing side by side on a dusk rooftop overlooking a misty skyline.',
    objectPosition: 'center 25%',
    prompt:
      'Stylized semi-realistic anime concept art of Blaze and Onyxfang on a weathered dusk rooftop overlooking misty city silhouettes, warm amber horizon rim light. Blaze on the left: warm tan skin, bright yellow eyes, messy short brown hair, dark matte slate jacket. Onyxfang on the right: tanish skin, scar across her eye, long dark ginger hair with a strand in her face, orange eyes, black jacket, black combat shorts, thigh dagger strap, laced black combat boots.',
    caption:
      'Shared scale, lighting, and costume reference pairing Blaze and Onyxfang against an amber-lit twilight horizon.',
  },
  {
    id: 'blaze-portrait',
    title: 'Studio Waist-Up Study',
    subtitle: 'Blaze · Front Three-Quarter',
    category: 'blaze',
    aspectRatio: '3:4',
    src: '/src/assets/images/blaze_anime_portrait_1797983083789.jpg',
    alt: 'Waist-up portrait of Blaze showing tan skin, yellow eyes, and messy short brown hair against dark charcoal.',
    objectPosition: 'center 15%',
    prompt:
      'Character portrait of Blaze from waist up, three-quarter pose against solid dark charcoal backdrop. Warm tan skin, vivid yellow eyes, messy short tousled brown hair falling unevenly across forehead, understated dark matte charcoal open jacket over dark shirt, subtle warm golden rim light.',
    caption:
      'Neutral studio lighting to keep tan skin tone, yellow iris warmth, and tousled brown hair shape unmistakable.',
  },
  {
    id: 'blaze-dynamic',
    title: 'Over-the-Shoulder Rim Study',
    subtitle: 'Blaze · Backlit Atmosphere',
    category: 'blaze',
    aspectRatio: '3:4',
    src: '/src/assets/images/blaze_anime_portrait_1797983083789.jpg',
    alt: 'Blaze glancing over his shoulder with golden amber backlighting highlighting his messy brown hair and glowing yellow eyes.',
    objectPosition: 'center 15%',
    prompt:
      'Three-quarter atmospheric portrait of Blaze turning to look over his shoulder against dark charcoal haze with subtle warm amber dust motes. Warm tan skin, glowing yellow eyes, wind-tousled messy short brown hair, high-collared dark charcoal matte jacket, golden backlighting.',
    caption:
      'Shows how the messy hair silhouette and yellow eyes read under dramatic warm edge light.',
  },
  {
    id: 'onyxfang-fullbody',
    title: 'Full-Body Outfit Reference',
    subtitle: 'Onyxfang · Complete Silhouette',
    category: 'onyxfang',
    aspectRatio: '3:4',
    src: '/src/assets/images/onyxfang_anime_portrait_1797983083215.jpg',
    alt: 'Full-body illustration of Onyxfang wearing a black jacket, black combat shorts, thigh dagger strap, and black combat boots.',
    objectPosition: 'center 10%',
    prompt:
      'Full-body character reference illustration of Onyxfang in a confident three-quarter pose against dark charcoal studio backdrop. Tanish skin, vertical scar across her eye, intense orange eyes, long dark ginger auburn hair with loose strand across face. Fitted black jacket, black combat shorts, black leather thigh strap with sheathed dagger, laced black combat boots.',
    caption:
      'Full silhouette reference verifying the jacket cut, combat shorts, thigh dagger strap placement, and laced boots.',
  },
  {
    id: 'onyxfang-closeup',
    title: 'Facial Detail & Eye Scar',
    subtitle: 'Onyxfang · Tight Portrait',
    category: 'onyxfang',
    aspectRatio: '3:4',
    src: '/src/assets/images/onyxfang_anime_portrait_1797983083215.jpg',
    alt: 'Close-up portrait of Onyxfang highlighting her tanish skin, vertical eye scar, orange eyes, and long dark ginger hair with a loose strand across her face.',
    objectPosition: 'center 18%',
    prompt:
      'Close-up editorial character portrait of Onyxfang against muted obsidian backdrop. Tanish skin, thin vertical scar crossing her eye, vivid piercing orange eyes, long wavy dark ginger hair with a prominent loose strand falling across her face, upturned black tactical jacket collar, crisp warm side light.',
    caption:
      'Detail plate locking down the eye scar angle, bright orange iris saturation, and loose ginger hair strand across the face.',
  },
];

export const INITIAL_CHARACTERS: Record<'blaze' | 'onyxfang', CharacterProfile> = {
  blaze: {
    id: 'blaze',
    name: 'Blaze',
    epithet: 'Warm Tan · Yellow Eyes · Short Messy Brown Hair',
    accentHex: '#F5B731',
    summary:
      'Defined by warm tan skin, bright yellow eyes, and short messy brown hair. Framed in understated dark matte layers so his eyes and silhouette carry the entire read.',
    primaryPlateId: 'blaze-portrait',
    secondaryPlateId: 'blaze-dynamic',
    traits: [
      { id: 'b-skin', label: 'Skin Tone', value: 'Tan' },
      { id: 'b-eyes', label: 'Eyes', value: 'Yellow' },
      { id: 'b-hair', label: 'Hair', value: 'Brown, messy and short' },
    ],
    palette: [
      { id: 'b-p1', name: 'Sunlit Tan', role: 'Skin Base', hex: '#B97A50' },
      { id: 'b-p2', name: 'Bright Amber', role: 'Eyes', hex: '#F5C438' },
      { id: 'b-p3', name: 'Chestnut Umber', role: 'Hair Base', hex: '#543A28' },
      { id: 'b-p4', name: 'Espresso Root', role: 'Hair Shadow', hex: '#2E1F16' },
      { id: 'b-p5', name: 'Matte Slate', role: 'Outer Layer', hex: '#262A30' },
    ],
    notes:
      'Keep the messy hair uneven with pointed tufts around the crown and forehead. Under dim lighting, let the yellow eyes stay the warmest focal point.',
    artPrompt:
      'Blaze, young man with warm tan skin, bright yellow eyes, messy short tousled brown hair, wearing an understated dark matte charcoal jacket, semi-realistic painterly anime concept art, crisp linework, warm golden rim lighting, dark neutral backdrop.',
  },
  onyxfang: {
    id: 'onyxfang',
    name: 'Onyxfang',
    epithet: 'Tanish Skin · Eye Scar · Dark Ginger Hair · Tactical Black',
    accentHex: '#EA6B2E',
    summary:
      'Tanish skin paired with a distinct scar across her eye, vivid orange eyes, and long dark ginger hair with a loose strand in her face. Dressed head-to-toe in matte black gear with a thigh-strapped dagger.',
    primaryPlateId: 'onyxfang-fullbody',
    secondaryPlateId: 'onyxfang-closeup',
    traits: [
      { id: 'o-skin', label: 'Skin Tone', value: 'Tanish' },
      { id: 'o-scar', label: 'Distinguishing Mark', value: 'Scar across her eye' },
      { id: 'o-hair', label: 'Hair', value: 'Long dark ginger with a strand in her face' },
      { id: 'o-eyes', label: 'Eyes', value: 'Orange' },
      { id: 'o-jacket', label: 'Jacket', value: 'Black jacket' },
      { id: 'o-shorts', label: 'Shorts', value: 'Black combat shorts' },
      { id: 'o-gear', label: 'Weapon Gear', value: 'Dagger strap on thigh' },
      { id: 'o-boots', label: 'Footwear', value: 'Black combat boots' },
    ],
    palette: [
      { id: 'o-p1', name: 'Warm Sand', role: 'Skin Base', hex: '#C28A62' },
      { id: 'o-p2', name: 'Ember Orange', role: 'Eyes', hex: '#F26B1D' },
      { id: 'o-p3', name: 'Dark Ginger', role: 'Hair Base', hex: '#7A331C' },
      { id: 'o-p4', name: 'Copper Highlight', role: 'Hair Strand', hex: '#A94B26' },
      { id: 'o-p5', name: 'Onyx Leather', role: 'Jacket / Boots / Strap', hex: '#18181B' },
    ],
    notes:
      'Always keep one loose dark ginger strand crossing near her brow or cheek, the vertical eye scar sharply aligned through the iris, and the twin-strap sheath anchored to her upper thigh.',
    artPrompt:
      'Onyxfang, young woman with tanish skin, vertical scar across her eye, long dark ginger auburn hair with a loose strand falling in her face, vivid orange eyes, fitted black jacket, black combat shorts, black leather dagger strap on thigh with sheathed dagger, laced black combat boots, semi-realistic painterly anime concept art, crisp linework, dark neutral backdrop.',
  },
};
