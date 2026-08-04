import React, { useState } from 'react';
import * as LucideIcons from 'lucide-react';
import { Upgrade, UpgradeCategory, ThemeConfig, BuyMode } from '../types';
import { formatNumber } from '../utils/format';
import { Language, TRANSLATIONS, getItemText } from '../utils/i18n';
import { getBulkCost, getMaxAffordableLevels } from '../utils/calc';

interface UpgradesViewProps {
  theme: ThemeConfig;
  energy: number;
  upgrades: Upgrade[];
  autoBuyerEnabled?: boolean;
  language?: Language;
  onBuyUpgrade: (upgradeId: string, quantity: number) => void;
  onToggleAutoBuyer?: () => void;
}

export const UpgradesView: React.FC<UpgradesViewProps> = ({
  theme,
  energy,
  upgrades,
  autoBuyerEnabled = false,
  language = 'ja',
  onBuyUpgrade,
  onToggleAutoBuyer,
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | UpgradeCategory>('all');
  const [buyMode, setBuyMode] = useState<BuyMode>(1);

  const t = TRANSLATIONS[language];

  const filteredUpgrades = upgrades.filter((u) => {
    if (activeCategory === 'all') return true;
    return u.category === activeCategory;
  });

  return (
    <div className="w-full max-w-xl mx-auto px-2 sm:px-4 py-2 flex flex-col gap-2.5 select-none flex-1 min-h-0 h-full overflow-hidden">
      {/* Top Filter & Quantity Toggle Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
        {/* Category Segment Tabs */}
        <div className="flex items-center gap-1 bg-[#121212]/90 p-1 rounded-xl border border-white/10 max-w-full overflow-x-auto">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-2.5 py-1 rounded-lg text-xs font-serif uppercase tracking-wider transition-colors whitespace-nowrap ${
              activeCategory === 'all'
                ? 'bg-white/10 text-[#d4af37] border border-[#d4af37]/30'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            {t.categoryAll}
          </button>
          <button
            onClick={() => setActiveCategory('click')}
            className={`px-2.5 py-1 rounded-lg text-xs font-serif uppercase tracking-wider transition-colors whitespace-nowrap ${
              activeCategory === 'click'
                ? 'bg-white/10 text-[#d4af37] border border-[#d4af37]/30'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            {t.categoryTapPower}
          </button>
          <button
            onClick={() => setActiveCategory('generator')}
            className={`px-2.5 py-1 rounded-lg text-xs font-serif uppercase tracking-wider transition-colors whitespace-nowrap ${
              activeCategory === 'generator'
                ? 'bg-white/10 text-[#d4af37] border border-[#d4af37]/30'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            {t.categoryGenerators}
          </button>
        </div>

        {/* Quantity Toggle (1x, 10x, 100x, MAX) & AutoBuyer Switch */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center gap-0.5 bg-[#121212]/90 p-1 rounded-xl border border-white/10 text-xs font-serif">
            {([1, 10, 100, 'max'] as BuyMode[]).map((mode) => (
              <button
                key={mode.toString()}
                onClick={() => setBuyMode(mode)}
                className={`px-2 py-0.5 rounded-md transition-colors font-mono ${
                  buyMode === mode
                    ? 'bg-[#d4af37] text-black font-bold shadow'
                    : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                {mode === 'max' ? 'MAX' : `x${mode}`}
              </button>
            ))}
          </div>

          {/* Auto-Buyer Toggle Button */}
          {onToggleAutoBuyer && (
            <button
              onClick={onToggleAutoBuyer}
              className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-serif font-bold transition-all flex items-center gap-1.5 ${
                autoBuyerEnabled
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50 shadow-md shadow-emerald-500/20'
                  : 'bg-black/60 text-neutral-400 border-white/10 hover:text-white'
              }`}
              title={language === 'ja' ? '自動購入エンジン (安価な強化を自動購入)' : 'Auto Buyer'}
            >
              <LucideIcons.Bot size={13} className={autoBuyerEnabled ? 'animate-bounce text-emerald-400' : ''} />
              <span>{autoBuyerEnabled ? 'AUTO ON' : 'AUTO OFF'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Upgrades List */}
      <div className="flex flex-col gap-2.5 flex-1 min-h-0 overflow-y-auto pr-1">
        {filteredUpgrades.map((upgrade) => {
          let qtyToBuy = 1;
          if (buyMode === 'max') {
            qtyToBuy = getMaxAffordableLevels(upgrade, energy);
          } else {
            qtyToBuy = buyMode;
          }

          const cost = getBulkCost(upgrade, Math.max(1, qtyToBuy));
          const canAfford = energy >= cost && qtyToBuy > 0;

          // Progress percentage towards buying single level
          const singleCost = upgrade.baseCost * Math.pow(upgrade.costMultiplier, upgrade.level);
          const progressPct = Math.min(100, Math.floor((energy / singleCost) * 100));

          // Get Icon dynamically
          const IconComponent =
            (LucideIcons[upgrade.iconName as keyof typeof LucideIcons] as React.ComponentType<{ size?: number; className?: string }>) ||
            LucideIcons.Zap;

          const totalOutput = upgrade.level * upgrade.baseOutput;
          const itemText = getItemText(upgrade.id, language as Language, upgrade.name, upgrade.description);

          return (
            <div
              key={upgrade.id}
              className={`relative overflow-hidden p-3 rounded-xl border transition-all duration-200 flex items-start sm:items-center gap-2.5 sm:gap-3.5 shrink-0 ${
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
                className={`p-2.5 rounded-lg flex items-center justify-center shrink-0 border mt-0.5 sm:mt-0 ${
                  canAfford
                    ? 'bg-white/5 text-[#d4af37] border-[#d4af37]/30'
                    : 'bg-white/[0.02] text-neutral-500 border-white/5'
                }`}
              >
                <IconComponent size={20} />
              </div>

              {/* Text Info */}
              <div className="flex-1 min-w-0 pr-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <h3 className="text-xs sm:text-sm font-medium text-neutral-100">{itemText.name}</h3>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/5 text-[#d4af37] border border-[#d4af37]/20 font-serif font-semibold shrink-0">
                    Lv. {upgrade.level}
                  </span>
                </div>

                <p className="text-xs text-neutral-300/90 mt-1 font-sans leading-relaxed break-words">
                  {itemText.description}
                </p>

                {/* Output Stats */}
                <div className="text-[11px] text-neutral-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-serif">
                  <span>
                    +{formatNumber(upgrade.baseOutput)}{' '}
                    {upgrade.category === 'click'
                      ? (language === 'ja' ? 'エネルギー/タップ' : 'energy/tap')
                      : (language === 'ja' ? 'エネルギー/秒' : 'energy/s')}
                  </span>
                  {upgrade.level > 0 && (
                    <span className="text-[#d4af37]">
                      ({t.totalLabel}: +{formatNumber(totalOutput)}
                      {upgrade.category === 'click' ? '' : (language === 'ja' ? '/秒' : '/s')})
                    </span>
                  )}
                </div>
              </div>

              {/* Buy Action Button */}
              <button
                onClick={() => onBuyUpgrade(upgrade.id, Math.max(1, qtyToBuy))}
                disabled={!canAfford}
                className={`shrink-0 px-3 sm:px-4 py-2 rounded-lg text-xs font-serif transition-all duration-150 flex flex-col items-center justify-center min-w-[76px] sm:min-w-[92px] border ${
                  canAfford
                    ? 'bg-[#d4af37] text-black border-[#f3e5ab] hover:bg-[#e6ca65] active:scale-95 shadow-lg shadow-[#d4af37]/20 font-semibold'
                    : 'bg-white/5 text-neutral-500 border-white/5 cursor-not-allowed'
                }`}
              >
                <span className="uppercase tracking-wider text-[11px]">
                  {t.buyBtn} {buyMode === 'max' ? `(${qtyToBuy})` : qtyToBuy > 1 ? `x${qtyToBuy}` : ''}
                </span>
                <span className="text-[10px] font-bold font-mono">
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
