import React from 'react';
import * as LucideIcons from 'lucide-react';
import { ThemeConfig, InfinityUpgrade } from '../types';
import { formatNumber, formatInfinityValue } from '../utils/format';
import { Language, TRANSLATIONS, getItemText } from '../utils/i18n';

interface InfinityViewProps {
  theme: ThemeConfig;
  energy: number;
  infinities1: number; // ∞
  infinities2: number; // ∞²
  infinities3: number; // ∞³
  infinitiesOmega: number; // ∞^∞
  infinityUpgrades: InfinityUpgrade[];
  language?: Language;
  onBreakInfinity: (tier: 1 | 2 | 3) => void;
  onBuyInfinityUpgrade: (upgradeId: string) => void;
}

export const InfinityView: React.FC<InfinityViewProps> = ({
  theme,
  energy,
  infinities1,
  infinities2,
  infinities3,
  infinitiesOmega,
  infinityUpgrades,
  language = 'ja',
  onBreakInfinity,
  onBuyInfinityUpgrade,
}) => {
  const t = TRANSLATIONS[language];

  // Infinity Break Requirements
  const inf1Req = 1e12; // Energy needed for Tier 1 ∞
  const canBreak1 = energy >= inf1Req;
  const pendingInf1 = canBreak1 ? Math.floor(Math.pow(energy / inf1Req, 0.35)) : 0;

  const inf2Req = 1e6; // ∞ needed for Tier 2 ∞²
  const canBreak2 = infinities1 >= inf2Req;
  const pendingInf2 = canBreak2 ? Math.floor(Math.pow(infinities1 / inf2Req, 0.35)) : 0;

  const inf3Req = 1e6; // ∞² needed for Tier 3 ∞³
  const canBreak3 = infinities2 >= inf3Req;
  const pendingInf3 = canBreak3 ? Math.floor(Math.pow(infinities2 / inf3Req, 0.35)) : 0;

  return (
    <div className="w-full max-w-2xl mx-auto px-2 sm:px-4 py-3 flex flex-col gap-4 select-none flex-1 min-h-0 h-full overflow-y-auto pr-1">
      {/* Concept Header Banner */}
      <div className="relative p-4 rounded-2xl bg-gradient-to-r from-purple-950/80 via-black/90 to-amber-950/80 border border-[#d4af37]/40 shadow-2xl overflow-hidden shrink-0">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#d4af37]/10 rounded-full blur-2xl pointer-events-none" />
        <div className="flex items-center gap-3 relative z-10">
          <div className="p-3 rounded-xl bg-[#d4af37]/15 border border-[#d4af37]/40 text-[#d4af37]">
            <LucideIcons.Infinity size={30} className="animate-pulse" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold font-serif text-amber-200 tracking-wide">
              {language === 'ja' ? '無限集積マトリクス (Infinity Nexus)' : 'Infinity Nexus'}
            </h2>
            <p className="text-xs text-neutral-300 font-sans mt-0.5 leading-relaxed">
              {language === 'ja'
                ? '目標は無限を集めること。そして「無限の無限」「無限の無限の無限」を超越する！'
                : 'Collect Infinities, then Infinite Infinities, and transcend to Meta-Infinities!'}
            </p>
          </div>
        </div>

        {/* Hierarchy Progress Bar */}
        <div className="mt-4 pt-3 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs font-serif">
          <div className="p-2 rounded-xl bg-white/5 border border-white/10 flex flex-col items-center">
            <span className="text-[10px] text-neutral-400 font-sans uppercase">Tier 1: ∞</span>
            <span className="text-amber-300 font-bold font-mono text-sm mt-0.5">
              {formatInfinityValue(infinities1, 1)}
            </span>
          </div>
          <div className="p-2 rounded-xl bg-purple-900/20 border border-purple-500/30 flex flex-col items-center">
            <span className="text-[10px] text-purple-300 font-sans uppercase">Tier 2: ∞²</span>
            <span className="text-purple-200 font-bold font-mono text-sm mt-0.5">
              {formatInfinityValue(infinities2, 2)}
            </span>
          </div>
          <div className="p-2 rounded-xl bg-cyan-900/20 border border-cyan-500/30 flex flex-col items-center">
            <span className="text-[10px] text-cyan-300 font-sans uppercase">Tier 3: ∞³</span>
            <span className="text-cyan-200 font-bold font-mono text-sm mt-0.5">
              {formatInfinityValue(infinities3, 3)}
            </span>
          </div>
          <div className="p-2 rounded-xl bg-rose-900/20 border border-rose-500/30 flex flex-col items-center">
            <span className="text-[10px] text-rose-300 font-sans uppercase">Omega: ∞^∞</span>
            <span className="text-rose-200 font-bold font-mono text-sm mt-0.5">
              {formatInfinityValue(infinitiesOmega, 4)}
            </span>
          </div>
        </div>
      </div>

      {/* Break Infinity Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 shrink-0">
        {/* Tier 1 Break */}
        <div className="p-3 rounded-xl bg-[#121212]/90 border border-amber-500/30 flex flex-col justify-between gap-2 shadow-lg">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-serif font-bold text-amber-300">Break ∞ (Tier 1)</span>
              <LucideIcons.Zap size={14} className="text-amber-400" />
            </div>
            <p className="text-[11px] text-neutral-400 mt-1 leading-snug">
              {language === 'ja'
                ? `必要: 1.00B (1e12) エネルギー`
                : `Req: 1.00B (1e12) Energy`}
            </p>
          </div>
          <button
            onClick={() => onBreakInfinity(1)}
            disabled={!canBreak1}
            className={`w-full py-2 px-3 rounded-lg text-xs font-serif font-bold transition-all flex items-center justify-center gap-1.5 ${
              canBreak1
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-black shadow-lg shadow-amber-500/25 hover:brightness-110 active:scale-95'
                : 'bg-white/5 text-neutral-500 border border-white/5 cursor-not-allowed'
            }`}
          >
            <LucideIcons.Sparkles size={13} />
            <span>
              {canBreak1
                ? `+${formatNumber(pendingInf1)} ∞ 獲得`
                : language === 'ja'
                ? 'エネルギー不足'
                : 'Need Energy'}
            </span>
          </button>
        </div>

        {/* Tier 2 Break */}
        <div className="p-3 rounded-xl bg-[#121212]/90 border border-purple-500/30 flex flex-col justify-between gap-2 shadow-lg">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-serif font-bold text-purple-300">Break ∞² (Tier 2)</span>
              <LucideIcons.Layers size={14} className="text-purple-400" />
            </div>
            <p className="text-[11px] text-neutral-400 mt-1 leading-snug">
              {language === 'ja'
                ? `必要: 1.00M (1e6) ∞`
                : `Req: 1.00M (1e6) ∞`}
            </p>
          </div>
          <button
            onClick={() => onBreakInfinity(2)}
            disabled={!canBreak2}
            className={`w-full py-2 px-3 rounded-lg text-xs font-serif font-bold transition-all flex items-center justify-center gap-1.5 ${
              canBreak2
                ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg shadow-purple-500/25 hover:brightness-110 active:scale-95'
                : 'bg-white/5 text-neutral-500 border border-white/5 cursor-not-allowed'
            }`}
          >
            <LucideIcons.Sparkles size={13} />
            <span>
              {canBreak2
                ? `+${formatNumber(pendingInf2)} ∞² 獲得`
                : language === 'ja'
                ? '∞ が不足'
                : 'Need ∞'}
            </span>
          </button>
        </div>

        {/* Tier 3 Break */}
        <div className="p-3 rounded-xl bg-[#121212]/90 border border-cyan-500/30 flex flex-col justify-between gap-2 shadow-lg">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-serif font-bold text-cyan-300">Break ∞³ (Tier 3)</span>
              <LucideIcons.Infinity size={14} className="text-cyan-400" />
            </div>
            <p className="text-[11px] text-neutral-400 mt-1 leading-snug">
              {language === 'ja'
                ? `必要: 1.00M (1e6) ∞²`
                : `Req: 1.00M (1e6) ∞²`}
            </p>
          </div>
          <button
            onClick={() => onBreakInfinity(3)}
            disabled={!canBreak3}
            className={`w-full py-2 px-3 rounded-lg text-xs font-serif font-bold transition-all flex items-center justify-center gap-1.5 ${
              canBreak3
                ? 'bg-gradient-to-r from-cyan-500 to-cyan-600 text-black shadow-lg shadow-cyan-500/25 hover:brightness-110 active:scale-95'
                : 'bg-white/5 text-neutral-500 border border-white/5 cursor-not-allowed'
            }`}
          >
            <LucideIcons.Sparkles size={13} />
            <span>
              {canBreak3
                ? `+${formatNumber(pendingInf3)} ∞³ 獲得`
                : language === 'ja'
                ? '∞² が不足'
                : 'Need ∞²'}
            </span>
          </button>
        </div>
      </div>

      {/* Infinity Upgrades Section */}
      <div className="flex flex-col gap-2.5 shrink-0">
        <h3 className="text-sm font-serif font-bold text-amber-200 flex items-center gap-2">
          <LucideIcons.Cpu size={16} className="text-[#d4af37]" />
          <span>{language === 'ja' ? 'インフィニティ強化マトリクス' : 'Infinity Matrix Upgrades'}</span>
        </h3>

        <div className="flex flex-col gap-2">
          {infinityUpgrades.map((upgrade) => {
            const isMaxed = upgrade.maxLevel !== undefined && upgrade.level >= upgrade.maxLevel;
            const cost = Math.floor(upgrade.baseCost * Math.pow(upgrade.costMultiplier, upgrade.level));

            // Check affordability
            let canAfford = false;
            let currSymbol = '∞';
            if (upgrade.currencyType === 'infinity1') {
              canAfford = infinities1 >= cost && !isMaxed;
              currSymbol = '∞';
            } else if (upgrade.currencyType === 'infinity2') {
              canAfford = infinities2 >= cost && !isMaxed;
              currSymbol = '∞²';
            } else {
              canAfford = infinities3 >= cost && !isMaxed;
              currSymbol = '∞³';
            }

            const IconComponent =
              (LucideIcons[upgrade.iconName as keyof typeof LucideIcons] as React.ComponentType<{ size?: number }>) ||
              LucideIcons.Zap;

            const itemText = getItemText(upgrade.id, language as Language, upgrade.name, upgrade.description);

            return (
              <div
                key={upgrade.id}
                className={`p-3 rounded-xl border transition-all flex items-start sm:items-center justify-between gap-3 ${
                  canAfford
                    ? 'bg-[#121212]/95 border-amber-500/30 hover:border-amber-400/60 shadow-lg'
                    : 'bg-[#0f0f0f]/80 border-white/5 opacity-80'
                }`}
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="p-2.5 rounded-lg bg-white/5 text-[#d4af37] border border-[#d4af37]/30 shrink-0 mt-0.5 sm:mt-0">
                    <IconComponent size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs sm:text-sm font-medium text-neutral-100">{itemText.name}</h4>
                      <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20 font-serif font-semibold">
                        Lv. {upgrade.level} {upgrade.maxLevel ? `/ ${upgrade.maxLevel}` : ''}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-300/90 mt-1 leading-relaxed">
                      {itemText.description}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => onBuyInfinityUpgrade(upgrade.id)}
                  disabled={!canAfford || isMaxed}
                  className={`shrink-0 px-3 py-2 rounded-lg text-xs font-serif transition-all flex flex-col items-center justify-center min-w-[85px] border ${
                    isMaxed
                      ? 'bg-white/5 text-neutral-500 border-white/5 cursor-not-allowed'
                      : canAfford
                      ? 'bg-[#d4af37] text-black border-[#f3e5ab] hover:bg-[#e6ca65] active:scale-95 shadow-lg font-bold'
                      : 'bg-white/5 text-neutral-500 border-white/5 cursor-not-allowed'
                  }`}
                >
                  <span className="uppercase text-[10px] tracking-wider">
                    {isMaxed ? (language === 'ja' ? '最大' : 'MAX') : t.buyBtn}
                  </span>
                  {!isMaxed && (
                    <span className="text-[10px] font-bold font-mono">
                      {formatNumber(cost)} {currSymbol}
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
