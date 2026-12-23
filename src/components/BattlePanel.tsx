import { useState } from 'react';
import { Crosshair, Flame, PawPrint, Shield, Swords, User } from 'lucide-react';
import { BATTLE_MOVES, TIGER_MOVES, type BattleMoveId } from '../game/battle';
import { BATTLE_SCENES } from '../game/content';
import { describeGenetics } from '../game/genetics';
import type { ActiveFighterMode, BattleState, LiodenGameState, Tiger } from '../types/lioden';
import { ArtworkImage } from './ArtworkImage';
import { TigerPortrait } from './TigerPortrait';

interface BattlePanelProps {
  gameState: LiodenGameState;
  battle: BattleState;
  onMove: (moveId: BattleMoveId, targetId: string) => void;
  onSwitchFighter: (mode: ActiveFighterMode) => void;
  onClaimVictory: (renamedTiger?: { tiger: Tiger; name: string }) => void;
}

export function BattlePanel({
  gameState,
  battle,
  onMove,
  onSwitchFighter,
  onClaimVictory,
}: BattlePanelProps) {
  const living = battle.enemies.filter((e) => !e.defeated && !e.fled);
  const [selectedTargetId, setSelectedTargetId] = useState<string>(living[0]?.id ?? '');
  const [rescueName, setRescueName] = useState<string>(
    battle.rewards?.rescueTiger?.name ?? ''
  );

  const activeTargetId =
    living.some((e) => e.id === selectedTargetId) ? selectedTargetId : living[0]?.id ?? '';

  // Choose dramatic 16:9 battle scene based on active fighter & location
  const isCampZone =
    battle.areaId === 'broken_camps' ||
    battle.areaId === 'forest_edge' ||
    battle.areaId === 'circus_grounds' ||
    battle.areaId === 'black_market_compound';
  const sceneSrc =
    battle.activeFighter === 'tiger'
      ? BATTLE_SCENES.tigerForest
      : isCampZone
        ? BATTLE_SCENES.campClash
        : BATTLE_SCENES.guardianForest;

  if (battle.outcome === 'victory' && battle.rewards) {
    const r = battle.rewards;
    return (
      <div className="lioden-panel">
        <div className="lioden-panel-header px-5 py-2.5 text-base">
          Victory — The Clearing Goes Quiet
        </div>
        <div className="space-y-5 p-6">
          <div className="space-y-2 border-y border-[#475E38] py-4 text-sm text-[#DCE6C9]">
            {battle.log.slice(-5).map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs tabular-nums text-[#F5F2E4]">
            <span className="text-[#F2D985]">+{r.money} Money</span>
            <span>+{r.xp} XP</span>
            {r.meat ? <span>+{r.meat} Meat</span> : null}
            {r.ammo ? <span>+{r.ammo} Ammo</span> : null}
            {r.bandages ? <span>+{r.bandages} Bandage</span> : null}
            {r.chest ? (
              <span className="text-[#F7E5A2]">+1 {r.chest.toUpperCase()} Chest</span>
            ) : null}
            {r.leveledUp ? <span className="text-[#E3A74E]">Level Up!</span> : null}
          </div>

          {r.rescueTiger && (
            <div className="grid grid-cols-1 gap-5 rounded-[8px] border border-[#789259] bg-[#1C2819] p-4 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <TigerPortrait tiger={r.rescueTiger} className="aspect-[4/3] border-[#6E8554]" />
              </div>
              <div className="flex flex-col justify-between gap-3 sm:col-span-8">
                <div>
                  <p className="text-xs font-semibold text-[#F2D985]">Tiger Freed &amp; Ready to Name</p>
                  <p className="mt-1 text-sm font-medium text-[#F5F2E4]">
                    {r.rescueTiger.age} {r.rescueTiger.sex}
                  </p>
                  <p className="mt-1 text-xs text-[#BED0A7]">
                    {describeGenetics(r.rescueTiger.genetics)}
                  </p>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-[#BED0A7]" htmlFor="battle-rescue-name">
                    Name this tiger for your Den
                  </label>
                  <input
                    id="battle-rescue-name"
                    type="text"
                    value={rescueName}
                    onChange={(e) => setRescueName(e.target.value)}
                    placeholder={r.rescueTiger.name}
                    className="min-h-[38px] w-full rounded-full border border-[#759056] bg-[#162013] px-4 text-sm text-[#F5F2E4] focus:border-[#F2D985] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() =>
              onClaimVictory(
                r.rescueTiger
                  ? { tiger: r.rescueTiger, name: rescueName.trim() || r.rescueTiger.name }
                  : undefined
              )
            }
            className="forest-menu-btn forest-menu-btn-primary min-h-[42px] px-6 text-sm font-semibold cursor-pointer"
          >
            {r.rescueTiger ? 'Bring Tiger to Den & Continue' : 'Collect Loot & Continue'}
          </button>
        </div>
      </div>
    );
  }

  const canUseTiger = Boolean(battle.tigerPresent || battle.wildAllyTiger);
  const tigerLabel = battle.tigerPresent?.name ?? 'Sanctuary Tigress';
  const isEnemyTurn = battle.phase === 'enemy_pending';
  const anim = battle.lastAnimation;
  const playerLunge =
    anim && (anim.attacker === 'guardian' || anim.attacker === 'tiger') ? 'anim-lunge-right' : '';
  const playerShake = anim && anim.attacker === 'enemy' ? 'anim-shake' : '';
  const enemyShake =
    anim && (anim.attacker === 'guardian' || anim.attacker === 'tiger') ? 'anim-shake' : '';
  const enemyLunge = anim && anim.attacker === 'enemy' ? 'anim-lunge-left' : '';

  const groups: { name: 'Dagger' | 'Pistol' | 'Fury' | 'Utility'; icon: typeof Swords }[] = [
    { name: 'Dagger', icon: Swords },
    { name: 'Pistol', icon: Crosshair },
    { name: 'Fury', icon: Flame },
    { name: 'Utility', icon: Shield },
  ];

  return (
    <div className="lioden-panel">
      <div className="lioden-panel-header flex flex-wrap items-center justify-between gap-3 px-5 py-2.5 text-base">
        <span>Battle — Round {battle.turn}</span>
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs font-normal tabular-nums text-[#F5F2E4]">
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              isEnemyTurn
                ? 'bg-[#A63D32] text-[#FFF3F0]'
                : 'bg-[#4C6E33] text-[#F7E9AD]'
            }`}
          >
            {isEnemyTurn ? 'POACHERS’ TURN…' : 'YOUR TURN'}
          </span>
          <span className="text-[#F8A093]">
            HP {gameState.stats.health}/{gameState.stats.maxHealth}
          </span>
          <span className="text-[#F2C978]">Fury {gameState.stats.fury}</span>
          <span>Ammo {gameState.inventory.ammo}</span>
        </div>
      </div>

      {/* Live Visual 16:9 Battle Stage */}
      <div className="relative h-56 w-full overflow-hidden border-b border-[#6E8554] bg-[#162013] sm:h-72">
        <div key={sceneSrc} className={`h-full w-full transition-all duration-300 ${playerLunge || enemyLunge}`}>
          <ArtworkImage
            src={sceneSrc}
            alt={
              battle.activeFighter === 'tiger'
                ? 'Fierce tiger leaping to battle poachers in the forest'
                : 'Onyxfang clashing with poachers on the sunlit trail'
            }
            objectPosition="center 30%"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#1D2B19] via-transparent to-[#162013]/35" />

        {/* Active Fighter Switcher Floating Pill Bar */}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isEnemyTurn}
            onClick={() => onSwitchFighter('guardian')}
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold backdrop-blur-xs transition-colors cursor-pointer disabled:opacity-60 ${
              battle.activeFighter === 'guardian'
                ? 'border-[#F0D67C] bg-[#3E5A28]/95 text-[#FFFDF5]'
                : 'border-[#8EA862]/70 bg-[#1B2817]/80 text-[#DCE6C9] hover:border-[#F0D67C]'
            }`}
          >
            <User className="h-3.5 w-3.5" aria-hidden="true" />
            {gameState.player.name}
          </button>

          {canUseTiger && (
            <button
              type="button"
              disabled={isEnemyTurn}
              onClick={() => onSwitchFighter('tiger')}
              className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold backdrop-blur-xs transition-colors cursor-pointer disabled:opacity-60 ${
                battle.activeFighter === 'tiger'
                  ? 'border-[#F0D67C] bg-[#8E5B22]/95 text-[#FFFDF5]'
                  : 'border-[#8EA862]/70 bg-[#1B2817]/80 text-[#DCE6C9] hover:border-[#F0D67C]'
              }`}
            >
              <PawPrint className="h-3.5 w-3.5 text-[#F6E299]" aria-hidden="true" />
              Switch to {tigerLabel}
            </button>
          )}
        </div>

        {/* Floating Damage Popup */}
        {anim && (
          <div
            key={anim.id}
            className={`anim-float-dmg pointer-events-none absolute top-1/2 font-serif text-3xl font-bold drop-shadow-[0_3px_6px_rgba(0,0,0,0.9)] ${
              anim.attacker === 'enemy' ? 'left-[26%] text-[#FF8C7D]' : 'left-[72%]'
            } ${
              anim.isHeal
                ? 'text-[#9DF08A]'
                : anim.isCrit
                  ? 'text-[#FFE27A]'
                  : 'text-[#FFFDF5]'
            }`}
          >
            {anim.damageText}
          </div>
        )}

        {/* Stage Caption */}
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between px-4 py-2.5 text-xs text-[#F5ECD1]">
          <span className={playerShake ? 'anim-shake text-[#FFB1A6] font-semibold' : 'font-semibold'}>
            Active: {battle.activeFighter === 'tiger' ? `${tigerLabel} (Tiger)` : gameState.player.name}
          </span>
          <span className="text-[#DCE6C9]">
            {battle.areaId.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
          </span>
        </div>
      </div>

      <div className="space-y-5 p-5">
        {/* Targets */}
        <div className="space-y-2">
          <p className="text-xs text-[#BED0A7]">Select target ({living.length} active)</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {battle.enemies.map((enemy) => {
              const out = enemy.defeated || enemy.fled;
              const selected = enemy.id === activeTargetId && !out;
              const hitNow = anim?.targetEnemyId === enemy.id && enemyShake;
              const pct = Math.max(0, Math.min(100, (enemy.health / enemy.maxHealth) * 100));
              return (
                <button
                  key={enemy.id}
                  type="button"
                  disabled={out || isEnemyTurn}
                  onClick={() => setSelectedTargetId(enemy.id)}
                  className={`rounded-[8px] border p-3.5 text-left transition-colors ${
                    hitNow ? 'anim-shake border-[#FF9B8C] bg-[#3B2621]' : ''
                  } ${
                    out
                      ? 'border-[#37492E] bg-[#1F2B1C] opacity-45'
                      : selected
                        ? 'border-[#F2D985] bg-[#2D4024] cursor-pointer'
                        : 'border-[#6E8554] bg-[#1C2819] hover:border-[#C5B05A] cursor-pointer'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-serif text-sm font-semibold text-[#F5F2E4]">
                      {enemy.name}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[#DCE6C9]">
                      {enemy.defeated ? 'DEFEATED' : enemy.fled ? 'FLED' : `${enemy.health}/${enemy.maxHealth}`}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#BED0A7]">
                    {enemy.weapon}
                    {enemy.bleedTurns > 0 ? ` · Bleeding (${enemy.bleedTurns})` : ''}
                    {enemy.slowedTurns > 0 ? ` · Slowed (${enemy.slowedTurns})` : ''}
                  </p>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full border border-[#475E38] bg-[#162013]">
                    <div
                      className="h-full rounded-full bg-[#C8503F] transition-all duration-200"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* NPC Ally status lines */}
        {(battle.onyxfangJoined || battle.blazeJoined) && (
          <div className="flex flex-wrap gap-3 text-xs font-medium text-[#F7E5A2]">
            {battle.onyxfangJoined && <span>• Onyxfang (NPC Ally) is fighting beside you!</span>}
            {battle.blazeJoined && <span>• Blaze (NPC Ally) has your back!</span>}
          </div>
        )}

        {/* Moves: TIGER or GUARDIAN */}
        {battle.activeFighter === 'tiger' ? (
          <div className="space-y-2.5">
            <p className="flex items-center gap-1.5 border-b border-[#475E38] pb-1 font-serif text-xs font-semibold text-[#F2D985]">
              <PawPrint className="h-3.5 w-3.5" aria-hidden="true" />
              {tigerLabel}’s Moves
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {TIGER_MOVES.map((move) => (
                <button
                  key={move.id}
                  type="button"
                  disabled={isEnemyTurn}
                  onClick={() => onMove(move.id, activeTargetId)}
                  className="flex min-h-[42px] items-center justify-between gap-2 rounded-full border border-[#D9BF6B]/85 bg-[#364A25] px-4 py-2 text-left text-xs transition-colors hover:border-[#FFF0B3] hover:bg-[#466130] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <span className="font-semibold text-[#FFFDF5]">{move.name}</span>
                  <span className="text-[#F4E6B8]">{move.detail}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {groups.map(({ name, icon: Icon }) => {
              const moves = BATTLE_MOVES.filter((m) => m.group === name);
              return (
                <div key={name} className="space-y-2">
                  <p className="flex items-center gap-1.5 border-b border-[#475E38] pb-1 font-serif text-xs font-semibold text-[#F2D985]">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {name} Moves
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {moves.map((move) => {
                      const disabled =
                        isEnemyTurn ||
                        (move.group === 'Pistol' && gameState.inventory.ammo <= 0) ||
                        (move.id === 'tigers_wrath' && gameState.stats.fury < 30) ||
                        (move.id === 'blood_for_blood' && gameState.stats.fury < 15) ||
                        (move.id === 'protect_the_pride' && gameState.stats.fury < 20) ||
                        (move.id === 'bandage' && gameState.inventory.bandages <= 0);

                      return (
                        <button
                          key={move.id}
                          type="button"
                          disabled={disabled}
                          onClick={() => onMove(move.id, activeTargetId)}
                          className="flex min-h-[38px] items-center justify-between gap-2 rounded-full border border-[#6E8554] bg-[#1C2819] px-3.5 py-1.5 text-left text-xs transition-colors hover:border-[#F2D985] hover:bg-[#2E4025] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <span className="font-semibold text-[#F5F2E4]">{move.name}</span>
                          <span className="text-[#BED0A7]">{move.detail}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Battle Feed */}
        <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-[8px] border border-[#6E8554] bg-[#162013] p-3.5 text-xs leading-relaxed text-[#DCE6C9]">
          {battle.log.map((line, i) => (
            <p key={i} className={i === battle.log.length - 1 ? 'font-medium text-[#FFFDF5]' : 'opacity-80'}>
              {line}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
