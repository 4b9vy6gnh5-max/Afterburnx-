import { PackageOpen, Palette } from 'lucide-react';
import type { LiodenGameState } from '../types/lioden';
import { ApparelIcon } from './ApparelIcon';

interface InventoryPanelProps {
  gameState: LiodenGameState;
  onOpenChest: (tier: 'basic' | 'fine' | 'rare') => void;
}

export function InventoryPanel({ gameState, onOpenChest }: InventoryPanelProps) {
  const { inventory, lastChestResult } = gameState;
  const applicators = inventory.coatApplicators ?? [];

  return (
    <div className="lioden-panel">
      <div className="lioden-panel-header px-5 py-2.5 text-base">
        Hoard &amp; Chests
      </div>

      <div className="space-y-6 p-5">
        {lastChestResult && (
          <div className="rounded-[8px] border border-[#D8BC66] bg-[#293B22] p-4">
            <p className="font-serif text-sm font-semibold text-[#F7E5A2]">
              Opened {lastChestResult.tier.toUpperCase()} Chest!
            </p>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {lastChestResult.apparel.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-2.5 rounded-[6px] border border-[#7D965E] bg-[#1C2819] px-3 py-2 text-xs"
                >
                  <ApparelIcon item={item} className="h-8 w-8 shrink-0" />
                  <div>
                    <p className="font-semibold text-[#F5F2E4]">{item.name}</p>
                    <p className="text-[11px] text-[#BED0A7]">
                      {item.slot} · {item.rarity}
                    </p>
                  </div>
                </div>
              ))}
              {lastChestResult.coatApplicators?.map((app) => (
                <div
                  key={app.id}
                  className="flex items-center gap-2.5 rounded-[6px] border border-[#F0D67C] bg-[#314424] px-3 py-2 text-xs"
                >
                  <span
                    className="h-6 w-6 shrink-0 rounded-full border-2 border-[#F0D67C]"
                    style={{
                      background: `linear-gradient(135deg, ${app.swatch} 55%, ${app.stripeSwatch} 100%)`,
                    }}
                  />
                  <div>
                    <p className="font-semibold text-[#FFF4C2]">{app.name}</p>
                    <p className="text-[11px] text-[#D8E8AF]">
                      Unnatural Coat · Apply in Den
                    </p>
                  </div>
                </div>
              ))}
              {lastChestResult.bonusItem && (
                <div className="rounded-[6px] border border-[#E3A74E] bg-[#2E3B1F] px-3 py-2 text-xs">
                  <p className="font-semibold text-[#F2C978]">
                    {lastChestResult.bonusItem === 'mutagen_charm'
                      ? 'Genetic Mutation Charm'
                      : 'Amber Heat Catalyst'}
                  </p>
                  <p className="text-[11px] text-[#BED0A7]">Use on a tiger in your Den</p>
                </div>
              )}
            </div>
          </div>
        )}

        <section className="space-y-2.5">
          <h3 className="border-b border-[#475E38] pb-1.5 font-serif text-sm font-semibold text-[#F2D985]">
            Chests
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {(
              [
                { tier: 'basic', label: 'Basic Chests', count: inventory.basicChests },
                { tier: 'fine', label: 'Fine Chests', count: inventory.fineChests },
                { tier: 'rare', label: 'Rare Chests', count: inventory.rareChests },
              ] as const
            ).map((c) => (
              <div
                key={c.tier}
                className="flex items-center justify-between gap-3 rounded-[5px] border border-[#6E8554] bg-[#1C2819] p-3.5"
              >
                <div>
                  <p className="text-xs font-semibold text-[#F5F2E4]">{c.label}</p>
                  <p className="font-mono text-[11px] tabular-nums text-[#BED0A7]">
                    Owned: {c.count}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={c.count <= 0}
                  onClick={() => onOpenChest(c.tier)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-[4px] border border-[#F0D67C] bg-[#5C7D3D] px-3 text-xs font-semibold text-[#FFFDF5] disabled:border-[#475E38] disabled:bg-[#1D2919] disabled:text-[#728A5B] cursor-pointer disabled:cursor-not-allowed"
                >
                  <PackageOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  Open
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-2.5">
          <h3 className="flex items-center gap-2 border-b border-[#475E38] pb-1.5 font-serif text-sm font-semibold text-[#F2D985]">
            <Palette className="h-4 w-4" aria-hidden="true" />
            <span>Unnatural Coat Applicators ({applicators.length})</span>
          </h3>
          {applicators.length === 0 ? (
            <p className="text-xs text-[#BED0A7]">
              No coat applicators owned yet. Open Basic, Fine, or Rare Chests to unlock unnatural coat varieties (Snowfrost, Celestial Indigo, Jade Canopy, Bloodmoon, Rose Quartz, Obsidian Eclipse), then apply them to any tiger in your Den!
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {applicators.map((app) => (
                <div
                  key={app.id}
                  className="flex items-start gap-3 rounded-[6px] border border-[#D8BC66] bg-[#1C2819] p-3.5 text-xs"
                >
                  <span
                    className="mt-0.5 h-8 w-8 shrink-0 rounded-full border-2 border-[#E6CA6D]"
                    style={{
                      background: `linear-gradient(135deg, ${app.swatch} 55%, ${app.stripeSwatch} 100%)`,
                    }}
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-[#FFF7DA]">{app.name}</p>
                    <p className="text-[11px] text-[#D8BC66]">
                      {app.coat} · {app.rarity}
                    </p>
                    <p className="mt-1 text-[11px] text-[#BED0A7]">{app.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-2.5">
          <h3 className="border-b border-[#475E38] pb-1.5 font-serif text-sm font-semibold text-[#F2D985]">
            Weapons &amp; Supplies
          </h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-[5px] border border-[#6E8554] bg-[#1C2819] p-3.5 text-xs">
              <p className="text-[#BED0A7]">Primary</p>
              <p className="mt-1 font-semibold text-[#F5F2E4]">Dagger</p>
            </div>
            <div className="rounded-[5px] border border-[#6E8554] bg-[#1C2819] p-3.5 text-xs">
              <p className="text-[#BED0A7]">Sidearm</p>
              <p className="mt-1 font-semibold tabular-nums text-[#F5F2E4]">
                Pistol ({inventory.ammo})
              </p>
            </div>
            <div className="rounded-[5px] border border-[#6E8554] bg-[#1C2819] p-3.5 text-xs">
              <p className="text-[#BED0A7]">Bandages</p>
              <p className="mt-1 font-semibold tabular-nums text-[#F5F2E4]">
                {inventory.bandages}
              </p>
            </div>
            <div className="rounded-[5px] border border-[#6E8554] bg-[#1C2819] p-3.5 text-xs">
              <p className="text-[#BED0A7]">Meat</p>
              <p className="mt-1 font-semibold tabular-nums text-[#F5F2E4]">
                {inventory.meat}
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-2.5">
          <h3 className="border-b border-[#475E38] pb-1.5 font-serif text-sm font-semibold text-[#F2D985]">
            Tiger Apparel ({inventory.apparelItems.length})
          </h3>
          {inventory.apparelItems.length === 0 ? (
            <p className="text-xs text-[#BED0A7]">
              No spare apparel yet. Open chests to collect collars, flowers, scarves, bone jewelry, armor, and atmospheric effects, then equip them on tigers in your Den.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {inventory.apparelItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-3 rounded-[5px] border border-[#6E8554] bg-[#1C2819] p-3.5 text-xs"
                >
                  <ApparelIcon item={item} className="h-10 w-10 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-semibold text-[#F5F2E4]">{item.name}</p>
                    <p className="text-[11px] text-[#D8BC66]">
                      {item.slot} · {item.rarity}
                    </p>
                    <p className="mt-1 text-[11px] text-[#BED0A7]">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
