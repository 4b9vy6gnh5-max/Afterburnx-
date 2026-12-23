import { Package, ShoppingBag } from 'lucide-react';
import { SHOP_ITEMS } from '../game/content';
import type { LiodenGameState, ShopItem } from '../types/lioden';

interface ShopPanelProps {
  gameState: LiodenGameState;
  onBuy: (item: ShopItem) => void;
  onGoInventory: () => void;
}

export function ShopPanel({ gameState, onBuy, onGoInventory }: ShopPanelProps) {
  const unopenedChests =
    gameState.inventory.basicChests +
    gameState.inventory.fineChests +
    gameState.inventory.rareChests;

  return (
    <div className="lioden-panel">
      <div className="lioden-panel-header flex flex-wrap items-center justify-between gap-3 px-5 py-2.5 text-base">
        <span>Territory Shop</span>
        <div className="flex items-center gap-4 text-xs font-normal text-[#F5F2E4]">
          <span className="font-mono tabular-nums text-[#F7E5A2]">
            Money: {gameState.inventory.money}
          </span>
          {unopenedChests > 0 && (
            <button
              type="button"
              onClick={onGoInventory}
              className="inline-flex items-center gap-1.5 rounded-[3px] border border-[#D8BC66] bg-[#21301B] px-2.5 py-1 text-[11px] font-semibold text-[#F7E5A2] hover:bg-[#334828] cursor-pointer"
            >
              <Package className="h-3 w-3" aria-hidden="true" />
              Open Chests ({unopenedChests})
            </button>
          )}
        </div>
      </div>

      <div className="space-y-6 p-5">
        {(['Chests', 'Supplies'] as const).map((category) => (
          <section key={category} className="space-y-3">
            <h3 className="border-b border-[#475E38] pb-1.5 font-serif text-sm font-semibold text-[#F2D985]">
              {category}
            </h3>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {SHOP_ITEMS.filter((item) => item.category === category).map((item) => {
                const canAfford = gameState.inventory.money >= item.price;
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-3.5 rounded-[5px] border border-[#6E8554] bg-[#1C2819] p-4"
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <h4 className="font-serif text-sm font-semibold text-[#F5F2E4]">
                          {item.name}
                        </h4>
                        <span className="font-mono text-xs font-semibold tabular-nums text-[#F2D985]">
                          {item.price}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#BED0A7]">
                        {item.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onBuy(item)}
                      className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-[4px] border border-[#F0D67C] bg-[#5C7D3D] px-3 text-xs font-semibold text-[#FFFDF5] transition-colors hover:bg-[#6E934A] disabled:border-[#475E38] disabled:bg-[#1D2919] disabled:text-[#728A5B] cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                      {canAfford ? 'Purchase' : 'Need Money'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
