import React from 'react';
import * as LucideIcons from 'lucide-react';
import { Achievement, GameStats, ThemeConfig } from '../types';
import { formatNumber, formatTime } from '../utils/format';
import { Language, TRANSLATIONS, getItemText } from '../utils/i18n';

interface AchievementsViewProps {
  theme: ThemeConfig;
  achievements: Achievement[];
  stats: GameStats;
  language?: Language;
  onClaimReward: (achievementId: string) => void;
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  theme,
  achievements,
  stats,
  language = 'ja',
  onClaimReward,
}) => {
  const t = TRANSLATIONS[language];

  return (
    <div className="w-full max-w-xl mx-auto px-2 sm:px-4 py-2 flex flex-col gap-3 select-none flex-1 min-h-0 h-full overflow-y-auto pr-1">
      {/* Overview Stats Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div className="p-2.5 rounded-lg bg-[#121212]/95 border border-white/10 text-center font-serif">
          <span className="text-[10px] text-neutral-400 uppercase tracking-wider block">
            {t.totalTaps}
          </span>
          <span className="text-sm font-bold text-[#d4af37]">
            {formatNumber(stats.totalClicks)}
          </span>
        </div>

        <div className="p-2.5 rounded-lg bg-[#121212]/95 border border-white/10 text-center font-serif">
          <span className="text-[10px] text-neutral-400 uppercase tracking-wider block">
            {t.maxCombo}
          </span>
          <span className="text-sm font-bold text-[#d4af37]">
            {stats.maxCombo}x
          </span>
        </div>

        <div className="p-2.5 rounded-lg bg-[#121212]/95 border border-white/10 text-center font-serif">
          <span className="text-[10px] text-neutral-400 uppercase tracking-wider block">
            {t.anomalies}
          </span>
          <span className="text-sm font-bold text-[#f3e5ab]">
            {stats.anomaliesCaught}
          </span>
        </div>

        <div className="p-2.5 rounded-lg bg-[#121212]/95 border border-white/10 text-center font-serif">
          <span className="text-[10px] text-neutral-400 uppercase tracking-wider block">
            {t.timePlayed}
          </span>
          <span className="text-sm font-bold text-neutral-200">
            {formatTime(stats.playTimeSeconds)}
          </span>
        </div>
      </div>

      <h3 className="text-sm font-serif font-medium text-neutral-200 flex items-center gap-1.5 mt-1">
        <LucideIcons.Award size={18} className="text-[#d4af37]" />
        {t.milestoneTitle}
      </h3>

      {/* Badges List */}
      <div className="flex flex-col gap-2 flex-1 min-h-0 overflow-y-auto pr-1">
        {achievements.map((ach) => {
          const IconComponent =
            (LucideIcons[ach.iconName as keyof typeof LucideIcons] as React.ComponentType<{ size?: number; className?: string }>) ||
            LucideIcons.Award;

          const progressPct = Math.min(100, Math.floor((ach.progress / ach.target) * 100));
          const isComplete = ach.progress >= ach.target;
          const itemText = getItemText(ach.id, language as Language, ach.title, ach.description);

          return (
            <div
              key={ach.id}
              className={`p-3 rounded-xl border transition-all flex items-start sm:items-center gap-3 shrink-0 ${
                ach.unlocked
                  ? 'bg-[#121212]/95 border-white/10 shadow-sm'
                  : isComplete
                  ? 'bg-[#121212]/95 border-[#d4af37] animate-pulse'
                  : 'bg-[#0f0f0f]/70 border-white/5 opacity-75'
              }`}
            >
              <div
                className={`p-2.5 rounded-lg border shrink-0 mt-0.5 sm:mt-0 ${
                  ach.unlocked
                    ? 'bg-white/5 text-[#d4af37] border-[#d4af37]/30'
                    : isComplete
                    ? 'bg-[#d4af37]/20 text-[#f3e5ab] border-[#d4af37]/50'
                    : 'bg-white/[0.02] text-neutral-600 border-white/5'
                }`}
              >
                <IconComponent size={20} />
              </div>

              <div className="flex-1 min-w-0 pr-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs sm:text-sm font-medium text-neutral-100">{itemText.name}</h4>
                  <span className="text-[10px] text-[#d4af37] font-serif font-semibold shrink-0">
                    +{ach.rewardEssence} 💎
                  </span>
                </div>

                <p className="text-xs text-neutral-300/90 mt-0.5 font-sans leading-relaxed break-words">{itemText.description}</p>

                {/* Progress Bar */}
                {!ach.unlocked && (
                  <div className="w-full bg-white/5 h-1.5 rounded-full mt-1.5 overflow-hidden border border-white/5">
                    <div
                      className="bg-[#d4af37] h-full transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                )}
              </div>

              {/* Reward Action */}
              <div className="shrink-0 font-serif">
                {ach.unlocked ? (
                  <span className="text-xs text-[#d4af37] bg-[#d4af37]/10 px-2.5 py-1 rounded-md border border-[#d4af37]/20">
                    {t.claimed}
                  </span>
                ) : isComplete ? (
                  <button
                    onClick={() => onClaimReward(ach.id)}
                    className="px-3 py-1.5 rounded-md bg-[#d4af37] text-black text-xs font-bold hover:bg-[#e6ca65] active:scale-95 shadow"
                  >
                    {t.claim} 💎
                  </button>
                ) : (
                  <span className="text-[11px] text-neutral-400">
                    {formatNumber(ach.progress)}/{formatNumber(ach.target)}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
