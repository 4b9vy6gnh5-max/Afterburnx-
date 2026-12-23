import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  Dices,
  HelpCircle,
  Minus,
  Paintbrush,
  Pencil,
  Plus,
  RotateCcw,
  Shirt,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  ARCHETYPE_STATS,
  DEFAULT_CUSTOM_APPEARANCE,
  PORTRAIT_MOOD_FILTERS,
  STAT_BASE_VALUE,
  STAT_MAX_VALUE,
  STAT_POINT_POOL,
  TITLE_KEY_ART,
  vitalityToMaxHealth,
} from '../game/content';
import type {
  AccessoryStyle,
  AllocatedStats,
  CustomAppearance,
  EyeShape,
  HairStyle,
  OutfitStyle,
  PlayerArchetype,
  PlayerCharacter,
  PlayerGender,
  PortraitBackdrop,
  PortraitMood,
  ScarStyle,
  WeaponStyle,
} from '../types/lioden';
import { CharacterPortrait } from './CharacterPortrait';

const SKIN_TONES = ['#F1D4BA', '#E0B896', '#C89672', '#A67350', '#7B4F32', '#543421'];
const HAIR_COLORS = ['#1C1714', '#2B1F18', '#5B3A24', '#8C4A27', '#B84418', '#D9B87A', '#A9A8A2', '#6A1E1C', '#4B2F52'];
const EYE_COLORS = ['#D49A3A', '#C96828', '#9E3118', '#5B824E', '#4F7FA3', '#7A5236', '#B5C4CF', '#8E62A8'];
const OUTFIT_COLORS = ['#23201D', '#3D352B', '#3B4A38', '#5C3328', '#2F3B46', '#6E5233'];
const ACCENT_COLORS = ['#B8742E', '#9E2F28', '#D4A24B', '#5B7850', '#7D8A94', '#D8C5A2'];

const GENDER_OPTIONS: { id: PlayerGender; label: string; defaultPronouns: string }[] = [
  { id: 'female', label: 'Female', defaultPronouns: 'she/her' },
  { id: 'male', label: 'Male', defaultPronouns: 'he/him' },
  { id: 'nonbinary', label: 'Non-Binary', defaultPronouns: 'they/them' },
];

const PRONOUN_CHIPS = ['she/her', 'he/him', 'they/them', 'she/they', 'he/they', 'any/all'];

const FEMALE_HAIR_STYLES: { id: HairStyle; label: string }[] = [
  { id: 'long_wavy', label: 'Flowing Waves' },
  { id: 'wolf_cut', label: 'Wolf Cut' },
  { id: 'hime_straight', label: 'Sleek Hime' },
  { id: 'braid', label: 'Side Braid' },
  { id: 'ponytail', label: 'High Ponytail' },
  { id: 'twin_tails', label: 'Twin Tails' },
  { id: 'messy_bun', label: 'Top Bun' },
  { id: 'locs', label: 'Gilded Locs' },
  { id: 'short', label: 'Layered Pixie' },
];

const MALE_HAIR_STYLES: { id: HairStyle; label: string }[] = [
  { id: 'short', label: 'Tousled Spikes' },
  { id: 'undercut', label: 'Swept Undercut' },
  { id: 'curtain_part', label: 'Curtain Part' },
  { id: 'samurai_knot', label: 'Warrior Topknot' },
  { id: 'wolf_cut', label: 'Shaggy Wolf Cut' },
  { id: 'ponytail', label: 'Low Ponytail' },
  { id: 'locs', label: 'Braided Locs' },
  { id: 'shaved', label: 'Close Buzz' },
];

const NONBINARY_HAIR_STYLES: { id: HairStyle; label: string }[] = [
  { id: 'wolf_cut', label: 'Wolf Cut' },
  { id: 'curtain_part', label: 'Curtain Part' },
  { id: 'undercut', label: 'Swept Undercut' },
  { id: 'short', label: 'Tousled Short' },
  { id: 'long_wavy', label: 'Flowing Waves' },
  { id: 'samurai_knot', label: 'Half-Up Knot' },
  { id: 'messy_bun', label: 'Top Bun' },
  { id: 'braid', label: 'Side Braid' },
  { id: 'locs', label: 'Gilded Locs' },
];

const ALL_HAIR_STYLES: { id: HairStyle; label: string }[] = [
  { id: 'long_wavy', label: 'Flowing Waves' },
  { id: 'wolf_cut', label: 'Wolf Cut' },
  { id: 'curtain_part', label: 'Curtain Part' },
  { id: 'samurai_knot', label: 'Warrior Topknot' },
  { id: 'hime_straight', label: 'Sleek Hime' },
  { id: 'braid', label: 'Side Braid' },
  { id: 'ponytail', label: 'High Ponytail' },
  { id: 'twin_tails', label: 'Twin Tails' },
  { id: 'short', label: 'Tousled Short' },
  { id: 'undercut', label: 'Swept Undercut' },
  { id: 'messy_bun', label: 'Top Bun' },
  { id: 'locs', label: 'Gilded Locs' },
  { id: 'shaved', label: 'Buzz Cut' },
];

const FEMALE_OUTFITS: { id: OutfitStyle; label: string }[] = [
  { id: 'leather_jacket', label: 'Trail Jacket' },
  { id: 'ranger_cloak', label: 'Hooded Cloak' },
  { id: 'forest_tunic', label: 'Laced Forest Tunic' },
  { id: 'hunter_coat', label: 'Tailored Trench' },
  { id: 'fur_mantle', label: 'Fur Mantle' },
];

const MALE_OUTFITS: { id: OutfitStyle; label: string }[] = [
  { id: 'field_vest', label: 'Tracker Vest' },
  { id: 'leather_jacket', label: 'Scout Jacket' },
  { id: 'fur_mantle', label: 'Warchief Mantle' },
  { id: 'hunter_coat', label: 'Ridge Duster' },
  { id: 'forest_tunic', label: 'Ranger Tunic' },
  { id: 'ranger_cloak', label: 'Pathfinder Cloak' },
];

const ALL_OUTFITS: { id: OutfitStyle; label: string }[] = [
  { id: 'leather_jacket', label: 'Trail Jacket' },
  { id: 'ranger_cloak', label: 'Ranger Cloak' },
  { id: 'forest_tunic', label: 'Laced Tunic' },
  { id: 'field_vest', label: 'Tracker Vest' },
  { id: 'fur_mantle', label: 'Fur Mantle' },
  { id: 'hunter_coat', label: 'Warden Coat' },
];

const EYE_SHAPES: { id: EyeShape; label: string }[] = [
  { id: 'fierce', label: 'Fierce' },
  { id: 'calm', label: 'Calm' },
  { id: 'sharp', label: 'Sharp' },
  { id: 'bright', label: 'Bright' },
  { id: 'fox', label: 'Fox' },
];

