import React, { useState } from 'react';
import * as LucideIcons from 'lucide-react';
import { Upgrade, UpgradeCategory, ThemeConfig } from '../types';
import { formatNumber } from '../utils/format';

interface UpgradesViewProps {
  theme: ThemeConfig;
  energy: number;
  upgrades: Upgrade[];
  onBuyUpgrade: (upgradeId: string, quantity: number) => void;
}

export const UpgradesView: React.FC<UpgradesViewProps> = ({
  theme,
  energy,
  upgrades,
  onBuyUpgrade,
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | UpgradeCategory>('all');
  const [buyMultiplier, setBuyMultiplier] = useState<number>(1);

  // Helper to calculate total cost for buying N levels
  const calculateTotalCost = (upgrade: Upgrade, qty: number): number => {
    let cost = 0;
    let currentLevelCost = upgrade.baseCost * Math.pow(upgrade.costMultiplier, upgrade.level);
    for (let i = 0; i < qty; i++) {
      cost += currentLevelCost;
      currentLevelCost *= upgrade.costMultiplier;
    }
    return cost;
  };

  // Helper to calculate MAX affordable quantity
  const calculateMaxQty = (upgrade: Upgrade): number => {
    let qty = 0;
    let currentLevelCost = upgrade.baseCost * Math.pow(upgrade.costMultiplier, upgrade.level);
    let remainingEnergy = energy;

    while (remainingEnergy >= currentLevelCost) {
      remainingEnergy -= currentLevelCost;
      qty++;
      currentLevelCost *= upgrade.costMultiplier;
      if (qty >= 1000) break; // safety bound
    }
    return Math.max(1, qty);
  };

  const filteredUpgrades = upgrades.filter((u) => {
    if (activeCategory === 'all') return true;
    return u.category === activeCategory;
  });

  return (
    <div className="w-full max-w-xl mx-auto px-4 py-3 flex flex-col gap-3 select-none">
      {/* Top Filter & Quantity Toggle Bar */}
      <div className="flex items-center justify-between gap-2">
        {/* Category Segment Tabs */}
        <div className="flex items-center gap-1 bg-[#121212]/90 p-1 rounded-xl border border-white/10">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-3 py-1 rounded-lg text-xs font-serif uppercase tracking-wider transition-colors ${
              activeCategory === 'all'
                ? 'bg-white/10 text-[#d4af37] border border-[#d4af37]/30'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setActiveCategory('click')}
            className={`px-3 py-1 rounded-lg text-xs font-serif uppercase tracking-wider transition-colors ${
              activeCategory === 'click'
                ? 'bg-white/10 text-[#d4af37] border border-[#d4af37]/30'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            Tap Power
          </button>
          <button
            onClick={() => setActiveCategory('generator')}
            className={`px-3 py-1 rounded-lg text-xs font-serif uppercase tracking-wider transition-colors ${
              activeCategory === 'generator'
                ? 'bg-white/10 text-[#d4af37] border border-[#d4af37]/30'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            Generators
          </button>
        </div>

        {/* Quantity Toggle (1x, 10x, 100x) */}
        <div className="flex items-center gap-0.5 bg-[#121212]/90 p-1 rounded-xl border border-white/10 text-xs font-serif">
          {[1, 10, 100].map((qty) => (
            <button
              key={qty}
              onClick={() => setBuyMultiplier(qty)}
              className={`px-2 py-0.5 rounded-md transition-colors ${
                buyMultiplier === qty
                  ? 'bg-[#d4af37]/20 text-[#f3e5ab] border border-[#d4af37]/40'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              x{qty}
            </button>
          ))}
        </div>
      </div>

      {/* Upgrades List */}
      <div className="flex flex-col gap-2.5 max-h-[calc(100vh-280px)] overflow-y-auto pr-1">
        {filteredUpgrades.map((upgrade) => {
          const qtyToBuy = buyMultiplier === -1 ? calculateMaxQty(upgrade) : buyMultiplier;
          const cost = calculateTotalCost(upgrade, qtyToBuy);
          const canAfford = energy >= cost;

          // Progress percentage towards buying
          const progressPct = Math.min(100, Math.floor((energy / cost) * 100));

          // Get Icon dynamically
          const IconComponent =
            (LucideIcons[upgrade.iconName as keyof typeof LucideIcons] as React.ComponentType<{ size?: number; className?: string }>) ||
            LucideIcons.Zap;

          const totalOutput = upgrade.level * upgrade.baseOutput;

          return (
            <div
              key={upgrade.id}
              className={`relative overflow-hidden p-3.5 rounded-xl border transition-all duration-200 flex items-center gap-3.5 ${
                canAfford
                  ? 'bg-[#121212]/95 border-white/10 hover:border-[#d4af37]/40 shadow-xl shadow-black/80'
                  : 'bg-[#0f0f0f]/70 border-white/5 opacity-80'
              }`}
            >
              {/* Affordability subtle progress fill background */}
              {!canAfford && (
                <div
                  className="absolute bottom-0 left-0 top-0 bg-[#d4af37]/5 pointer-events-none transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              )}

              {/* Icon Frame */}
              <div
                className={`p-2.5 rounded-lg flex items-center justify-center shrink-0 border ${
                  canAfford
                    ? 'bg-white/5 text-[#d4af37] border-[#d4af37]/30'
                    : 'bg-white/[0.02] text-neutral-500 border-white/5'
                }`}
              >
                <IconComponent size={20} />
              </div>

              {/* Text Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-medium text-neutral-100 truncate">{upgrade.name}</h3>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-[#d4af37] border border-[#d4af37]/20 font-serif font-semibold shrink-0">
                    Lv. {upgrade.level}
                  </span>
                </div>

                <p className="text-xs text-neutral-400 line-clamp-1 mt-0.5 font-sans">
                  {upgrade.description}
                </p>

                {/* Output Stats */}
                <div className="text-[11px] text-neutral-300 mt-1 flex items-center gap-2 font-serif">
                  <span>
                    +{formatNumber(upgrade.baseOutput)}{' '}
                    {upgrade.category === 'click' ? 'energy/tap' : 'energy/s'} each
                  </span>
                  {upgrade.level > 0 && (
                    <span className="text-[#d4af37]">
                      (Total: +{formatNumber(totalOutput)}
                      {upgrade.category === 'click' ? '' : '/s'})
                    </span>
                  )}
                </div>
              </div>

              {/* Buy Action Button */}
              <button
                onClick={() => onBuyUpgrade(upgrade.id, qtyToBuy)}
                disabled={!canAfford}
                className={`shrink-0 px-4 py-2 rounded-lg text-xs font-serif transition-all duration-150 flex flex-col items-center justify-center min-w-[92px] border ${
                  canAfford
                    ? 'bg-[#d4af37] text-black border-[#f3e5ab] hover:bg-[#e6ca65] active:scale-95 shadow-lg shadow-[#d4af37]/20 font-semibold'
                    : 'bg-white/5 text-neutral-500 border-white/5 cursor-not-allowed'
                }`}
              >
                <span className="uppercase tracking-wider">Buy {buyMultiplier > 1 ? `x${qtyToBuy}` : ''}</span>
                <span className="text-[10px] font-bold">
                  {formatNumber(cost)}
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
