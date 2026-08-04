import React from 'react';
import { Volume2, VolumeX, Music, Palette, BarChart3, Flame, Globe } from 'lucide-react';
import { ThemeConfig } from '../types';
import { formatNumber } from '../utils/format';
import { Language } from '../utils/i18n';

interface HeaderBarProps {
  theme: ThemeConfig;
  energy: number;
  passivePerSec: number;
  comboStreak: number;
  comboMultiplier: number;
  soundEnabled: boolean;
  musicEnabled: boolean;
  language?: Language;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onToggleLanguage: () => void;
  onOpenThemes: () => void;
  onOpenStats: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  theme,
  energy,
  passivePerSec,
  comboStreak,
  comboMultiplier,
  soundEnabled,
  musicEnabled,
  language = 'ja',
  onToggleSound,
  onToggleMusic,
  onToggleLanguage,
  onOpenThemes,
  onOpenStats,
}) => {
  return (
    <header className="w-full max-w-xl mx-auto px-3 sm:px-4 pt-3 pb-2 flex flex-col gap-3 select-none">
      {/* Top Utility Actions Bar */}
      <div className="flex items-center justify-between">
        {/* Title / App Name Badge */}
        <div className="flex items-center gap-2">
          <div
            className="w-2 h-2 rounded-full animate-pulse shadow-[0_0_8px]"
            style={{ backgroundColor: theme.primary, boxShadow: `0 0 10px ${theme.primary}` }}
          />
          <h1 className="text-xs font-serif tracking-[0.2em] sm:tracking-[0.25em] uppercase text-neutral-300 font-medium">
            KINETIC CORE
          </h1>
        </div>

        {/* Control Buttons */}
        <div className="flex items-center gap-1 bg-[#121212]/90 px-2 py-1 rounded-full border border-white/10 backdrop-blur-md shadow-lg shadow-black/60">
          <button
            onClick={onToggleSound}
            title="Toggle Sound Effects"
            className={`p-1.5 rounded-full transition-colors ${
              soundEnabled
                ? 'text-[#d4af37] hover:bg-white/5'
                : 'text-neutral-500 hover:text-neutral-300 hover:bg-white/5'
            }`}
          >
            {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>

          <button
            onClick={onToggleMusic}
            title="Toggle Ambient Music"
            className={`p-1.5 rounded-full transition-colors ${
              musicEnabled
                ? 'text-[#d4af37] hover:bg-white/5'
                : 'text-neutral-500 hover:text-neutral-300 hover:bg-white/5'
            }`}
          >
            <Music size={14} />
          </button>

          <div className="w-[1px] h-3.5 bg-white/10" />

          {/* Language Switcher Button */}
          <button
            onClick={onToggleLanguage}
            title="Switch Language (言語切替)"
            className="px-2 py-0.5 rounded-full text-[10px] font-serif font-bold text-[#d4af37] bg-white/5 border border-[#d4af37]/30 hover:bg-white/10 flex items-center gap-1 transition-colors"
          >
            <Globe size={12} />
            <span>{language === 'ja' ? '日本語' : 'EN'}</span>
          </button>

          <div className="w-[1px] h-3.5 bg-white/10" />

          <button
            onClick={onOpenThemes}
            title="Change Theme"
            className="p-1.5 rounded-full text-neutral-400 hover:text-[#d4af37] hover:bg-white/5 transition-colors"
          >
            <Palette size={14} />
          </button>

          <button
            onClick={onOpenStats}
            title="Game Stats & Settings"
            className="p-1.5 rounded-full text-neutral-400 hover:text-[#d4af37] hover:bg-white/5 transition-colors"
          >
            <BarChart3 size={14} />
          </button>
        </div>
      </div>

      {/* Main Energy Score Display */}
      <div className="flex flex-col items-center justify-center py-2.5 px-4 rounded-xl bg-[#121212]/90 border border-white/10 backdrop-blur-md shadow-2xl shadow-black/80">
        <div className="text-[11px] font-medium tracking-[0.2em] uppercase text-neutral-400 flex items-center gap-2">
          <span>{language === 'ja' ? 'コアエネルギー' : 'Core Energy'}</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-[#d4af37] border border-[#d4af37]/20 font-serif">
            +{formatNumber(passivePerSec)}{language === 'ja' ? '/秒' : '/s'}
          </span>
        </div>

        {/* Large Energy Number in Serif Display */}
        <div
          className="text-3xl sm:text-5xl font-serif tracking-tight my-1 transition-all duration-100"
          style={{
            color: theme.primary,
            textShadow: `0 0 25px ${theme.glow}`,
          }}
        >
          {formatNumber(energy)}
        </div>

        {/* Combo Streak & Multiplier Status Bar */}
        {comboStreak > 0 && (
          <div className="flex items-center gap-1.5 mt-0.5 px-3 py-0.5 rounded-full bg-[#d4af37]/10 border border-[#d4af37]/30 text-[#f3e5ab] text-xs font-serif tracking-wider animate-pulse">
            <Flame size={13} className="text-[#d4af37] animate-bounce" />
            <span>{language === 'ja' ? `コンボ ${comboStreak}倍` : `Combo ${comboStreak}x`}</span>
            <span className="text-[10px] text-neutral-400">
              ({comboMultiplier.toFixed(1)}x {language === 'ja' ? '獲得量' : 'Yield'})
            </span>
          </div>
        )}
      </div>
    </header>
  );
};