const SCAR_STYLES: { id: ScarStyle; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'brow_slash', label: 'Under-Eye Vertical' },
  { id: 'cheek_cut', label: 'Under-Eye Slant' },
  { id: 'bridge_scar', label: 'Under Both Eyes' },
  { id: 'fang_mark', label: 'Under-Eye Claw' },
];

const ACCESSORIES: { id: AccessoryStyle; label: string }[] = [
  { id: 'tiger_pendant', label: 'Fang Necklace' },
  { id: 'bandana', label: 'Trail Scarf' },
  { id: 'war_paint', label: 'War Paint' },
  { id: 'ear_rings', label: 'Gold Earrings' },
  { id: 'hood', label: 'Leaf Hood' },
  { id: 'none', label: 'None' },
];

const WEAPONS: { id: WeaponStyle; label: string }[] = [
  { id: 'dagger', label: 'Belt Dagger' },
  { id: 'hatchet', label: 'Hatchet' },
  { id: 'spear', label: 'Forest Spear' },
  { id: 'bow', label: 'Recurve Bow' },
];

const BACKDROPS: { id: PortraitBackdrop; label: string }[] = [
  { id: 'forest_dawn', label: 'Forest Dawn' },
  { id: 'amber_dusk', label: 'Amber Dusk' },
  { id: 'moon_pines', label: 'Moon Pines' },
  { id: 'hearth_fire', label: 'Hearth Fire' },
];

const FEMALE_NAMES = ['Freya', 'Veyra', 'Talia', 'Zara', 'Yuki', 'Lyra', 'Sora', 'Kira'];
const MALE_NAMES = ['Kael', 'Ronan', 'Marek', 'Asher', 'Dorian', 'Cyrus', 'Torin', 'Caden'];
const NB_NAMES = ['Rowan', 'Nyx', 'Kaelen', 'Sora', 'Lark', 'Briar', 'Sage', 'Wren'];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getAllocationFromArchetype(archetype: PlayerArchetype): AllocatedStats {
  const info = ARCHETYPE_STATS[archetype];
  return {
    strength: info.strength,
    speed: info.speed,
    agility: info.agility,
    endurance: info.endurance,
    vitality: info.vitality,
  };
}

function getSpentPoints(stats: AllocatedStats): number {
  return (
    stats.strength -
    STAT_BASE_VALUE +
    (stats.speed - STAT_BASE_VALUE) +
    (stats.agility - STAT_BASE_VALUE) +
    (stats.endurance - STAT_BASE_VALUE) +
    (stats.vitality - STAT_BASE_VALUE)
  );
}

/**
 * Renders the customized SVG anime portrait onto a 768x768 canvas with Onyxfang-matched
 * warm sunlit atmospheric bloom, forest light motes, and cel-illustrated finish.
 */
