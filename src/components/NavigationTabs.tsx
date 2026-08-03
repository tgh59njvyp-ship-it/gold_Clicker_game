import React from 'react';
import { Target, Zap, Sparkles, RotateCcw, Award } from 'lucide-react';
import { ThemeConfig } from '../types';

export type TabType = 'core' | 'upgrades' | 'skills' | 'ascension' | 'achievements';

interface NavigationTabsProps {
  theme: ThemeConfig;
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
  unclaimedAchievementsCount: number;
}

export const NavigationTabs: React.FC<NavigationTabsProps> = ({
  theme,
  activeTab,
  onSelectTab,
  unclaimedAchievementsCount,
}) => {
  const tabs = [
    { id: 'core' as TabType, label: 'Core', icon: Target },
    { id: 'upgrades' as TabType, label: 'Upgrades', icon: Zap },
    { id: 'skills' as TabType, label: 'Skills', icon: Sparkles },
    { id: 'ascension' as TabType, label: 'Supernova', icon: RotateCcw },
    { id: 'achievements' as TabType, label: 'Badges', icon: Award, badge: unclaimedAchievementsCount },
  ];

  return (
    <nav className="w-full max-w-xl mx-auto px-4 py-2 select-none sticky bottom-0 z-30 bg-[#0a0a0a]/95 backdrop-blur-xl border-t border-white/10">
      <div className="flex items-center justify-around bg-[#121212]/90 p-1.5 rounded-xl border border-white/10 shadow-2xl shadow-black">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`relative flex flex-col items-center justify-center py-2 px-3 rounded-lg transition-all duration-200 ${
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

              <span className="text-[10px] uppercase tracking-[0.15em] mt-1 font-serif">{tab.label}</span>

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
