import React from 'react';
import { X, Check } from 'lucide-react';
import { THEMES } from '../data/gameData';
import { ThemeConfig, ThemeId } from '../types';

interface ThemeModalProps {
  currentThemeId: ThemeId;
  onSelectTheme: (themeId: ThemeId) => void;
  onClose: () => void;
}

export const ThemeModal: React.FC<ThemeModalProps> = ({
  currentThemeId,
  onSelectTheme,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md select-none">
      <div className="w-full max-w-sm rounded-xl bg-[#121212] border border-white/10 p-5 shadow-2xl flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 className="text-sm font-serif uppercase tracking-[0.15em] font-medium text-neutral-100">Cosmic Palette</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-white/5"
          >
            <X size={18} />
          </button>
        </div>

        {/* Theme List */}
        <div className="grid grid-cols-2 gap-2.5">
          {Object.values(THEMES).map((theme: ThemeConfig) => {
            const isSelected = theme.id === currentThemeId;

            return (
              <button
                key={theme.id}
                onClick={() => onSelectTheme(theme.id)}
                className={`p-3 rounded-lg border transition-all flex flex-col gap-2 text-left relative overflow-hidden ${
                  isSelected
                    ? 'border-[#d4af37] bg-white/5 shadow-lg'
                    : 'border-white/5 bg-white/[0.02] hover:border-white/10'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-serif font-medium text-neutral-100">{theme.name}</span>
                  {isSelected && <Check size={16} className="text-[#d4af37]" />}
                </div>

                {/* Color preview dots */}
                <div className="flex items-center gap-1.5 mt-1">
                  <div
                    className="w-3.5 h-3.5 rounded-full shadow border border-white/20"
                    style={{ backgroundColor: theme.primary }}
                  />
                  <div
                    className="w-3.5 h-3.5 rounded-full shadow border border-white/20"
                    style={{ backgroundColor: theme.accent }}
                  />
                  <div
                    className="w-3.5 h-3.5 rounded-full shadow border border-white/20"
                    style={{ backgroundColor: theme.secondary }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
