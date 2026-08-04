import React from 'react';
import * as LucideIcons from 'lucide-react';
import { Skill, ThemeConfig } from '../types';
import { formatNumber, formatTime } from '../utils/format';
import { Language, TRANSLATIONS, getItemText } from '../utils/i18n';

interface SkillsViewProps {
  theme: ThemeConfig;
  energy: number;
  skills: Skill[];
  language?: Language;
  onUnlockSkill: (skillId: string) => void;
  onActivateSkill: (skillId: string) => void;
}

export const SkillsView: React.FC<SkillsViewProps> = ({
  theme,
  energy,
  skills,
  language = 'ja',
  onUnlockSkill,
  onActivateSkill,
}) => {
  const t = TRANSLATIONS[language];

  return (
    <div className="w-full max-w-xl mx-auto px-2 sm:px-4 py-2 flex flex-col gap-3 select-none flex-1 min-h-0 h-full overflow-hidden">
      <div className="flex flex-col gap-1 shrink-0">
        <h2 className="text-base font-serif font-medium text-neutral-100 flex items-center gap-2">
          <LucideIcons.Sparkles size={18} className="text-[#d4af37]" />
          {t.skillsTitle}
        </h2>
        <p className="text-xs text-neutral-400 font-sans">
          {t.skillsSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2.5 flex-1 min-h-0 overflow-y-auto pr-1">
        {skills.map((skill) => {
          const IconComponent =
            (LucideIcons[skill.iconName as keyof typeof LucideIcons] as React.ComponentType<{ size?: number; className?: string }>) ||
            LucideIcons.Sparkles;

          const isActive = skill.activeRemaining > 0;
          const isOnCooldown = skill.cooldownRemaining > 0 && !isActive;
          const canAffordUnlock = energy >= skill.unlockCost;
          const itemText = getItemText(skill.id, language as Language, skill.name, skill.description);

          return (
            <div
              key={skill.id}
              className={`relative overflow-hidden p-3 sm:p-3.5 rounded-xl border transition-all duration-200 flex items-start sm:items-center gap-2.5 sm:gap-3.5 shrink-0 ${
                isActive
                  ? 'bg-[#121212]/95 border-[#d4af37] shadow-xl shadow-black/80'
                  : skill.unlocked
                  ? 'bg-[#121212]/95 border-white/10 hover:border-[#d4af37]/30 shadow-lg shadow-black/60'
                  : 'bg-[#0f0f0f]/70 border-white/5 opacity-80'
              }`}
            >
              {/* Skill Icon Frame */}
              <div
                className={`p-2.5 rounded-lg flex items-center justify-center shrink-0 border mt-0.5 sm:mt-0 ${
                  isActive
                    ? 'bg-[#d4af37] text-black border-[#f3e5ab] shadow-md shadow-[#d4af37]/30'
                    : skill.unlocked
                    ? 'bg-white/5 text-[#d4af37] border-[#d4af37]/30'
                    : 'bg-white/[0.02] text-neutral-600 border-white/5'
                }`}
              >
                <IconComponent size={20} />
              </div>

              {/* Skill Description */}
              <div className="flex-1 min-w-0 pr-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xs sm:text-sm font-medium text-neutral-100">{itemText.name}</h3>
                  {isActive && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#d4af37] text-black font-serif font-bold uppercase tracking-wider animate-pulse">
                      {t.activeBtn} ({Math.ceil(skill.activeRemaining)}s)
                    </span>
                  )}
                </div>

                <p className="text-xs text-neutral-300/90 mt-0.5 font-sans leading-relaxed break-words">{itemText.description}</p>

                <div className="text-[11px] font-serif text-neutral-400 mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                  <span>{t.durationLabel}: {skill.duration > 0 ? `${skill.duration}s` : (language === 'ja' ? '即時' : 'Instant')}</span>
                  <span>{t.cooldownLabel}: {skill.cooldown}s</span>
                </div>
              </div>

              {/* Action Button */}
              <div className="shrink-0">
                {!skill.unlocked ? (
                  <button
                    onClick={() => onUnlockSkill(skill.id)}
                    disabled={!canAffordUnlock}
                    className={`px-3 sm:px-3.5 py-2 rounded-lg text-xs font-serif transition-all border ${
                      canAffordUnlock
                        ? 'bg-[#d4af37] text-black border-[#f3e5ab] hover:bg-[#e6ca65] active:scale-95 shadow font-semibold'
                        : 'bg-white/5 text-neutral-500 border-white/5 cursor-not-allowed'
                    }`}
                  >
                    {t.unlockBtn} ({formatNumber(skill.unlockCost)})
                  </button>
                ) : isActive ? (
                  <div className="px-3 py-1.5 rounded-lg bg-[#d4af37]/10 border border-[#d4af37]/40 text-[#f3e5ab] text-xs font-serif flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#d4af37] animate-ping" />
                    <span>{Math.ceil(skill.activeRemaining)}s</span>
                  </div>
                ) : isOnCooldown ? (
                  <div className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-neutral-400 text-xs font-serif text-center min-w-[75px]">
                    {formatTime(Math.ceil(skill.cooldownRemaining))}
                  </div>
                ) : (
                  <button
                    onClick={() => onActivateSkill(skill.id)}
                    className="px-3 sm:px-4 py-2 rounded-lg text-xs font-serif uppercase tracking-wider bg-[#d4af37] text-black font-bold border border-[#f3e5ab] hover:bg-[#e6ca65] active:scale-95 shadow-lg shadow-[#d4af37]/20"
                  >
                    {t.activateBtn}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
