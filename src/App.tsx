import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Loader2,
  Map,
  RotateCcw,
  Send,
  Users,
  X,
} from 'lucide-react';
import { ArtworkImage } from './components/ArtworkImage';
import { CastModal } from './components/CastModal';
import { StatusPanel } from './components/StatusPanel';
import { TitleScreen } from './components/TitleScreen';
import { WorldMapModal } from './components/WorldMapModal';
import { INITIAL_GAME_STATE, WORLD_LOCATIONS } from './data/world';
import type {
  ActiveCharacterId,
  GameState,
  LocationId,
  StatDeltas,
  StoryEntry,
  TurnApiResponse,
} from './types/game';

const SAVE_KEY = 'tigers-blade-save-v1';

function clamp(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val)));
}

function formatDeltas(deltas?: StatDeltas): string[] {
  if (!deltas) return [];
  const pairs: [keyof StatDeltas, string][] = [
    ['health', 'Health'],
    ['injurySeverity', 'Injury'],
    ['fury', 'Fury'],
    ['tigerBond', 'Tiger Bond'],
    ['stealth', 'Stealth'],
    ['combat', 'Combat'],
    ['reputation', 'Reputation'],
  ];
  const out: string[] = [];
  for (const [key, label] of pairs) {
    const v = deltas[key];
    if (typeof v === 'number' && v !== 0) {
      out.push(`${label} ${v > 0 ? `+${v}` : v}`);
    }
  }
  return out;
}

