import React from 'react';
import * as LucideIcons from 'lucide-react';
import { QuantumResearch, ThemeConfig } from '../types';
import { formatNumber } from '../utils/format';
import { Language, getItemText } from '../utils/i18n';

interface ResearchViewProps {
  theme: ThemeConfig;
  energy: number;
  researchList: QuantumResearch[];
  language?: Language;
  onBuyResearch: (researchId: string) => void;
}

export const ResearchView: React.FC<ResearchViewProps> = ({
  theme,
  energy,
  researchList,
  language = 'ja',
  onBuyResearch,
}) => {
  return (
    <div className="w-full max-w-xl mx-auto px-2 sm:px-4 py-2 flex flex-col gap-3 select-none flex-1 min-h-0 h-full overflow-y-auto pr-1">
      {/* Header Banner */}
      <div className="p-4 rounded-xl bg-[#121212]/95 border border-cyan-500/30 shadow-2xl flex flex-col gap-1 text-center">
        <div className="flex items-center justify-center gap-2 text-cyan-400">
          <LucideIcons.Atom size={22} className="animate-spin-slow" />
          <h2 className="text-sm sm:text-base font-serif font-bold uppercase tracking-widest">
            {language === 'ja' ? '宇宙量子研究所' : 'Quantum Research Lab'}
          </h2>
        </div>
        <p className="text-xs text-neutral-300 font-sans leading-relaxed">
          {language === 'ja'
            ? '高額エネルギーを投入して宇宙物理学の研究を進め、インフレの限界を超越する恒久研究効果をアンロックします。'
            : 'Invest massive energy to unlock infinite multi-scale cosmic research enhancements.'}
        </p>
      </div>

      {/* Research Items Grid */}
      <div className="flex flex-col gap-2.5">
        {researchList.map((item) => {
          const IconComponent =
            (LucideIcons[item.iconName as keyof typeof LucideIcons] as React.ComponentType<{ size?: number; className?: string }>) ||
            LucideIcons.Atom;

          const currentCost = Math.floor(item.baseCost * Math.pow(item.costMultiplier, item.level));
          const canAfford = energy >= currentCost;
          const itemText = getItemText(item.id, language as Language, item.name, item.description);

          return (
            <div
              key={item.id}
              className="p-3.5 rounded-xl bg-[#121212]/95 border border-white/10 hover:border-cyan-500/40 transition-all flex items-center justify-between gap-3 shadow-lg"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shrink-0">
                  <IconComponent size={22} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs sm:text-sm font-bold font-serif text-neutral-100 truncate">
                      {itemText.name}
                    </h4>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-mono font-semibold shrink-0">
                      Lv. {item.level}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-300/90 mt-0.5 font-sans leading-relaxed">
                    {itemText.description}
                  </p>
                </div>
              </div>

              <button
                onClick={() => onBuyResearch(item.id)}
                disabled={!canAfford}
                className={`px-4 py-2.5 rounded-lg text-xs font-serif transition-all shrink-0 border flex flex-col items-center ${
                  canAfford
                    ? 'bg-cyan-500 text-black font-bold border-cyan-300 hover:bg-cyan-400 active:scale-95 shadow-lg shadow-cyan-500/20'
                    : 'bg-white/5 text-neutral-500 border-white/5 cursor-not-allowed'
                }`}
              >
                <span>{language === 'ja' ? '研究進行' : 'Research'}</span>
                <span className="text-[10px] font-mono opacity-90">{formatNumber(currentCost)} ⚡</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