async function synthesizeOnyxfangAnimePortrait(
  svgEl: SVGSVGElement,
  backdrop: PortraitBackdrop
): Promise<string> {
  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(svgEl);
  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const blobUrl = URL.createObjectURL(blob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to render portrait SVG'));
      image.src = blobUrl;
    });

    const size = 768;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');

    ctx.drawImage(img, 0, 0, size, size);

    // Subtle sunlit upper-left bloom matching Onyxfang's forest illustration
    const bloomGrad = ctx.createRadialGradient(
      size * 0.28,
      size * 0.14,
      size * 0.04,
      size * 0.35,
      size * 0.28,
      size * 0.72
    );
    const warmColor =
      backdrop === 'moon_pines'
        ? 'rgba(186, 238, 224, 0.20)'
        : backdrop === 'amber_dusk'
          ? 'rgba(255, 214, 130, 0.22)'
          : 'rgba(255, 244, 188, 0.22)';
    bloomGrad.addColorStop(0, warmColor);
    bloomGrad.addColorStop(0.55, 'rgba(255, 240, 175, 0.06)');
    bloomGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = bloomGrad;
    ctx.fillRect(0, 0, size, size);

    // Soft glowing forest pollen/sunlight motes
    const motes = [
      [0.16, 0.28, 3.8, 0.6],
      [0.82, 0.22, 4.4, 0.52],
      [0.74, 0.62, 3.2, 0.48],
      [0.22, 0.72, 3.0, 0.45],
      [0.58, 0.12, 2.8, 0.5],
      [0.88, 0.44, 2.5, 0.42],
    ];
    for (const [mx, my, mr, ma] of motes) {
      const mGrad = ctx.createRadialGradient(size * mx, size * my, 0, size * mx, size * my, mr * 3.5);
      mGrad.addColorStop(0, `rgba(255, 250, 215, ${ma})`);
      mGrad.addColorStop(1, 'rgba(255, 250, 215, 0)');
      ctx.fillStyle = mGrad;
      ctx.beginPath();
      ctx.arc(size * mx, size * my, mr * 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Gentle edge vignette for portrait depth
    const vig = ctx.createRadialGradient(
      size * 0.5,
      size * 0.45,
      size * 0.34,
      size * 0.5,
      size * 0.5,
      size * 0.74
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(20, 32, 16, 0.22)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, size, size);

    return canvas.toDataURL('image/jpeg', 0.9);
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

function parseDescriptionToTraits(
  text: string,
  base: CustomAppearance
): { appearance: CustomAppearance; archetype?: PlayerArchetype } {
  const lower = text.toLowerCase();
  const next: CustomAppearance = { ...base };
  let archetype: PlayerArchetype | undefined;

  if (lower.includes('male') && !lower.includes('female')) next.gender = 'male';
  else if (lower.includes('female') || lower.includes('girl') || lower.includes('woman')) next.gender = 'female';
  else if (lower.includes('nonbinary') || lower.includes('androgynous')) next.gender = 'nonbinary';

  if (lower.includes('wolf')) next.hairStyle = 'wolf_cut';
  else if (lower.includes('samurai') || lower.includes('topknot')) next.hairStyle = 'samurai_knot';
  else if (lower.includes('curtain')) next.hairStyle = 'curtain_part';
  else if (lower.includes('hime') || lower.includes('straight')) next.hairStyle = 'hime_straight';
  else if (lower.includes('twin') || lower.includes('pigtail')) next.hairStyle = 'twin_tails';
  else if (lower.includes('braid')) next.hairStyle = 'braid';
  else if (lower.includes('ponytail')) next.hairStyle = 'ponytail';
  else if (lower.includes('loc') || lower.includes('dread')) next.hairStyle = 'locs';
  else if (lower.includes('bun')) next.hairStyle = 'messy_bun';
  else if (lower.includes('undercut') || lower.includes('fade')) next.hairStyle = 'undercut';
  else if (lower.includes('shaved') || lower.includes('bald')) next.hairStyle = 'shaved';
  else if (lower.includes('long') || lower.includes('wavy') || lower.includes('wave')) next.hairStyle = 'long_wavy';
  else if (lower.includes('short')) next.hairStyle = 'short';

  if (lower.includes('silver') || lower.includes('white') || lower.includes('grey') || lower.includes('gray'))
    next.hairColor = '#A9A8A2';
  else if (lower.includes('blonde') || lower.includes('gold')) next.hairColor = '#D9B87A';
  else if (lower.includes('auburn') || lower.includes('ginger') || lower.includes('orange'))
    next.hairColor = '#B84418';
  else if (lower.includes('red hair') || lower.includes('crimson')) next.hairColor = '#6A1E1C';
  else if (lower.includes('purple') || lower.includes('plum') || lower.includes('violet'))
    next.hairColor = '#4B2F52';
  else if (lower.includes('brown') || lower.includes('chestnut')) next.hairColor = '#5B3A24';
  else if (lower.includes('black') || lower.includes('dark hair')) next.hairColor = '#1C1714';

  if (lower.includes('fox eye') || lower.includes('cat eye')) next.eyeShape = 'fox';
  else if (lower.includes('bright eye') || lower.includes('wide eye') || lower.includes('doe')) next.eyeShape = 'bright';
  else if (lower.includes('sharp eye')) next.eyeShape = 'sharp';
  else if (lower.includes('calm eye') || lower.includes('gentle eye')) next.eyeShape = 'calm';
  else if (lower.includes('fierce eye')) next.eyeShape = 'fierce';

  if (lower.includes('green eye') || lower.includes('emerald')) next.eyeColor = '#5B824E';
  else if (lower.includes('blue eye') || lower.includes('ice eye')) next.eyeColor = '#4F7FA3';
  else if (lower.includes('amber') || lower.includes('orange eye')) next.eyeColor = '#C96828';
  else if (lower.includes('gold eye') || lower.includes('yellow eye')) next.eyeColor = '#D49A3A';
  else if (lower.includes('red eye')) next.eyeColor = '#9E3118';
  else if (lower.includes('purple eye') || lower.includes('violet eye')) next.eyeColor = '#8E62A8';
  else if (lower.includes('brown eye')) next.eyeColor = '#7A5236';

  if (lower.includes('deep skin') || lower.includes('dark skin')) next.skinTone = '#543421';
  else if (lower.includes('rich brown')) next.skinTone = '#7B4F32';
  else if (lower.includes('bronze') || lower.includes('tan') || lower.includes('olive')) next.skinTone = '#A67350';
  else if (lower.includes('light') || lower.includes('fair')) next.skinTone = '#E0B896';
  else if (lower.includes('pale')) next.skinTone = '#F1D4BA';

  if (lower.includes('cloak') || lower.includes('cape')) next.outfitStyle = 'ranger_cloak';
  else if (lower.includes('tunic')) next.outfitStyle = 'forest_tunic';
  else if (lower.includes('fur') || lower.includes('mantle')) next.outfitStyle = 'fur_mantle';
  else if (lower.includes('vest')) next.outfitStyle = 'field_vest';
  else if (lower.includes('coat')) next.outfitStyle = 'hunter_coat';
  else if (lower.includes('jacket')) next.outfitStyle = 'leather_jacket';

  if (lower.includes('stubble') || lower.includes('beard')) next.stubble = true;

  if (lower.includes('claw')) next.scar = 'fang_mark';
  else if (lower.includes('cheek')) next.scar = 'cheek_cut';
  else if (lower.includes('nose') || lower.includes('bridge')) next.scar = 'bridge_scar';
  else if (lower.includes('scar')) next.scar = 'brow_slash';

  if (lower.includes('hood')) next.accessory = 'hood';
  else if (lower.includes('bandana') || lower.includes('scarf')) next.accessory = 'bandana';
  else if (lower.includes('paint')) next.accessory = 'war_paint';
  else if (lower.includes('hoop') || lower.includes('earring')) next.accessory = 'ear_rings';
  else if (lower.includes('fang') || lower.includes('pendant') || lower.includes('necklace')) next.accessory = 'tiger_pendant';

  if (lower.includes('bow') || lower.includes('archer')) next.weapon = 'bow';
  else if (lower.includes('spear')) next.weapon = 'spear';
  else if (lower.includes('axe') || lower.includes('hatchet')) next.weapon = 'hatchet';
  else if (lower.includes('dagger') || lower.includes('blade')) next.weapon = 'dagger';

  if (lower.includes('moon') || lower.includes('night')) next.backdrop = 'moon_pines';
  else if (lower.includes('dusk') || lower.includes('sunset')) next.backdrop = 'amber_dusk';
  else if (lower.includes('fire') || lower.includes('ember')) next.backdrop = 'hearth_fire';
  else if (lower.includes('dawn') || lower.includes('sun')) next.backdrop = 'forest_dawn';

  if (lower.includes('strong') || lower.includes('heavy') || lower.includes('bruiser')) archetype = 'bruiser';
  else if (lower.includes('stealth') || lower.includes('fast') || lower.includes('stalker')) archetype = 'stalker';
  else if (lower.includes('warden') || lower.includes('tough') || lower.includes('gentle')) archetype = 'warden';

  return { appearance: next, archetype };
}

function PointBuyStatRow({
  label,
  value,
  displayText,
  canDecrease,
  canIncrease,
  editable,
  onDecrease,
  onIncrease,
}: {
  label: string;
  value: number;
  displayText?: string;
  canDecrease: boolean;
  canIncrease: boolean;
  editable: boolean;
  onDecrease: () => void;
  onIncrease: () => void;
}) {
  const segments = 5;
  const filledRatio = Math.min(1, value / STAT_MAX_VALUE);
  const exactFilled = filledRatio * segments;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-[#3B2E17]">{label}</span>
        <div className="flex items-center gap-1.5">
          {editable && (
            <button
              type="button"
              disabled={!canDecrease}
              onClick={onDecrease}
              aria-label={`Decrease ${label}`}
              className="inline-flex h-5 w-5 items-center justify-center rounded border border-[#B99E5C] bg-[#FAF2DB] text-[#4C3A1E] hover:bg-[#EFE0B8] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <Minus className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
          <span className="min-w-[44px] text-right font-mono font-bold tabular-nums text-[#2E461F]">
            {displayText ?? value}
          </span>
          {editable && (
            <button
              type="button"
              disabled={!canIncrease}
              onClick={onIncrease}
              aria-label={`Increase ${label}`}
              className="inline-flex h-5 w-5 items-center justify-center rounded border border-[#B99E5C] bg-[#FAF2DB] text-[#4C3A1E] hover:bg-[#EFE0B8] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
      <div className="grid grid-cols-5 gap-1">
        {Array.from({ length: segments }).map((_, i) => {
          const fill = Math.max(0, Math.min(1, exactFilled - i));
          return (
            <div
              key={i}
              className="h-2 overflow-hidden rounded-[3px] border border-[#9E8852] bg-[#EBE1C2]"
            >
              <div
                className="h-full bg-gradient-to-b from-[#799D44] to-[#4E6D28] transition-all duration-150"
                style={{ width: `${fill * 100}%` }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ParchmentSwatches({
  label,
  colors,
  value,
  onChange,
}: {
  label: string;
  colors: string[];
  value: string;
  onChange: (c: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[#6A5735]">{label}</p>
        <label className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#5E4A29] cursor-pointer">
          <span>Custom</span>
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label={`Custom ${label}`}
            className="h-5 w-6 cursor-pointer rounded border border-[#CBB374] bg-transparent p-0"
          />
        </label>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {colors.map((c) => {
          const active = value.toLowerCase() === c.toLowerCase();
          return (
            <button
              key={c}
              type="button"
              onClick={() => onChange(c)}
              aria-label={`${label} ${c}`}
              className={`h-6 w-6 rounded-full border-2 transition-transform cursor-pointer ${
                active ? 'scale-110 border-[#4A682D] ring-2 ring-[#E8C766]' : 'border-[#CBB374]'
              }`}
              style={{ backgroundColor: c }}
            />
          );
        })}
      </div>
    </div>
  );
}

function ParchmentSelectGrid<T extends string>({
  label,
  options,
  value,
  onChange,
  extraControl,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (val: T) => void;
  extraControl?: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[#6A5735]">{label}</p>
        {extraControl}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => {
          const active = opt.id === value;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange(opt.id)}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                active
                  ? 'border-[#C29732] bg-[#4F6D34] text-[#FFFDF5]'
                  : 'border-[#D1BA7B] bg-[#FAF3DE] text-[#4C3C20] hover:bg-[#F3E6C3]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function CharacterCreator({
  onBack,
  onCreate,
  initialCharacter,
  initialTab = 'customize',
  isEditingExisting = false,
}: {
  onBack: () => void;
  onCreate: (character: PlayerCharacter) => void;
  initialCharacter?: PlayerCharacter;
  initialTab?: 'customize' | 'equip' | 'stats';
  isEditingExisting?: boolean;
}) {
  const portraitSvgRef = useRef<SVGSVGElement | null>(null);
  const [studioMode, setStudioMode] = useState<'customize' | 'equip' | 'stats'>(initialTab);
  const [gender, setGender] = useState<PlayerGender>(
    initialCharacter?.gender ?? initialCharacter?.appearance?.gender ?? 'female'
  );
  const [name, setName] = useState(initialCharacter?.name ?? 'Freya');
  const [editingName, setEditingName] = useState(false);
  const [title, setTitle] = useState(initialCharacter?.title ?? 'Protector');
  const [pronouns, setPronouns] = useState(initialCharacter?.pronouns ?? 'she/her');
  const [bio, setBio] = useState(
    initialCharacter?.bio ?? 'You stand between harm and the pride. Steadfast, watchful, and true.'
  );
  const [archetype, setArchetype] = useState<PlayerArchetype>(
    initialCharacter?.archetype ?? 'balanced'
  );
  const [allocatedStats, setAllocatedStats] = useState<AllocatedStats>(
    initialCharacter?.allocatedStats ?? getAllocationFromArchetype(initialCharacter?.archetype ?? 'balanced')
  );
  const [appearance, setAppearance] = useState<CustomAppearance>(() => ({
    ...(initialCharacter?.appearance ?? DEFAULT_CUSTOM_APPEARANCE),
    gender: initialCharacter?.gender ?? initialCharacter?.appearance?.gender ?? 'female',
  }));
  const [showAllHair, setShowAllHair] = useState(false);
  const [showAllOutfits, setShowAllOutfits] = useState(false);
  const [descriptionPrompt, setDescriptionPrompt] = useState('');
  const [appliedNote, setAppliedNote] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  // Final Onyxfang-Style Generated Anime Portrait state
  const [generatingPortrait, setGeneratingPortrait] = useState(false);
  const [generatedPortrait, setGeneratedPortrait] = useState<string | null>(null);
  const [portraitMood, setPortraitMood] = useState<PortraitMood>(
    initialCharacter?.portraitMood ?? 'dawn'
  );

  const hairOptions = useMemo(() => {
    if (showAllHair) return ALL_HAIR_STYLES;
    if (gender === 'male') return MALE_HAIR_STYLES;
    if (gender === 'nonbinary') return NONBINARY_HAIR_STYLES;
    return FEMALE_HAIR_STYLES;
  }, [gender, showAllHair]);

  const outfitOptions = useMemo(() => {
    if (showAllOutfits || gender === 'nonbinary') return ALL_OUTFITS;
    if (gender === 'male') return MALE_OUTFITS;
    return FEMALE_OUTFITS;
  }, [gender, showAllOutfits]);

  const spentPoints = getSpentPoints(allocatedStats);
  const pointsRemaining = Math.max(0, STAT_POINT_POOL - spentPoints);

  const update = <K extends keyof CustomAppearance>(key: K, val: CustomAppearance[K]) => {
    setAppearance((prev) => ({ ...prev, [key]: val }));
  };

  const handleSelectGender = (nextGender: PlayerGender) => {
    setGender(nextGender);
    const gMeta = GENDER_OPTIONS.find((g) => g.id === nextGender)!;
    // Update pronouns smoothly if currently on a standard default
    if (
      pronouns === 'she/her' ||
      pronouns === 'he/him' ||
      pronouns === 'they/them'
    ) {
      setPronouns(gMeta.defaultPronouns);
    }

    const nextHairPool =
      nextGender === 'male'
        ? MALE_HAIR_STYLES
        : nextGender === 'nonbinary'
          ? NONBINARY_HAIR_STYLES
          : FEMALE_HAIR_STYLES;
    const nextOutfitPool =
      nextGender === 'male'
        ? MALE_OUTFITS
        : nextGender === 'nonbinary'
          ? ALL_OUTFITS
          : FEMALE_OUTFITS;

    setAppearance((prev) => {
      const hasHair = nextHairPool.some((h) => h.id === prev.hairStyle);
      const hasOutfit = nextOutfitPool.some((o) => o.id === prev.outfitStyle);
      return {
        ...prev,
        gender: nextGender,
        hairStyle: showAllHair || hasHair ? prev.hairStyle : nextHairPool[0].id,
        outfitStyle: showAllOutfits || hasOutfit ? prev.outfitStyle : nextOutfitPool[0].id,
        stubble: nextGender === 'female' ? false : prev.stubble,
        blushOpacity:
          nextGender === 'male'
            ? Math.min(prev.blushOpacity ?? 0.16, 0.22)
            : prev.blushOpacity ?? 0.26,
      };
    });
  };

  const handleSelectArchetypePreset = (key: PlayerArchetype) => {
    setArchetype(key);
    if (!isEditingExisting) {
      setAllocatedStats(getAllocationFromArchetype(key));
    }
  };

  const handleAdjustStat = (key: keyof AllocatedStats, delta: number) => {
    if (isEditingExisting) return;
    setAllocatedStats((prev) => {
      const current = prev[key];
      const nextVal = current + delta;
      if (delta > 0 && pointsRemaining <= 0) return prev;
      if (nextVal < STAT_BASE_VALUE || nextVal > STAT_MAX_VALUE) return prev;
      return { ...prev, [key]: nextVal };
    });
  };

  const handleResetPoints = () => {
    if (isEditingExisting) return;
    setAllocatedStats({
      strength: STAT_BASE_VALUE,
      speed: STAT_BASE_VALUE,
      agility: STAT_BASE_VALUE,
      endurance: STAT_BASE_VALUE,
      vitality: STAT_BASE_VALUE,
    });
  };

  const handleDescribeGenerate = () => {
    if (!descriptionPrompt.trim()) return;
    const result = parseDescriptionToTraits(descriptionPrompt, { ...appearance, gender });
    if (result.appearance.gender && result.appearance.gender !== gender) {
      setGender(result.appearance.gender);
      const matched = GENDER_OPTIONS.find((g) => g.id === result.appearance.gender);
      if (matched) setPronouns(matched.defaultPronouns);
    }
    setAppearance(result.appearance);
    if (result.archetype && !isEditingExisting) {
      handleSelectArchetypePreset(result.archetype);
    }
    setAppliedNote('Anime avatar updated! Adjust clothes, stats, or expression sliders anytime.');
  };

  const handleRandomize = () => {
    if (!isEditingExisting) {
      const pool = gender === 'male' ? MALE_NAMES : gender === 'female' ? FEMALE_NAMES : NB_NAMES;
      setName(pick(pool));
    }
    setAppearance({
      gender,
      skinTone: pick(SKIN_TONES),
      hairStyle: pick(hairOptions).id,
      hairColor: pick(HAIR_COLORS),
      eyeColor: pick(EYE_COLORS),
      eyeShape: pick(EYE_SHAPES).id,
      outfitStyle: pick(outfitOptions).id,
      outfitColor: pick(OUTFIT_COLORS),
      accentColor: pick(ACCENT_COLORS),
      scar: pick(SCAR_STYLES).id,
      accessory: pick(ACCESSORIES).id,
      weapon: pick(WEAPONS).id,
      backdrop: pick(BACKDROPS).id,
      stubble: gender === 'male' ? Math.random() < 0.35 : false,
      eyeScale: Number((0.92 + Math.random() * 0.2).toFixed(2)),
      browTilt: Math.round((Math.random() - 0.5) * 4),
      blushOpacity: Number((gender === 'male' ? 0.08 + Math.random() * 0.14 : 0.14 + Math.random() * 0.28).toFixed(2)),
    });
    setAppliedNote(null);
  };

  const handleGenerateAnimeVersion = async () => {
    if (!portraitSvgRef.current) {
      handleFinalizeCharacter(undefined);
      return;
    }
    setGeneratingPortrait(true);
    try {
      await new Promise((r) => window.setTimeout(r, 240));
      const dataUrl = await synthesizeOnyxfangAnimePortrait(
        portraitSvgRef.current,
        appearance.backdrop
      );
      setGeneratedPortrait(dataUrl);
    } catch {
      handleFinalizeCharacter(undefined);
    } finally {
      setGeneratingPortrait(false);
    }
  };

  const handleFinalizeCharacter = (finalPortraitSrc: string | undefined) => {
    onCreate({
      mode: isEditingExisting && initialCharacter ? initialCharacter.mode : 'custom',
      gender,
      name: name.trim() || 'Guardian',
      title: title.trim() || 'Protector',
      pronouns: pronouns.trim() || 'they/them',
      bio: bio.trim() || 'You stand between harm and the pride. Steadfast, watchful, and true.',
      archetype,
      allocatedStats,
      portraitSrc: finalPortraitSrc,
      portraitMood,
      appearance: { ...appearance, gender },
    });
  };

  const archStats = ARCHETYPE_STATS[archetype];
  const computedMaxHealth = vitalityToMaxHealth(allocatedStats.vitality);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#1D2B17] text-[#3A2D18]">
      {/* Sunlit Forest Glade Backdrop */}
      <div className="fixed inset-0 pointer-events-none">
        <img src={TITLE_KEY_ART} alt="" className="h-full w-full object-cover opacity-65" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#25371D]/65 via-[#2B3F22]/30 to-[#182413]/75" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen max-w-[1320px] flex-col justify-between gap-4 px-4 py-4 sm:px-6">
        {/* TOP PARCHMENT BAR */}
        <header className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#D4B96A] bg-[#FAF2DB] text-[#4C3A1E] shadow-lg hover:bg-[#FFFDF5] cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Centered Ornate Nameplate */}
          <div className="parchment-panel px-7 py-2 text-center sm:px-10">
            {editingName ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setEditingName(false);
                }}
                className="flex items-center justify-center gap-1.5"
              >
                <input
                  type="text"
                  autoFocus
                  maxLength={24}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="min-h-[32px] w-44 rounded-full border border-[#B59444] bg-[#FFFDF7] px-3 text-center font-serif text-lg font-bold text-[#3A2D18] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#4F6D34] text-white cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </form>
            ) : (
              <div className="flex items-center justify-center gap-2">
                <h1 className="font-serif text-2xl font-bold leading-none text-[#332613] sm:text-3xl">
                  {name || 'Guardian'}
                </h1>
                <button
                  type="button"
                  onClick={() => setEditingName(true)}
                  aria-label="Edit name"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#6E5933] hover:bg-[#E7D8AF] cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
            <p className="mt-1 text-xs font-semibold text-[#66522F]">
              {GENDER_OPTIONS.find((g) => g.id === gender)?.label} · {title || archStats.label} · {pronouns}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowHelp((s) => !s)}
            aria-label="Help"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#D4B96A] bg-[#FAF2DB] text-[#4C3A1E] shadow-lg hover:bg-[#FFFDF5] cursor-pointer"
          >
            <HelpCircle className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        {showHelp && (
          <div className="parchment-panel mx-auto max-w-2xl px-5 py-3 text-center text-xs text-[#4A3B1F]">
            <strong>Stripebound Studio:</strong> Pick your <strong>Gender &amp; Pronouns</strong> (each gender unlocks tailored hairstyles and clothing), customize <strong>Clothes</strong> anytime, spend your <strong>{STAT_POINT_POOL} Stat Points</strong> on the right panel, and click <strong>Generate Anime Version</strong> to render your finished Onyxfang-style portrait!
          </div>
        )}

        {/* CENTER 3-COLUMN STUDIO */}
        <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-12">
          {/* LEFT PARCHMENT BOX */}
          <aside className="parchment-panel p-4 lg:col-span-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="parchment-ribbon px-4 py-1 text-xs sm:text-sm">
                {studioMode === 'customize'
                  ? 'GENDER, HAIR & FACE'
                  : studioMode === 'equip'
                    ? 'CLOTHES & GEAR'
                    : 'PRONOUNS & ROLE'}
              </div>
              <button
                type="button"
                onClick={handleRandomize}
                className="parchment-btn inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
              >
                <Dices className="h-3.5 w-3.5 text-[#4E6D33]" aria-hidden="true" />
                Randomize
              </button>
            </div>

            {studioMode === 'customize' && (
              <div className="space-y-3.5 max-h-[430px] overflow-y-auto pr-1">
                {/* Gender Selector */}
                <div className="parchment-card p-3 space-y-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#6A5735]">
                    Gender &amp; Pronouns
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {GENDER_OPTIONS.map((g) => {
                      const active = gender === g.id;
                      return (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => handleSelectGender(g.id)}
                          className={`rounded-full border px-2 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                            active
                              ? 'border-[#C29732] bg-[#4F6D34] text-[#FFFDF5]'
                              : 'border-[#D1BA7B] bg-[#FAF3DE] text-[#4C3C20] hover:bg-[#F3E6C3]'
                          }`}
                        >
                          {g.label}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex flex-wrap items-center gap-1 pt-0.5">
                    {PRONOUN_CHIPS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPronouns(p)}
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                          pronouns === p
                            ? 'border-[#C29732] bg-[#8E6420] text-[#FFFDF5]'
                            : 'border-[#D1BA7B] bg-[#FFFDF6] text-[#5B492A]'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Describe Auto-Builder */}
                <div className="parchment-card p-3 space-y-1.5">
                  <label
                    htmlFor="describe-look"
                    className="flex items-center gap-1 text-[11px] font-bold text-[#4A3A1E]"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#BA8D26]" aria-hidden="true" />
                    Describe Look (Auto-Apply)
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      id="describe-look"
                      type="text"
                      value={descriptionPrompt}
                      onChange={(e) => setDescriptionPrompt(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleDescribeGenerate();
                      }}
                      placeholder="male undercut, amber eyes, tunic"
                      className="min-h-[34px] flex-1 rounded-full border border-[#C9AF63] bg-[#FFFDF6] px-3 text-xs text-[#3A2D18] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleDescribeGenerate}
                      className="rounded-full border border-[#C9AF63] bg-[#4F6D34] px-3 text-xs font-semibold text-[#FFFDF5] cursor-pointer"
                    >
                      Build
                    </button>
                  </div>
                  {appliedNote && <p className="text-[10px] text-[#4E6D33]">{appliedNote}</p>}
                </div>

                <ParchmentSwatches
                  label="Skin Tone"
                  colors={SKIN_TONES}
                  value={appearance.skinTone}
                  onChange={(c) => update('skinTone', c)}
                />
                <ParchmentSelectGrid
                  label={`Hair Style (${GENDER_OPTIONS.find((g) => g.id === gender)?.label})`}
                  options={hairOptions}
                  value={appearance.hairStyle}
                  onChange={(v) => update('hairStyle', v)}
                  extraControl={
                    <button
                      type="button"
                      onClick={() => setShowAllHair((s) => !s)}
                      className="text-[10px] font-semibold text-[#4E6D33] underline cursor-pointer"
                    >
                      {showAllHair ? 'Gender-only' : 'Show all'}
                    </button>
                  }
                />
                <ParchmentSwatches
                  label="Hair Color"
                  colors={HAIR_COLORS}
                  value={appearance.hairColor}
                  onChange={(c) => update('hairColor', c)}
                />
                <ParchmentSelectGrid
                  label="Eye Shape"
                  options={EYE_SHAPES}
                  value={appearance.eyeShape}
                  onChange={(v) => update('eyeShape', v)}
                />
                <ParchmentSwatches
                  label="Eye Color"
                  colors={EYE_COLORS}
                  value={appearance.eyeColor}
                  onChange={(c) => update('eyeColor', c)}
                />
                <ParchmentSelectGrid
                  label="Scars"
                  options={SCAR_STYLES}
                  value={appearance.scar}
                  onChange={(v) => update('scar', v)}
                />

                {gender !== 'female' && (
                  <div className="parchment-card flex items-center justify-between px-3 py-2">
                    <span className="text-xs font-semibold text-[#4A3A1E]">Light Stubble / Jaw Shadow</span>
                    <button
                      type="button"
                      onClick={() => update('stubble', !appearance.stubble)}
                      className={`rounded-full border px-3 py-0.5 text-[11px] font-bold cursor-pointer ${
                        appearance.stubble
                          ? 'border-[#C29732] bg-[#4F6D34] text-[#FFFDF5]'
                          : 'border-[#D1BA7B] bg-[#FAF3DE] text-[#5B492A]'
                      }`}
                    >
                      {appearance.stubble ? 'On' : 'Off'}
                    </button>
                  </div>
                )}

                {/* Live Anime Expression Sliders */}
                <div className="parchment-card p-3 space-y-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#6A5735]">
                    Expression Sliders
                  </p>
                  <label className="block space-y-1 text-xs text-[#4A3A1E]">
                    <div className="flex justify-between">
                      <span className="font-semibold">Eye Size</span>
                      <span className="font-mono text-[#46632E]">
                        {Math.round((appearance.eyeScale ?? 1) * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.85}
                      max={1.18}
                      step={0.02}
                      value={appearance.eyeScale ?? 1}
                      onChange={(e) => update('eyeScale', parseFloat(e.target.value))}
                      className="w-full accent-[#4F6D34] cursor-pointer"
                    />
                  </label>
                  <label className="block space-y-1 text-xs text-[#4A3A1E]">
                    <div className="flex justify-between">
                      <span className="font-semibold">Brow Expression</span>
                      <span className="font-mono text-[#46632E]">{appearance.browTilt ?? 0}</span>
                    </div>
                    <input
                      type="range"
                      min={-3}
                      max={3}
                      step={0.5}
                      value={appearance.browTilt ?? 0}
                      onChange={(e) => update('browTilt', parseFloat(e.target.value))}
                      className="w-full accent-[#4F6D34] cursor-pointer"
                    />
                  </label>
                  <label className="block space-y-1 text-xs text-[#4A3A1E]">
                    <div className="flex justify-between">
                      <span className="font-semibold">Cheek Blush</span>
                      <span className="font-mono text-[#46632E]">
                        {Math.round((appearance.blushOpacity ?? 0.24) * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={0.6}
                      step={0.02}
                      value={appearance.blushOpacity ?? 0.24}
                      onChange={(e) => update('blushOpacity', parseFloat(e.target.value))}
                      className="w-full accent-[#4F6D34] cursor-pointer"
                    />
                  </label>
                </div>
              </div>
            )}

            {studioMode === 'equip' && (
              <div className="space-y-3.5 max-h-[430px] overflow-y-auto pr-1">
                <ParchmentSelectGrid
                  label={`Clothing & Outfits (${GENDER_OPTIONS.find((g) => g.id === gender)?.label})`}
                  options={outfitOptions}
                  value={appearance.outfitStyle}
                  onChange={(v) => update('outfitStyle', v)}
                  extraControl={
                    gender !== 'nonbinary' ? (
                      <button
                        type="button"
                        onClick={() => setShowAllOutfits((s) => !s)}
                        className="text-[10px] font-semibold text-[#4E6D33] underline cursor-pointer"
                      >
                        {showAllOutfits ? 'Gender-only' : 'Show all'}
                      </button>
                    ) : undefined
                  }
                />
                <ParchmentSwatches
                  label="Outfit Main Color"
                  colors={OUTFIT_COLORS}
                  value={appearance.outfitColor}
                  onChange={(c) => update('outfitColor', c)}
                />
                <ParchmentSelectGrid
                  label="Accessories & Jewelry"
                  options={ACCESSORIES}
                  value={appearance.accessory}
                  onChange={(v) => update('accessory', v)}
                />
                <ParchmentSwatches
                  label="Trim / Strap Color"
                  colors={ACCENT_COLORS}
                  value={appearance.accentColor}
                  onChange={(c) => update('accentColor', c)}
                />
                <ParchmentSelectGrid
                  label="Sidearm / Weapon"
                  options={WEAPONS}
                  value={appearance.weapon}
                  onChange={(v) => update('weapon', v)}
                />
                <ParchmentSelectGrid
                  label="Forest Glade Backdrop"
                  options={BACKDROPS}
                  value={appearance.backdrop}
                  onChange={(v) => update('backdrop', v)}
                />
              </div>
            )}

            {studioMode === 'stats' && (
              <div className="space-y-3 max-h-[430px] overflow-y-auto pr-1">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase text-[#6A5735]">Gender</p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {GENDER_OPTIONS.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => handleSelectGender(g.id)}
                        className={`rounded-full border px-2 py-1 text-[11px] font-bold cursor-pointer ${
                          gender === g.id
                            ? 'border-[#C29732] bg-[#4F6D34] text-[#FFFDF5]'
                            : 'border-[#D1BA7B] bg-[#FAF3DE] text-[#4C3C20]'
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label htmlFor="g-title" className="text-[10px] font-bold uppercase text-[#6A5735]">
                      Title
                    </label>
                    <input
                      id="g-title"
                      type="text"
                      maxLength={28}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="min-h-[34px] w-full rounded-[6px] border border-[#CBB374] bg-[#FFFDF7] px-2.5 text-xs text-[#3A2D18]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="g-pronouns" className="text-[10px] font-bold uppercase text-[#6A5735]">
                      Custom Pronouns
                    </label>
                    <input
                      id="g-pronouns"
                      type="text"
                      maxLength={18}
                      value={pronouns}
                      onChange={(e) => setPronouns(e.target.value)}
                      className="min-h-[34px] w-full rounded-[6px] border border-[#CBB374] bg-[#FFFDF7] px-2.5 text-xs text-[#3A2D18]"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-1">
                  {PRONOUN_CHIPS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPronouns(p)}
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                        pronouns === p
                          ? 'border-[#C29732] bg-[#4F6D34] text-[#FFFDF5]'
                          : 'border-[#D1BA7B] bg-[#FAF3DE] text-[#4C3C20]'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>

                <div className="space-y-1">
                  <label htmlFor="g-bio" className="text-[10px] font-bold uppercase text-[#6A5735]">
                    Bio
                  </label>
                  <textarea
                    id="g-bio"
                    rows={2}
                    maxLength={140}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full rounded-[6px] border border-[#CBB374] bg-[#FFFDF7] p-2 text-xs text-[#3A2D18]"
                  />
                </div>

                {!isEditingExisting && (
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-bold uppercase text-[#6A5735]">
                      Quick-Fill Role Preset (Editable on Right)
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(Object.keys(ARCHETYPE_STATS) as PlayerArchetype[]).map((key) => {
                        const info = ARCHETYPE_STATS[key];
                        const active = archetype === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => handleSelectArchetypePreset(key)}
                            className={`rounded-[8px] border p-2 text-left cursor-pointer ${
                              active
                                ? 'border-[#4F6D34] bg-[#EAF2DC]'
                                : 'border-[#D1BA7B] bg-[#FAF3DE]'
                            }`}
                          >
                            <p className="font-serif text-xs font-bold text-[#332613]">{info.label}</p>
                            <p className="text-[10px] text-[#66522F]">{info.summary}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </aside>

          {/* CENTER LIVE ANIME PORTRAIT */}
          <div className="flex flex-col items-center gap-2 lg:col-span-4">
            <div className="w-full max-w-[380px] overflow-hidden rounded-[18px] border-2 border-[#E2C572] bg-[#1C2A17] shadow-2xl">
              <CharacterPortrait
                svgRef={portraitSvgRef}
                appearance={{ ...appearance, gender }}
                alt={`${name || 'Guardian'} custom anime portrait`}
                className="aspect-square w-full border-none rounded-none"
              />
            </div>
            <p className="rounded-full border border-[#D4B96A]/70 bg-[#23331D]/85 px-3.5 py-1 text-[11px] font-medium text-[#F5ECD1]">
              Live Anime Preview · Matches Onyxfang’s Forest Style
            </p>
          </div>

          {/* RIGHT PARCHMENT POINT-BUY STATS & ROLE CARDS */}
          <aside className="space-y-4 lg:col-span-4">
            <div className="parchment-panel p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="parchment-ribbon px-4 py-1 text-xs sm:text-sm">STAT POINTS</div>
                {!isEditingExisting ? (
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-bold ${
                        pointsRemaining > 0
                          ? 'border-[#C29732] bg-[#4F6D34] text-[#FFFDF5]'
                          : 'border-[#B9A46B] bg-[#EFE4C2] text-[#4C3A1E]'
                      }`}
                    >
                      {pointsRemaining} pts left
                    </span>
                    <button
                      type="button"
                      onClick={handleResetPoints}
                      title="Reset allocated stat points"
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#CBB374] bg-[#FAF3DE] text-[#5B492A] hover:bg-[#EFE0B8] cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <span className="text-[10px] font-semibold text-[#66522F]">
                    Active Run Stats
                  </span>
                )}
              </div>

              <div className="space-y-2.5">
                <PointBuyStatRow
                  label="Strength"
                  value={allocatedStats.strength}
                  editable={!isEditingExisting}
                  canDecrease={allocatedStats.strength > STAT_BASE_VALUE}
                  canIncrease={pointsRemaining > 0 && allocatedStats.strength < STAT_MAX_VALUE}
                  onDecrease={() => handleAdjustStat('strength', -1)}
                  onIncrease={() => handleAdjustStat('strength', 1)}
                />
                <PointBuyStatRow
                  label="Speed"
                  value={allocatedStats.speed}
                  editable={!isEditingExisting}
                  canDecrease={allocatedStats.speed > STAT_BASE_VALUE}
                  canIncrease={pointsRemaining > 0 && allocatedStats.speed < STAT_MAX_VALUE}
                  onDecrease={() => handleAdjustStat('speed', -1)}
                  onIncrease={() => handleAdjustStat('speed', 1)}
                />
                <PointBuyStatRow
                  label="Agility"
                  value={allocatedStats.agility}
                  editable={!isEditingExisting}
                  canDecrease={allocatedStats.agility > STAT_BASE_VALUE}
                  canIncrease={pointsRemaining > 0 && allocatedStats.agility < STAT_MAX_VALUE}
                  onDecrease={() => handleAdjustStat('agility', -1)}
                  onIncrease={() => handleAdjustStat('agility', 1)}
                />
                <PointBuyStatRow
                  label="Endurance"
                  value={allocatedStats.endurance}
                  editable={!isEditingExisting}
                  canDecrease={allocatedStats.endurance > STAT_BASE_VALUE}
                  canIncrease={pointsRemaining > 0 && allocatedStats.endurance < STAT_MAX_VALUE}
                  onDecrease={() => handleAdjustStat('endurance', -1)}
                  onIncrease={() => handleAdjustStat('endurance', 1)}
                />
                <PointBuyStatRow
                  label="Health (Max HP)"
                  value={allocatedStats.vitality}
                  displayText={`${computedMaxHealth}`}
                  editable={!isEditingExisting}
                  canDecrease={allocatedStats.vitality > STAT_BASE_VALUE}
                  canIncrease={pointsRemaining > 0 && allocatedStats.vitality < STAT_MAX_VALUE}
                  onDecrease={() => handleAdjustStat('vitality', -1)}
                  onIncrease={() => handleAdjustStat('vitality', 1)}
                />
              </div>
              <p className="pt-0.5 text-center font-serif text-[11px] italic text-[#635132]">
                {pointsRemaining > 0 && !isEditingExisting
                  ? `You have ${pointsRemaining} stat points ready to spend above.`
                  : '“A protector’s strength is measured in more than steel.”'}
              </p>
            </div>

            <div className="parchment-panel p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-1">
                  <p className="font-serif text-sm font-bold uppercase tracking-wide text-[#332613]">
                    {archStats.label} · {pronouns}
                  </p>
                  <p className="text-xs leading-relaxed text-[#5B492A]">
                    {bio || archStats.summary}
                  </p>
                </div>
                <svg
                  viewBox="0 0 64 56"
                  className="h-14 w-16 shrink-0 text-[#9B8147]"
                  aria-hidden="true"
                >
                  <path
                    d="M12 42 Q18 18 32 14 Q48 16 54 32 L46 46 Q32 48 16 44 Z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path d="M22 22 L28 32 M32 18 L34 32 M40 22 L42 32" stroke="currentColor" strokeWidth="1.4" />
                </svg>
              </div>
            </div>
          </aside>
        </div>

        {/* BOTTOM DOCK */}
        <footer className="flex flex-col items-center gap-2 pb-1">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setStudioMode('customize')}
              className={`inline-flex min-h-[44px] items-center gap-2 px-5 font-serif text-sm font-bold uppercase tracking-wide cursor-pointer ${
                studioMode === 'customize' ? 'parchment-btn-active rounded-full' : 'parchment-btn'
              }`}
            >
              <Paintbrush className="h-4 w-4" aria-hidden="true" />
              Look
            </button>

            <button
              type="button"
              onClick={() => setStudioMode('equip')}
              className={`inline-flex min-h-[44px] items-center gap-2 px-5 font-serif text-sm font-bold uppercase tracking-wide cursor-pointer ${
                studioMode === 'equip' ? 'parchment-btn-active rounded-full' : 'parchment-btn'
              }`}
            >
              <Shirt className="h-4 w-4" aria-hidden="true" />
              Clothes
            </button>

            <button
              type="button"
              onClick={() => setStudioMode('stats')}
              className={`inline-flex min-h-[44px] items-center gap-2 px-5 font-serif text-sm font-bold uppercase tracking-wide cursor-pointer ${
                studioMode === 'stats' ? 'parchment-btn-active rounded-full' : 'parchment-btn'
              }`}
            >
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              Pronouns &amp; Bio
            </button>

            <button
              type="button"
              disabled={generatingPortrait}
              onClick={handleGenerateAnimeVersion}
              className="forest-menu-btn forest-menu-btn-primary inline-flex min-h-[44px] items-center gap-2 px-6 font-serif text-sm font-bold cursor-pointer disabled:opacity-60"
            >
              <Wand2 className="h-4 w-4" aria-hidden="true" />
              <span>
                {generatingPortrait
                  ? 'Illustrating Portrait…'
                  : isEditingExisting
                    ? 'Generate Anime Look & Save'
                    : 'Generate Anime Portrait'}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <p className="font-serif text-xs italic text-[#F5ECD1] drop-shadow">
            When finished, your customized character is illustrated in Onyxfang’s anime forest style.
          </p>
        </footer>
      </div>

      {/* FINAL GENERATED ANIME PORTRAIT MODAL (Onyxfang Style Finish) */}
      {generatedPortrait && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#121C10]/82 p-4 backdrop-blur-sm"
        >
          <div className="parchment-panel w-full max-w-xl p-6 space-y-5 text-[#3A2D18]">
            <div className="text-center space-y-1">
              <div className="parchment-ribbon mx-auto inline-block px-5 py-1 text-xs">
                ONYXFANG-STYLE ANIME PORTRAIT READY
              </div>
              <h2 className="font-serif text-2xl font-bold text-[#332613]">
                {name || 'Guardian'} ({pronouns})
              </h2>
              <p className="text-xs text-[#66522F]">
                Illustrated with sunlit forest cel-shading matching Onyxfang’s sanctuary style.
              </p>
            </div>

            <div className="mx-auto w-full max-w-[300px] overflow-hidden rounded-[14px] border-2 border-[#C29732] bg-[#1C2A17] shadow-xl">
              <img
                src={generatedPortrait}
                alt={`${name} anime portrait in Onyxfang style`}
                className="aspect-square w-full object-cover"
                style={{
                  filter: PORTRAIT_MOOD_FILTERS[portraitMood]?.filter ?? 'none',
                }}
              />
            </div>

            <div className="space-y-1.5 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#6A5735]">
                Forest Glade Lighting
              </p>
              <div className="flex flex-wrap justify-center gap-1.5">
                {(Object.keys(PORTRAIT_MOOD_FILTERS) as PortraitMood[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPortraitMood(m)}
                    className={`rounded-full border px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                      portraitMood === m
                        ? 'border-[#C29732] bg-[#4F6D34] text-[#FFFDF5]'
                        : 'border-[#D1BA7B] bg-[#FAF3DE] text-[#4C3C20]'
                    }`}
                  >
                    {PORTRAIT_MOOD_FILTERS[m].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setGeneratedPortrait(null)}
                className="parchment-btn min-h-[42px] px-5 font-serif text-sm font-bold cursor-pointer"
              >
                Edit Clothes / Traits
              </button>
              <button
                type="button"
                onClick={() => handleFinalizeCharacter(generatedPortrait)}
                className="forest-menu-btn forest-menu-btn-primary inline-flex min-h-[42px] items-center gap-2 px-6 font-serif text-sm font-bold cursor-pointer"
              >
                <span>{isEditingExisting ? 'Save & Return' : 'Enter Stripebound'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
