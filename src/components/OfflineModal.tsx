import React from 'react';
import { Zap, Sparkles } from 'lucide-react';
import { formatNumber, formatTime } from '../utils/format';
import { Language, TRANSLATIONS } from '../utils/i18n';

interface OfflineModalProps {
  timeAwaySeconds: number;
  earnedEnergy: number;
  language?: Language;
  onClaim: () => void;
}

export const OfflineModal: React.FC<OfflineModalProps> = ({
  timeAwaySeconds,
  earnedEnergy,
  language = 'ja',
  onClaim,
}) => {
  const t = TRANSLATIONS[language];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md select-none">
      <div className="w-full max-w-sm rounded-xl bg-[#121212] border border-[#d4af37]/30 p-6 shadow-2xl flex flex-col items-center text-center gap-3">
        <div className="p-3 rounded-full bg-[#d4af37]/10 text-[#d4af37] border border-[#d4af37]/30 animate-pulse">
          <Zap size={28} />
        </div>

        <h3 className="text-base font-serif uppercase tracking-[0.15em] font-medium text-neutral-100">{t.offlineTitle}</h3>

        <p className="text-xs text-neutral-300 font-sans leading-relaxed">
          {t.offlineDesc.replace('{time}', '')} <span className="text-[#d4af37] font-serif font-bold">{formatTime(timeAwaySeconds)}</span>
        </p>

        <div className="py-2.5 px-6 rounded-lg bg-black/60 border border-[#d4af37]/30 text-2xl font-serif font-bold text-[#d4af37] shadow-inner">
          +{formatNumber(earnedEnergy)} Energy
        </div>

        <button
          onClick={onClaim}
          className="w-full py-2.5 mt-1 rounded-lg bg-[#d4af37] text-black font-serif uppercase tracking-[0.15em] font-bold text-xs hover:bg-[#e6ca65] active:scale-95 shadow-lg shadow-[#d4af37]/20"
        >
          {t.collectOffline}
        </button>
      </div>
    </div>
  );
};
