import React from 'react';
import * as LucideIcons from 'lucide-react';
import confetti from 'canvas-confetti';
import { CosmicArtifact, ThemeConfig } from '../types';
import { formatNumber } from '../utils/format';
import { Language, getItemText } from '../utils/i18n';

interface ArtifactsViewProps {
  theme: ThemeConfig;
  essence: number;
  artifacts: CosmicArtifact[];
  language?: Language;
  onBuyArtifact: (artifactId: string) => void;
}

export const ArtifactsView: React.FC<ArtifactsViewProps> = ({
  theme,
  essence,
  artifacts,
  language = 'ja',
  onBuyArtifact,
}) => {
  const handleUnlock = (art: CosmicArtifact) => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.5 },
    });
    onBuyArtifact(art.id);
  };

  return (
    <div className="w-full max-w-xl mx-auto px-2 sm:px-4 py-2 flex flex-col gap-3 select-none flex-1 min-h-0 h-full overflow-y-auto pr-1">
      {/* Header */}
      <div className="p-4 rounded-xl bg-[#121212]/95 border border-purple-500/30 shadow-2xl flex flex-col gap-1 text-center">
        <div className="flex items-center justify-center gap-2 text-purple-400">
          <LucideIcons.Box size={22} className="animate-pulse" />
          <h2 className="text-sm sm:text-base font-serif font-bold uppercase tracking-widest">
            {language === 'ja' ? '宇宙の古遺物 (Artifacts)' : 'Cosmic Artifacts'}
          </h2>
        </div>
        <p className="text-xs text-neutral-300 font-sans leading-relaxed">
          {language === 'ja'
            ? 'Celestial Essence を捧げて深宇宙のアーティファクトを発掘し、常時適用される次元パッシブボーナスを得ます。'
            : 'Sacrifice Celestial Essence to unearth ancient relics that provide permanent dimensional multipliers.'}
        </p>
        <div className="mt-1 text-xs font-serif text-[#d4af37]">
          {language === 'ja' ? '所持エッセンス: ' : 'Essence: '}{formatNumber(essence)} 💎
        </div>
      </div>

      {/* Artifacts Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {artifacts.map((art) => {
          const IconComponent =
            (LucideIcons[art.iconName as keyof typeof LucideIcons] as React.ComponentType<{ size?: number; className?: string }>) ||
            LucideIcons.Box;

          const canAfford = essence >= art.costEssence && !art.unlocked;
          const itemText = getItemText(art.id, language as Language, art.name, art.description);

          return (
            <div
              key={art.id}
              className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-3 shadow-lg ${
                art.unlocked
                  ? 'bg-[#14121a]/95 border-purple-500/50 shadow-purple-950/30'
                  : 'bg-[#121212]/95 border-white/10'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`p-2.5 rounded-xl border shrink-0 ${
                    art.unlocked
                      ? 'bg-purple-500/20 text-purple-300 border-purple-400/50 shadow-md shadow-purple-500/30'
                      : 'bg-white/5 text-neutral-500 border-white/10'
                  }`}
                >
                  <IconComponent size={24} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <h4 className="text-xs sm:text-sm font-bold font-serif text-neutral-100 truncate">
                      {itemText.name}
                    </h4>
                    {art.unlocked && (
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-400/40 font-serif font-bold">
                        {language === 'ja' ? '共鳴中' : 'Active'}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-neutral-300/90 mt-1 font-sans leading-relaxed">
                    {itemText.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/5">
                <span className="text-[11px] font-serif text-[#d4af37]">
                  {art.unlocked ? (language === 'ja' ? '解放完了' : 'Unlocked') : `${art.costEssence} 💎`}
                </span>

                <button
                  onClick={() => handleUnlock(art)}
                  disabled={art.unlocked || !canAfford}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-serif transition-all border ${
                    art.unlocked
                      ? 'bg-purple-950/40 text-purple-300 border-purple-800/40 cursor-default'
                      : canAfford
                      ? 'bg-purple-600 text-white font-bold border-purple-400 hover:bg-purple-500 active:scale-95 shadow-lg shadow-purple-600/30'
                      : 'bg-white/5 text-neutral-500 border-white/5 cursor-not-allowed'
                  }`}
                >
                  {art.unlocked
                    ? (language === 'ja' ? '所持中' : 'Equipped')
                    : (language === 'ja' ? '遺物を復元' : 'Unlock Relic')}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
