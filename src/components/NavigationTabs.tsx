import React from 'react';
import { Target, Zap, Sparkles, RotateCcw, Award, Atom, Box, Infinity as InfinityIcon } from 'lucide-react';
import { ThemeConfig } from '../types';
import { Language, TRANSLATIONS } from '../utils/i18n';

export type TabType = 'core' | 'upgrades' | 'skills' | 'research' | 'artifacts' | 'infinity' | 'ascension' | 'achievements';

interface NavigationTabsProps {
  theme: ThemeConfig;
  activeTab: TabType;
  language?: Language;
  onSelectTab: (tab: TabType) => void;
  unclaimedAchievementsCount: number;
}

export const NavigationTabs: React.FC<NavigationTabsProps> = ({
  theme,
  activeTab,
  language = 'ja',
  onSelectTab,
  unclaimedAchievementsCount,
}) => {
  const t = TRANSLATIONS[language];

  const tabs = [
    { id: 'core' as TabType, label: t.tabCore, icon: Target },
    { id: 'upgrades' as TabType, label: t.tabUpgrades, icon: Zap },
    { id: 'skills' as TabType, label: t.tabSkills, icon: Sparkles },
    { id: 'research' as TabType, label: t.tabResearch, icon: Atom },
    { id: 'artifacts' as TabType, label: t.tabArtifacts, icon: Box },
    { id: 'infinity' as TabType, label: t.tabInfinity, icon: InfinityIcon },
    { id: 'ascension' as TabType, label: t.tabAscension, icon: RotateCcw },
    { id: 'achievements' as TabType, label: t.tabBadges, icon: Award, badge: unclaimedAchievementsCount },
  ];

  return (
    <nav className="w-full max-w-xl mx-auto px-1 sm:px-4 py-1.5 select-none sticky bottom-0 z-30 bg-[#0a0a0a]/95 backdrop-blur-xl border-t border-white/10">
      <div className="flex items-center justify-between gap-1 bg-[#121212]/90 p-1 rounded-xl border border-white/10 shadow-2xl shadow-black overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`relative flex flex-col items-center justify-center py-1.5 px-2 sm:px-2.5 rounded-lg transition-all duration-200 shrink-0 min-w-[50px] ${
                isActive
                  ? 'text-[#d4af37] bg-white/5 border border-[#d4af37]/30 font-medium'
                  : 'text-neutral-400 hover:text-neutral-200 hover:bg-white/5 border border-transparent font-normal'
              }`}
            >
              {/* Active Glow Accent Bar */}
              {isActive && (
                <div
                  className="absolute -top-1 w-5 h-[2px] rounded-full"
                  style={{
                    backgroundColor: theme.primary,
                    boxShadow: `0 0 10px ${theme.glow}`,
                  }}
                />
              )}

              <Icon
                size={18}
                style={{
                  color: isActive ? theme.primary : undefined,
                }}
              />

              <span className="text-[10px] uppercase tracking-[0.1em] mt-1 font-serif">{tab.label}</span>

              {/* Badge dot if unclaimed rewards */}
              {tab.badge !== undefined && tab.badge > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#d4af37] text-black font-serif font-bold text-[10px] flex items-center justify-center animate-bounce shadow-md">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
