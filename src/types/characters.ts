export type CharacterId = 'blaze' | 'onyxfang';

export type PlateCategory = 'duo' | CharacterId;

export interface TraitEntry {
  id: string;
  label: string;
  value: string;
}

export interface PaletteSwatch {
  id: string;
  name: string;
  role: string;
  hex: string;
}

export interface ReferencePlate {
  id: string;
  title: string;
  subtitle: string;
  category: PlateCategory;
  aspectRatio: '16:9' | '3:4';
  src: string;
  alt: string;
  objectPosition?: string;
  prompt: string;
  caption: string;
}

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  epithet: string;
  accentHex: string;
  summary: string;
  traits: TraitEntry[];
  palette: PaletteSwatch[];
  notes: string;
  artPrompt: string;
  primaryPlateId: string;
  secondaryPlateId: string;
}
