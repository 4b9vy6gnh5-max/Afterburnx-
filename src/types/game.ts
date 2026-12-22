export type LocationId =
  | 'deep_forest'
  | 'poacher_camp'
  | 'circus_grounds'
  | 'town_edge'
  | 'blaze_house'
  | 'boss_compound'
  | 'open_graves';

export type ActiveCharacterId = 'onyxfang' | 'blaze' | 'iris' | 'boss';

export type NpcStatus =
  | 'unmet'
  | 'nearby'
  | 'ally'
  | 'recovering_hub'
  | 'active_enemy'
  | 'defeated';

export interface StatValues {
  health: number;
  injurySeverity: number;
  fury: number;
  stealth: number;
  combat: number;
  tigerBond: number;
  reputation: number;
}

export interface StatDeltas {
  health?: number;
  injurySeverity?: number;
  fury?: number;
  stealth?: number;
  combat?: number;
  tigerBond?: number;
  reputation?: number;
}

export interface WorldLocation {
  id: LocationId;
  name: string;
  shortName: string;
  subtitle: string;
  description: string;
  image: string;
  mapX: number;
  mapY: number;
  connectedTo: LocationId[];
}

export interface CastMember {
  id: ActiveCharacterId;
  name: string;
  role: string;
  portrait: string;
  secondaryPortrait?: string;
  appearance: string;
  bio: string;
}

export interface StoryEntry {
  id: string;
  turn: number;
  role: 'narrator' | 'player';
  text: string;
  locationId: LocationId;
  sceneBeat?: string;
  speaker?: ActiveCharacterId;
  statDeltas?: StatDeltas;
  worldNote?: string;
}

export interface GameState {
  turn: number;
  started: boolean;
  locationId: LocationId;
  activeCharacter: ActiveCharacterId;
  sceneBeat: string;
  stats: StatValues;
  wounds: string[];
  tigersSaved: number;
  tigersLost: number;
  campsDestroyed: number;
  activePoacherCamps: number;
  worldScars: string[];
  choices: string[];
  blazeStatus: NpcStatus;
  irisStatus: NpcStatus;
  bossStatus: NpcStatus;
  entries: StoryEntry[];
  locationStates: Record<LocationId, string>;
  bossDefeated: boolean;
  isGameOver: boolean;
  endingSummary?: string;
  captureArcCompleted: boolean;
}

export interface TurnApiResponse {
  narration: string;
  sceneBeat: string;
  activeLocationId: LocationId;
  activeCharacter: ActiveCharacterId;
  choices: string[];
  statDeltas: StatDeltas;
  newWound?: string | null;
  healedWound?: string | null;
  tigersSavedDelta?: number;
  tigersLostDelta?: number;
  campsDestroyedDelta?: number;
  activePoacherCampsDelta?: number;
  worldScarAdded?: string | null;
  locationConditionUpdate?: string | null;
  blazeStatus?: NpcStatus | null;
  irisStatus?: NpcStatus | null;
  bossStatus?: NpcStatus | null;
  captureArcCompleted?: boolean;
  bossDefeated?: boolean;
  isGameOver?: boolean;
  endingSummary?: string | null;
}
