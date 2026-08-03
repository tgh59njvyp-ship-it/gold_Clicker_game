import React, { useState } from 'react';
import * as LucideIcons from 'lucide-react';
import confetti from 'canvas-confetti';
import { AscensionPerk, ThemeConfig } from '../types';
import { formatNumber } from '../utils/format';

interface AscensionViewProps {
  theme: ThemeConfig;
  energy: number;
  totalEnergyEarned: number;
  essence: number;
  perks: AscensionPerk[];
  onTriggerSupernova: () => void;
  onBuyPerk: (perkId: string) => void;
}

export const AscensionView: React.FC<AscensionViewProps> = ({
  theme,
  energy,
  totalEnergyEarned,
  essence,
  perks,
  onTriggerSupernova,
  onBuyPerk,
}) => {
  const [showConfirm, setShowConfirm] = useState(false);

  // Calculate pending Celestial Essence from total lifetime energy earned
  const calculatedPendingEssence = Math.max(
    0,
    Math.floor(Math.pow(totalEnergyEarned / 100000, 0.4))
  );

  const handleSupernovaConfirm = () => {
    setShowConfirm(false);
    confetti({
      particleCount: 100,
      spread: 80,
      origin: { y: 0.6 },
    });
    onTriggerSupernova();
  };

  return (
    <div className="w-full max-w-xl mx-auto px-4 py-3 flex flex-col gap-3 select-none">
      {/* Supernova Banner Header */}
      <div className="relative overflow-hidden p-4.5 rounded-xl bg-[#121212]/95 border border-[#d4af37]/30 shadow-2xl shadow-black/80 flex flex-col items-center text-center gap-2.5">
        <div className="p-3 rounded-full bg-[#d4af37]/10 text-[#d4af37] border border-[#d4af37]/30 animate-pulse">
          <LucideIcons.RotateCcw size={26} />
        </div>

        <h2 className="text-base font-serif tracking-[0.2em] font-medium text-[#d4af37] uppercase">
          Supernova Ascension
        </h2>

        <p className="text-xs text-neutral-300 max-w-md font-sans leading-relaxed">
          Collapse your energy grid into a cosmic rebirth. Reset current energy and upgrades to earn <span className="text-[#d4af37] font-serif font-bold">Celestial Essence</span> for permanent multipliers.
        </p>

        {/* Essence Stats Row */}
        <div className="grid grid-cols-2 gap-3 w-full mt-1">
          <div className="p-3 rounded-lg bg-white/5 border border-white/10 text-center font-serif">
            <span className="text-[10px] text-neutral-400 uppercase tracking-wider block">
              Current Essence
            </span>
            <span className="text-lg font-bold text-[#d4af37] mt-0.5 block">
              {formatNumber(essence)} 💎
            </span>
            <span className="text-[10px] text-neutral-400 block mt-0.5">
              (+{(essence * 10).toFixed(0)}% Permanent Boost)
            </span>
          </div>

          <div className="p-3 rounded-lg bg-white/5 border border-white/10 text-center font-serif">
            <span className="text-[10px] text-neutral-400 uppercase tracking-wider block">
              Pending Essence
            </span>
            <span className="text-lg font-bold text-[#f3e5ab] mt-0.5 block">
              +{formatNumber(calculatedPendingEssence)} 💎
            </span>
            <span className="text-[10px] text-[#d4af37]/80 block mt-0.5">
              Available on Reset
            </span>
          </div>
        </div>

        {/* Supernova Trigger Button */}
        {!showConfirm ? (
          <button
            onClick={() => setShowConfirm(true)}
            disabled={calculatedPendingEssence <= 0}
            className={`mt-2 w-full py-2.5 rounded-lg text-xs font-serif uppercase tracking-[0.15em] transition-all shadow-lg ${
              calculatedPendingEssence > 0
                ? 'bg-[#d4af37] text-black border border-[#f3e5ab] hover:bg-[#e6ca65] active:scale-98 shadow-[#d4af37]/20 font-bold'
                : 'bg-white/5 text-neutral-500 border border-white/5 cursor-not-allowed'
            }`}
          >
            {calculatedPendingEssence > 0
              ? `Trigger Supernova (+${calculatedPendingEssence} Essence)`
              : 'Earn 100k+ Total Energy to Ascend'}
          </button>
        ) : (
          <div className="mt-2 p-3 rounded-lg bg-black border border-[#d4af37]/50 flex flex-col gap-2 w-full font-serif">
            <p className="text-xs text-[#f3e5ab] font-medium">
              Are you sure? Energy & Upgrades reset, but Essence & Perks are permanent!
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleSupernovaConfirm}
                className="flex-1 py-2 rounded bg-[#d4af37] text-black text-xs font-bold hover:bg-[#e6ca65]"
              >
                Yes, Ascend!
              </button>
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-2 rounded bg-white/10 text-neutral-300 text-xs font-medium hover:bg-white/20"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Constellation Perks Header */}
      <h3 className="text-sm font-serif font-medium text-neutral-200 flex items-center gap-1.5 mt-1">
        <LucideIcons.Sparkles size={16} className="text-[#d4af37]" />
        Constellation Perk Tree
      </h3>

      {/* Perks List */}
      <div className="flex flex-col gap-2 max-h-[calc(100vh-480px)] overflow-y-auto pr-1">
        {perks.map((perk) => {
          const IconComponent =
            (LucideIcons[perk.iconName as keyof typeof LucideIcons] as React.ComponentType<{ size?: number; className?: string }>) ||
            LucideIcons.Star;

          const isMaxLevel = perk.level >= perk.maxLevel;
          const cost = perk.costPerLevel * (perk.level + 1);
          const canAfford = essence >= cost && !isMaxLevel;

          return (
            <div
              key={perk.id}
              className="p-3 rounded-xl bg-[#121212]/95 border border-white/10 flex items-center gap-3"
            >
              <div className="p-2.5 rounded-lg bg-white/5 text-[#d4af37] border border-[#d4af37]/20 shrink-0">
                <IconComponent size={20} />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-medium text-neutral-100">{perk.name}</h4>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-[#d4af37] border border-[#d4af37]/20 font-serif font-semibold shrink-0">
                    Rank {perk.level}/{perk.maxLevel}
                  </span>
                </div>
                <p className="text-xs text-neutral-400 line-clamp-1 mt-0.5 font-sans">{perk.description}</p>
              </div>

              <button
                onClick={() => onBuyPerk(perk.id)}
                disabled={!canAfford || isMaxLevel}
                className={`shrink-0 px-3.5 py-2 rounded-lg text-xs font-serif transition-all border ${
                  isMaxLevel
                    ? 'bg-white/5 text-neutral-500 border-white/5 cursor-default'
                    : canAfford
                    ? 'bg-[#d4af37] text-black border-[#f3e5ab] hover:bg-[#e6ca65] active:scale-95 font-semibold shadow'
                    : 'bg-white/5 text-neutral-500 border-white/5 cursor-not-allowed'
                }`}
              >
                {isMaxLevel ? 'MAX' : `Upgrade (${cost} 💎)`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
