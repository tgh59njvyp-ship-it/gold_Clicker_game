import React from 'react';
import * as LucideIcons from 'lucide-react';
import { ThemeConfig, InfinityUpgrade } from '../types';
import { formatNumber, formatInfinityValue } from '../utils/format';
import { Language, TRANSLATIONS, getItemText } from '../utils/i18n';

interface InfinityViewProps {
  theme: ThemeConfig;
  energy: number;
  infinityPoints: number; // IP
  infinities1: number; // ∞
  infinities2: number; // ∞²
  infinities3: number; // ∞³
  infinitiesOmega: number; // ∞^∞
  infinityUpgrades: InfinityUpgrade[];
  language?: Language;
  onBigCrunch: () => void;
  onBreakInfinity: (tier: 1 | 2 | 3) => void;
  onBuyInfinityUpgrade: (upgradeId: string) => void;
}

export const InfinityView: React.FC<InfinityViewProps> = ({
  theme,
  energy,
  infinityPoints,
  infinities1,
  infinities2,
  infinities3,
  infinitiesOmega,
  infinityUpgrades,
  language = 'ja',
  onBigCrunch,
  onBreakInfinity,
  onBuyInfinityUpgrade,
}) => {
  const t = TRANSLATIONS[language];

  const crunchReq = 1e308; // 10^308 (Infinity)
  const canCrunch = energy >= crunchReq;

  const tier2Unlocked = (infinityUpgrades.find((u) => u.id === 'inf_ip_tier2')?.level || 0) > 0;
  const tier3Unlocked = (infinityUpgrades.find((u) => u.id === 'inf_ip_tier3')?.level || 0) > 0;

  return (
    <div className="w-full max-w-2xl mx-auto px-2 sm:px-4 py-3 flex flex-col gap-4 select-none flex-1 min-h-0 h-full overflow-y-auto pr-1">
      {/* Concept Header Banner */}
      <div className="relative p-4 rounded-2xl bg-gradient-to-r from-purple-950/80 via-black/90 to-amber-950/80 border border-[#d4af37]/40 shadow-2xl overflow-hidden shrink-0">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#d4af37]/10 rounded-full blur-2xl pointer-events-none" />
        <div className="flex items-center justify-between relative z-10 gap-3">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-[#d4af37]/15 border border-[#d4af37]/40 text-[#d4af37]">
              <LucideIcons.Infinity size={30} className="animate-pulse" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold font-serif text-amber-200 tracking-wide">
                {language === 'ja' ? '無限集積マトリクス (Infinity Nexus)' : 'Infinity Nexus'}
              </h2>
              <p className="text-xs text-neutral-300 font-sans mt-0.5 leading-relaxed">
                {language === 'ja'
                  ? 'エネルギーが 10^308（無限）を超えると「ビッグ・クランチ」で無限ポイント (IP) を獲得できます！'
                  : 'Reach 10^308 Energy (Infinity) to trigger Big Crunch and earn Infinity Points (IP)!'}
              </p>
            </div>
          </div>

          <div className="px-4 py-2 rounded-xl bg-amber-500/15 border border-amber-500/40 text-right shrink-0">
            <span className="text-[10px] text-amber-300 font-sans uppercase block">Infinity Points</span>
            <span className="text-amber-200 font-mono font-bold text-base sm:text-lg">
              {formatNumber(infinityPoints)} IP
            </span>
          </div>
        </div>

        {/* Hierarchy Progress Bar */}
        <div className="mt-4 pt-3 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs font-serif">
          <div className="p-2 rounded-xl bg-white/5 border border-white/10 flex flex-col items-center">
            <span className="text-[10px] text-neutral-400 font-sans uppercase">Energy Status</span>
            <span className={`font-mono font-bold text-xs sm:text-sm mt-0.5 ${canCrunch ? 'text-amber-300 animate-pulse' : 'text-neutral-200'}`}>
              {formatNumber(energy)} / 10³⁰⁸
            </span>
          </div>
          <div className="p-2 rounded-xl bg-purple-900/20 border border-purple-500/30 flex flex-col items-center">
            <span className="text-[10px] text-purple-300 font-sans uppercase">Tier 1: ∞</span>
            <span className="text-purple-200 font-bold font-mono text-sm mt-0.5">
              {formatInfinityValue(infinities1, 1)}
            </span>
          </div>
          <div className={`p-2 rounded-xl border flex flex-col items-center ${tier2Unlocked ? 'bg-cyan-900/20 border-cyan-500/30' : 'bg-neutral-900/40 border-white/5 opacity-50'}`}>
            <span className="text-[10px] text-cyan-300 font-sans uppercase">Tier 2: ∞²</span>
            <span className="text-cyan-200 font-bold font-mono text-sm mt-0.5">
              {tier2Unlocked ? formatInfinityValue(infinities2, 2) : (language === 'ja' ? '未開放' : 'Locked')}
            </span>
          </div>
          <div className={`p-2 rounded-xl border flex flex-col items-center ${tier3Unlocked ? 'bg-rose-900/20 border-rose-500/30' : 'bg-neutral-900/40 border-white/5 opacity-50'}`}>
            <span className="text-[10px] text-rose-300 font-sans uppercase">Tier 3: ∞³</span>
            <span className="text-rose-200 font-bold font-mono text-sm mt-0.5">
              {tier3Unlocked ? formatInfinityValue(infinities3, 3) : (language === 'ja' ? '未開放' : 'Locked')}
            </span>
          </div>
        </div>
      </div>

      {/* Big Crunch Action Card */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-amber-950/40 via-purple-950/40 to-black border border-amber-500/40 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-amber-500/20 border border-amber-500/50 text-amber-300">
            <LucideIcons.Sparkles size={24} />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold font-serif text-amber-200">
              {language === 'ja' ? 'ビッグ・クランチ (Big Crunch)' : 'Big Crunch'}
            </h3>
            <p className="text-xs text-neutral-300 mt-0.5">
              {canCrunch
                ? (language === 'ja' ? 'エネルギーが無限に達しました！宇宙を収縮させて無限ポイントを獲得できます。' : 'Energy has reached Infinity! Crunch the universe to earn Infinity Points.')
                : (language === 'ja' ? 'エネルギーを 10^308 (1.00e308) まで蓄積してビッグ・クランチを実行してください。' : 'Accumulate Energy up to 10^308 (1.00e308) to perform Big Crunch.')}
            </p>
          </div>
        </div>

        <button
          onClick={onBigCrunch}
          disabled={!canCrunch}
          className={`px-5 py-3 rounded-xl text-xs sm:text-sm font-serif font-bold transition-all flex items-center gap-2 shrink-0 ${
            canCrunch
              ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-black shadow-lg shadow-amber-500/30 hover:brightness-110 active:scale-95'
              : 'bg-white/5 text-neutral-500 border border-white/5 cursor-not-allowed'
          }`}
        >
          <LucideIcons.RotateCcw size={16} />
          <span>{language === 'ja' ? '+1 無限ポイント (IP) 獲得' : 'Crunch (+1 IP)'}</span>
        </button>
      </div>

      {/* Infinity Upgrades Section */}
      <div className="flex flex-col gap-2.5 shrink-0">
        <h3 className="text-sm font-serif font-bold text-amber-200 flex items-center gap-2">
          <LucideIcons.Cpu size={16} className="text-[#d4af37]" />
          <span>{language === 'ja' ? '無限ポイント強化マトリクス' : 'Infinity Point Upgrades'}</span>
        </h3>

        <div className="flex flex-col gap-2">
          {infinityUpgrades.map((upgrade) => {
            const isMaxed = upgrade.maxLevel !== undefined && upgrade.level >= upgrade.maxLevel;
            const cost = Math.floor(upgrade.baseCost * Math.pow(upgrade.costMultiplier, upgrade.level));

            // Check affordability (using IP)
            const canAfford = infinityPoints >= cost && !isMaxed;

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
                      {formatNumber(cost)} IP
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