function loadSavedState(): GameState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || !parsed.stats || !Array.isArray(parsed.entries)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export default function App() {
  const [savedSnapshot, setSavedSnapshot] = useState<GameState | null>(loadSavedState);
  const [gameState, setGameState] = useState<GameState>(INITIAL_GAME_STATE);
  const [actionInput, setActionInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedAction, setLastFailedAction] = useState<string | null>(null);

  const [isMapOpen, setIsMapOpen] = useState(false);
  const [isCastOpen, setIsCastOpen] = useState(false);
  const [castFocusId, setCastFocusId] = useState<ActiveCharacterId>('onyxfang');
  const [isMobileStatusOpen, setIsMobileStatusOpen] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);

  const storyEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!gameState.started) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(gameState));
      setSavedSnapshot(gameState);
    } catch {
      // Ignore quota errors
    }
  }, [gameState]);

  useEffect(() => {
    if (gameState.started && storyEndRef.current) {
      storyEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [gameState.entries.length, isLoading, gameState.started]);

  const handleOpenCast = (focusId: ActiveCharacterId = 'onyxfang') => {
    setCastFocusId(focusId);
    setIsCastOpen(true);
  };

  const handleStartNew = () => {
    const fresh: GameState = {
      ...INITIAL_GAME_STATE,
      started: true,
    };
    setGameState(fresh);
    setErrorMsg(null);
    setLastFailedAction(null);
    setConfirmRestart(false);
  };

  const handleContinue = () => {
    if (savedSnapshot) {
      setGameState({ ...savedSnapshot, started: true });
      setErrorMsg(null);
      setLastFailedAction(null);
    }
  };

  const handleRestartClick = () => {
    if (!confirmRestart) {
      setConfirmRestart(true);
      window.setTimeout(() => setConfirmRestart(false), 3500);
      return;
    }
    handleStartNew();
  };

  const submitAction = async (rawAction: string) => {
    const trimmed = rawAction.trim();
    if (!trimmed || isLoading || gameState.isGameOver) return;

    setIsLoading(true);
    setErrorMsg(null);
    setLastFailedAction(null);
    setActionInput('');

    const playerEntry: StoryEntry = {
      id: `player-${Date.now()}`,
      turn: gameState.turn,
      role: 'player',
      text: trimmed,
      locationId: gameState.locationId,
    };

    const stateForRequest: GameState = {
      ...gameState,
      entries: [...gameState.entries, playerEntry],
    };

    setGameState(stateForRequest);

    try {
      const response = await fetch('/api/game/turn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameState: stateForRequest,
          playerAction: trimmed,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || 'Could not reach the game engine.');
      }

      const result = data as TurnApiResponse;
      const nextLoc: LocationId = WORLD_LOCATIONS[result.activeLocationId]
        ? result.activeLocationId
        : gameState.locationId;

      const d = result.statDeltas ?? {};
      const nextStats = {
        health: clamp(gameState.stats.health + (d.health ?? 0)),
        injurySeverity: clamp(gameState.stats.injurySeverity + (d.injurySeverity ?? 0)),
        fury: clamp(gameState.stats.fury + (d.fury ?? 0)),
        stealth: clamp(gameState.stats.stealth + (d.stealth ?? 0)),
        combat: clamp(gameState.stats.combat + (d.combat ?? 0)),
        tigerBond: clamp(gameState.stats.tigerBond + (d.tigerBond ?? 0)),
        reputation: clamp(gameState.stats.reputation + (d.reputation ?? 0)),
      };

      let nextWounds = [...gameState.wounds];
      if (result.healedWound) {
        const target = result.healedWound.toLowerCase();
        nextWounds = nextWounds.filter((w) => !w.toLowerCase().includes(target));
      }
      if (
        result.newWound &&
        !nextWounds.some((w) => w.toLowerCase() === result.newWound!.toLowerCase())
      ) {
        nextWounds = [...nextWounds.slice(-5), result.newWound];
      }

      const nextWorldScars = [...gameState.worldScars];
      if (
        result.worldScarAdded &&
        !nextWorldScars.includes(result.worldScarAdded)
      ) {
        nextWorldScars.push(result.worldScarAdded);
      }

      const nextLocationStates = { ...gameState.locationStates };
      if (result.locationConditionUpdate) {
        nextLocationStates[nextLoc] = result.locationConditionUpdate;
      }

      const worldNotes: string[] = [];
      if (result.newWound) worldNotes.push(`New wound: ${result.newWound}`);
      if (result.tigersSavedDelta && result.tigersSavedDelta > 0) {
        worldNotes.push(`Tigers saved: +${result.tigersSavedDelta}`);
      }
      if (result.tigersLostDelta && result.tigersLostDelta > 0) {
        worldNotes.push(`Tiger lost: ${result.tigersLostDelta}`);
      }
      if (result.campsDestroyedDelta && result.campsDestroyedDelta > 0) {
        worldNotes.push(`Camp destroyed`);
      }
      if (result.worldScarAdded) {
        worldNotes.push(result.worldScarAdded);
      }

      const narratorEntry: StoryEntry = {
        id: `narrator-${Date.now()}`,
        turn: gameState.turn + 1,
        role: 'narrator',
        text: result.narration,
        locationId: nextLoc,
        sceneBeat: result.sceneBeat,
        speaker: result.activeCharacter,
        statDeltas: d,
        worldNote: worldNotes.length > 0 ? worldNotes.join(' · ') : undefined,
      };

      setGameState((prev) => ({
        ...prev,
        turn: prev.turn + 1,
        locationId: nextLoc,
        activeCharacter: result.activeCharacter ?? prev.activeCharacter,
        sceneBeat: result.sceneBeat ?? prev.sceneBeat,
        stats: nextStats,
        wounds: nextWounds,
        tigersSaved: Math.max(0, prev.tigersSaved + (result.tigersSavedDelta ?? 0)),
        tigersLost: Math.max(0, prev.tigersLost + (result.tigersLostDelta ?? 0)),
        campsDestroyed: Math.max(
          0,
          prev.campsDestroyed + (result.campsDestroyedDelta ?? 0)
        ),
        activePoacherCamps: Math.max(
          0,
          prev.activePoacherCamps + (result.activePoacherCampsDelta ?? 0)
        ),
        worldScars: nextWorldScars,
        locationStates: nextLocationStates,
        choices:
          Array.isArray(result.choices) && result.choices.length > 0
            ? result.choices.slice(0, 4)
            : prev.choices,
        blazeStatus: result.blazeStatus ?? prev.blazeStatus,
        irisStatus: result.irisStatus ?? prev.irisStatus,
        bossStatus: result.bossStatus ?? prev.bossStatus,
        captureArcCompleted: Boolean(
          prev.captureArcCompleted || result.captureArcCompleted
        ),
        bossDefeated: Boolean(prev.bossDefeated || result.bossDefeated),
        isGameOver: Boolean(result.isGameOver || nextStats.health === 0),
        endingSummary: result.endingSummary ?? prev.endingSummary,
        entries: [...prev.entries, narratorEntry],
      }));
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to continue the story right now.';
      setErrorMsg(message);
      setLastFailedAction(trimmed);
      // Roll back the optimistic player entry so retrying stays clean
      setGameState(gameState);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTravel = (locationId: LocationId) => {
    const destination = WORLD_LOCATIONS[locationId];
    submitAction(`Travel to ${destination.name}.`);
  };

  if (!gameState.started) {
    return (
      <>
        <TitleScreen
          hasSavedRun={Boolean(savedSnapshot && savedSnapshot.turn > 1)}
          savedTurn={savedSnapshot?.turn ?? 1}
          onStartNew={handleStartNew}
          onContinue={handleContinue}
          onOpenCast={() => handleOpenCast('onyxfang')}
          onOpenMap={() => setIsMapOpen(true)}
        />
        <WorldMapModal
          isOpen={isMapOpen}
          gameState={savedSnapshot ?? gameState}
          canTravel={false}
          onClose={() => setIsMapOpen(false)}
          onTravel={handleTravel}
        />
        <CastModal
          isOpen={isCastOpen}
          initialFocusId={castFocusId}
          onClose={() => setIsCastOpen(false)}
        />
      </>
    );
  }

  const currentLocation = WORLD_LOCATIONS[gameState.locationId];

  return (
    <div className="min-h-screen bg-[#08080A] text-[#F4F3EF]">
      {/* Sticky Single-Row Header */}
      <header className="sticky top-0 z-30 border-b border-[#1E1E24] bg-[#08080A]/92 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1360px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setGameState((prev) => ({ ...prev, started: false }))}
            className="font-display text-base font-bold tracking-tight text-[#F4F3EF] transition-colors hover:text-[#F5B731] whitespace-nowrap shrink-0 cursor-pointer"
          >
            The Tigers’ Blade
          </button>

          <p className="hidden md:block truncate text-xs text-[#A1A1AA]">
            {currentLocation.name}
            <span className="mx-2 text-[#52525B]" aria-hidden="true">
              ·
            </span>
            {gameState.sceneBeat}
            <span className="mx-2 text-[#52525B]" aria-hidden="true">
              ·
            </span>
            <span className="tabular-nums">Turn {gameState.turn}</span>
          </p>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsMapOpen(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#26262E] bg-[#111115] px-3 py-1.5 text-xs font-medium text-[#E4E4E7] transition-colors hover:bg-[#191920] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Map className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />
              <span className="hidden sm:inline">Map</span>
            </button>
            <button
              type="button"
              onClick={() => handleOpenCast(gameState.activeCharacter)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#26262E] bg-[#111115] px-3 py-1.5 text-xs font-medium text-[#E4E4E7] transition-colors hover:bg-[#191920] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Users className="h-3.5 w-3.5 text-[#A1A1AA]" aria-hidden="true" />
              <span className="hidden sm:inline">Cast</span>
            </button>
            <button
              type="button"
              onClick={() => setIsMobileStatusOpen(true)}
              className="inline-flex lg:hidden min-h-[36px] items-center gap-1.5 rounded-md border border-[#26262E] bg-[#111115] px-3 py-1.5 text-xs font-medium text-[#E4E4E7] transition-colors hover:bg-[#191920] whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Open status panel"
            >
              <Activity className="h-3.5 w-3.5 text-[#EA6B2E]" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleRestartClick}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                confirmRestart
                  ? 'bg-[#EA6B2E] text-[#0A0A0C]'
                  : 'border border-[#26262E] bg-[#111115] text-[#A1A1AA] hover:text-[#F4F3EF]'
              }`}
              title="Start a new run"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">
                {confirmRestart ? 'Confirm Reset' : 'New Run'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <main className="mx-auto grid max-w-[1360px] grid-cols-1 gap-8 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-8">
        {/* Center Narrative Stage */}
        <div className="flex flex-col gap-6 lg:col-span-8">
          {/* Dynamic Location Banner */}
          <div className="relative aspect-[16/7] w-full overflow-hidden rounded-xl border border-[#23232A] bg-[#111115]">
            <ArtworkImage
              src={currentLocation.image}
              alt={currentLocation.name}
              title={currentLocation.name}
              className="transition-opacity duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#08080A] via-[#08080A]/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
              <p className="text-xs font-medium text-[#D4D4D8]">
                {currentLocation.subtitle}
              </p>
              <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
                <h1 className="font-serif text-2xl font-semibold text-[#F4F3EF] sm:text-3xl">
                  {currentLocation.name}
                </h1>
                <span className="text-xs text-[#F5B731]">
                  {gameState.locationStates[gameState.locationId]}
                </span>
              </div>
            </div>
          </div>

          {/* Story Chronicle */}
          <section
            aria-label="Story chronicle"
            className="flex flex-col gap-6 rounded-xl border border-[#1E1E24] bg-[#0C0C0F] p-5 sm:p-8"
          >
            {gameState.entries.map((entry, idx) => {
              const isPlayer = entry.role === 'player';
              const isLatest = idx === gameState.entries.length - 1;
              const deltaLabels = formatDeltas(entry.statDeltas);

              if (isPlayer) {
                return (
                  <div
                    key={entry.id}
                    className="border-y border-[#1E1E24] py-3.5 text-sm text-[#F5B731]"
                  >
                    <span className="mr-2 text-xs font-medium text-[#8A8A94]">
                      You chose:
                    </span>
                    <span className="font-medium text-[#F4F3EF]">{entry.text}</span>
                  </div>
                );
              }

              return (
                <article
                  key={entry.id}
                  className={`space-y-4 ${!isLatest ? 'opacity-75' : ''}`}
                >
                  {entry.sceneBeat && (
                    <p className="text-xs font-medium tracking-wide text-[#A1A1AA]">
                      {entry.sceneBeat}
                      <span className="mx-2 text-[#52525B]" aria-hidden="true">
                        ·
                      </span>
                      Turn <span className="tabular-nums">{entry.turn}</span>
                    </p>
                  )}

                  <div className="space-y-4 font-serif text-[17px] leading-[1.75] text-[#ECEAE3] sm:text-[18px]">
                    {entry.text.split(/\n\n+/).map((para, pIdx) => (
                      <p key={pIdx}>{para}</p>
                    ))}
                  </div>

                  {(deltaLabels.length > 0 || entry.worldNote) && (
                    <div className="pt-2 text-xs text-[#8A8A94]">
                      {deltaLabels.length > 0 && (
                        <p className="font-mono tabular-nums text-[#D4D4D8]">
                          {deltaLabels.join(' · ')}
                        </p>
                      )}
                      {entry.worldNote && (
                        <p className="mt-1 text-[#EA6B2E]">{entry.worldNote}</p>
                      )}
                    </div>
                  )}
                </article>
              );
            })}

            {isLoading && (
              <div className="flex items-center gap-3 py-4 text-sm text-[#A1A1AA]">
                <Loader2 className="h-4 w-4 animate-spin text-[#EA6B2E]" aria-hidden="true" />
                <span>The forest shifts…</span>
              </div>
            )}

            <div ref={storyEndRef} />
          </section>

          {/* Error Banner */}
          {errorMsg && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#5B2525] bg-[#1F1010] px-4 py-3 text-sm text-[#FCA5A5]"
            >
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
              {lastFailedAction && (
                <button
                  type="button"
                  onClick={() => submitAction(lastFailedAction)}
                  className="rounded-md border border-[#7F3232] px-3 py-1 text-xs font-medium text-[#FEE2E2] hover:bg-[#2F1616] cursor-pointer"
                >
                  Retry Action
                </button>
              )}
            </div>
          )}

          {/* Ending Card or Choice Controls */}
          {gameState.isGameOver || gameState.bossDefeated ? (
            <section className="space-y-4 rounded-xl border border-[#2C2C35] bg-[#111115] p-6">
              <h2 className="font-serif text-2xl font-semibold text-[#F4F3EF]">
                {gameState.bossDefeated
                  ? 'The Compound Falls Silent'
                  : 'The Forest Claims Its Blade'}
              </h2>
              <p className="text-sm leading-relaxed text-[#B4B4BC]">
                {gameState.endingSummary ??
                  (gameState.bossDefeated
                    ? 'The syndicate heart has broken. The surviving tigers move back under the ancient canopy.'
                    : 'Your body finally gives out beneath the trees. Every scar told the story of what you refused to abandon.')}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleStartNew}
                  className="min-h-[42px] rounded-md bg-[#EA6B2E] px-5 py-2 text-sm font-semibold text-[#0A0A0C] hover:bg-[#F58246] cursor-pointer"
                >
                  Begin Again
                </button>
                {gameState.bossDefeated && (
                  <button
                    type="button"
                    onClick={() =>
                      setGameState((prev) => ({
                        ...prev,
                        isGameOver: false,
                        bossDefeated: false,
                      }))
                    }
                    className="min-h-[42px] rounded-md border border-[#2C2C35] px-5 py-2 text-sm text-[#E4E4E7] hover:bg-[#191921] cursor-pointer"
                  >
                    Keep Roaming
                  </button>
                )}
              </div>
            </section>
          ) : (
            <section aria-label="Actions" className="space-y-4">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {gameState.choices.map((choice, idx) => (
                  <button
                    key={`${idx}-${choice}`}
                    type="button"
                    disabled={isLoading}
                    onClick={() => submitAction(choice)}
                    className="min-h-[52px] rounded-lg border border-[#26262E] bg-[#111115] px-4 py-3 text-left text-sm leading-snug text-[#F4F3EF] transition-colors duration-150 hover:border-[#EA6B2E] hover:bg-[#18151A] disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA6B2E]"
                  >
                    <span className="mr-2 font-mono text-xs text-[#8A8A94] tabular-nums">
                      {idx + 1}.
                    </span>
                    {choice}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitAction(actionInput);
                }}
                className="flex gap-2.5"
              >
                <input
                  type="text"
                  value={actionInput}
                  disabled={isLoading}
                  onChange={(e) => setActionInput(e.target.value)}
                  placeholder="Or write your own action… What do you do?"
                  className="min-h-[46px] flex-1 rounded-lg border border-[#26262E] bg-[#111115] px-4 text-sm text-[#F4F3EF] placeholder:text-[#71717A] focus:border-[#F5B731] focus:outline-none disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={isLoading || !actionInput.trim()}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#EA6B2E] px-5 text-sm font-semibold text-[#0A0A0C] transition-colors hover:bg-[#F58246] disabled:opacity-40 cursor-pointer"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Act
                </button>
              </form>
            </section>
          )}
        </div>

        {/* Desktop Right Rail */}
        <div className="hidden lg:block lg:col-span-4">
          <div className="sticky top-20">
            <StatusPanel gameState={gameState} onOpenCast={handleOpenCast} />
          </div>
        </div>
      </main>

      {/* Mobile Status Drawer */}
      {isMobileStatusOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Character status"
          className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm lg:hidden"
          onClick={() => setIsMobileStatusOpen(false)}
        >
          <div
            className="scrollbar-thin h-full w-full max-w-xs overflow-y-auto border-l border-[#23232A] bg-[#0B0B0E] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display text-sm font-semibold text-[#F4F3EF]">
                Status &amp; Figures
              </span>
              <button
                type="button"
                onClick={() => setIsMobileStatusOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#A1A1AA] hover:text-[#F4F3EF]"
                aria-label="Close status panel"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <StatusPanel gameState={gameState} onOpenCast={handleOpenCast} />
          </div>
        </div>
      )}

      <WorldMapModal
        isOpen={isMapOpen}
        gameState={gameState}
        canTravel={!isLoading && !gameState.isGameOver}
        onClose={() => setIsMapOpen(false)}
        onTravel={handleTravel}
      />

      <CastModal
        isOpen={isCastOpen}
        initialFocusId={castFocusId}
        onClose={() => setIsCastOpen(false)}
      />
    </div>
  );
}
