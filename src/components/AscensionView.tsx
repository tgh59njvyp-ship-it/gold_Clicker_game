import React, { useState, useRef } from 'react';
import * as LucideIcons from 'lucide-react';
import confetti from 'canvas-confetti';
import { AscensionPerk, ThemeConfig } from '../types';
import { formatNumber } from '../utils/format';
import { Language, TRANSLATIONS, getItemText } from '../utils/i18n';

interface AscensionViewProps {
  theme: ThemeConfig;
  energy: number;
  totalEnergyEarned: number;
  essence: number;
  perks: AscensionPerk[];
  language?: Language;
  onTriggerSupernova: () => void;
  onBuyPerk: (perkId: string) => void;
}

export const AscensionView: React.FC<AscensionViewProps> = ({
  theme,
  energy,
  totalEnergyEarned,
  essence,
  perks,
  language = 'ja',
  onTriggerSupernova,
  onBuyPerk,
}) => {
  const [showConfirm, setShowConfirm] = useState(false);
  const [viewMode, setViewMode] = useState<'tree' | 'list'>('tree');
  const [selectedPerkId, setSelectedPerkId] = useState<string | null>('perk_core_ignition');
  const [isFullscreenTree, setIsFullscreenTree] = useState(false);

  // Zoom & Pan state for skill tree canvas
  const [zoom, setZoom] = useState(1.0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const panStartRef = useRef({ x: 0, y: 0 });

  const t = TRANSLATIONS[language];

  // Calculate pending Celestial Essence from total lifetime energy earned
  const essencePerk = perks.find((p) => p.id === 'perk_essence_affinity');
  const essenceMult = 1 + (essencePerk ? essencePerk.level * essencePerk.multiplierPerLevel : 0);
  const calculatedPendingEssence = Math.max(
    0,
    Math.floor(Math.pow(totalEnergyEarned / 100000, 0.4) * essenceMult)
  );

  const handleSupernovaConfirm = () => {
    setShowConfirm(false);
    confetti({
      particleCount: 120,
      spread: 90,
      origin: { y: 0.6 },
    });
    onTriggerSupernova();
  };

  // Helper to check if perk requirements are met
  const isPerkUnlocked = (perk: AscensionPerk) => {
    if (!perk.reqPerkId) return true;
    const parent = perks.find((p) => p.id === perk.reqPerkId);
    const reqLvl = perk.reqLevel || 1;
    return !!parent && parent.level >= reqLvl;
  };

  const selectedPerk = perks.find((p) => p.id === selectedPerkId) || perks[0];

  // Drag pan handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    panStartRef.current = { ...pan };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan({
      x: panStartRef.current.x + dx,
      y: panStartRef.current.y + dy,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      dragStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      panStartRef.current = { ...pan };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - dragStartRef.current.x;
    const dy = e.touches[0].clientY - dragStartRef.current.y;
    setPan({
      x: panStartRef.current.x + dx,
      y: panStartRef.current.y + dy,
    });
  };

  const resetZoomPan = () => {
    setZoom(1.0);
    setPan({ x: 0, y: 0 });
  };

  // Render detail panel
  const renderDetailPanel = (perk: AscensionPerk) => {
    const IconComponent =
      (LucideIcons[perk.iconName as keyof typeof LucideIcons] as React.ComponentType<{ size?: number; className?: string }>) ||
      LucideIcons.Star;

    const unlocked = isPerkUnlocked(perk);
    const isMaxLevel = perk.level >= perk.maxLevel;
    const cost = perk.costPerLevel * (perk.level + 1);
    const canAfford = essence >= cost && !isMaxLevel && unlocked;
    const itemText = getItemText(perk.id, language as Language, perk.name, perk.description);

    const parent = perks.find((p) => p.id === perk.reqPerkId);
    const parentText = parent
      ? getItemText(parent.id, language as Language, parent.name, parent.description)
      : null;

    return (
      <div className="p-3.5 rounded-xl bg-[#121212]/95 border border-[#d4af37]/40 shadow-xl flex flex-col gap-2 shrink-0 backdrop-blur-md">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-2 rounded-lg bg-[#d4af37]/10 text-[#d4af37] border border-[#d4af37]/30 shrink-0">
                <IconComponent size={20} />
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-serif font-bold text-neutral-100 truncate">{itemText.name}</h4>
                <span className="text-[10px] text-[#d4af37] font-serif">
                  Tier {perk.tier} • Rank {perk.level}/{perk.maxLevel}
                </span>
              </div>
            </div>

            <button
              onClick={() => onBuyPerk(perk.id)}
              disabled={!canAfford || isMaxLevel}
              className={`px-4 py-2 rounded-lg text-xs font-serif transition-all border shrink-0 ${
                isMaxLevel
                  ? 'bg-white/5 text-neutral-500 border-white/5 cursor-default'
                  : canAfford
                  ? 'bg-[#d4af37] text-black border-[#f3e5ab] hover:bg-[#e6ca65] active:scale-95 font-bold shadow-lg shadow-[#d4af37]/20'
                  : 'bg-white/5 text-neutral-500 border-white/5 cursor-not-allowed'
              }`}
            >
              {isMaxLevel
                ? 'MAX'
                : !unlocked
                ? (language === 'ja' ? 'ロック中' : 'Locked')
                : `${t.buyBtn} (${cost} 💎)`}
            </button>
          </div>

          <p className="text-xs text-neutral-300 font-sans leading-relaxed">
            {itemText.description}
          </p>

          {/* Unlock Requirement Notice */}
          {!unlocked && parent && (
            <div className="p-2 rounded bg-red-950/40 border border-red-800/40 text-[11px] text-red-300 flex items-center gap-1.5">
              <LucideIcons.Lock size={13} className="shrink-0" />
              <span>
                {language === 'ja'
                  ? `解放条件: 「${parentText?.name}」を Rank ${perk.reqLevel || 1} 以上にする`
                  : `Requires: "${parentText?.name}" Rank ${perk.reqLevel || 1}+`}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Render tree canvas content
  const renderTreeCanvas = (isFull: boolean) => {
    return (
      <div
        className={`relative w-full overflow-hidden rounded-xl bg-[#08080a] border border-[#d4af37]/30 shadow-2xl cursor-grab active:cursor-grabbing select-none ${
          isFull ? 'flex-1 min-h-0 h-full' : 'h-[380px] sm:h-[440px]'
        }`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleMouseUp}
      >
        {/* Canvas Controls Header Overlay */}
        <div className="absolute top-2.5 right-2.5 z-30 flex items-center gap-1.5 bg-black/80 border border-white/10 p-1 rounded-lg backdrop-blur-md">
          <button
            onClick={() => setZoom((z) => Math.min(2.0, z + 0.15))}
            className="p-1.5 rounded hover:bg-white/10 text-neutral-300 hover:text-white transition-colors"
            title="Zoom In"
          >
            <LucideIcons.ZoomIn size={15} />
          </button>
          <span className="text-[10px] font-mono font-bold text-[#d4af37] px-1">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => setZoom((z) => Math.max(0.6, z - 0.15))}
            className="p-1.5 rounded hover:bg-white/10 text-neutral-300 hover:text-white transition-colors"
            title="Zoom Out"
          >
            <LucideIcons.ZoomOut size={15} />
          </button>
          <button
            onClick={resetZoomPan}
            className="p-1.5 rounded hover:bg-white/10 text-neutral-300 hover:text-white transition-colors text-[10px] font-serif px-1.5"
            title="Reset View"
          >
            <LucideIcons.RotateCcw size={13} />
          </button>

          <div className="w-[1px] h-4 bg-white/10 my-auto mx-0.5" />

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullscreenTree(!isFullscreenTree)}
            className="px-2 py-1 rounded bg-[#d4af37] text-black hover:bg-[#e6ca65] transition-colors text-[10px] font-serif font-bold flex items-center gap-1 shadow"
          >
            {isFull ? (
              <>
                <LucideIcons.Minimize2 size={13} />
                {language === 'ja' ? '標準画面' : 'Exit Full'}
              </>
            ) : (
              <>
                <LucideIcons.Maximize2 size={13} />
                {language === 'ja' ? '大画面で見る' : 'Expand Tree'}
              </>
            )}
          </button>
        </div>

        {/* Drag Guidance Banner */}
        <div className="absolute top-2.5 left-2.5 z-20 pointer-events-none flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/60 border border-white/10 backdrop-blur-sm text-[10px] text-neutral-400 font-serif">
          <LucideIcons.Move size={12} className="text-[#d4af37]" />
          <span>{language === 'ja' ? 'ドラッグで移動 / 拡大縮小' : 'Drag to Pan / Zoom'}</span>
        </div>

        {/* Subtle Background Cosmic Grid */}
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #d4af37 1px, transparent 0)`,
            backgroundSize: `${30 * zoom}px ${30 * zoom}px`,
            backgroundPosition: `${pan.x}px ${pan.y}px`,
          }}
        />

        {/* Transform Viewport Container */}
        <div
          className="relative w-full h-full transition-transform duration-75 ease-out"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
          }}
        >
          {/* Connecting SVG Lines */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
            {perks.map((perk) => {
              if (!perk.reqPerkId) return null;
              const parent = perks.find((p) => p.id === perk.reqPerkId);
              if (!parent) return null;

              const parentUnlocked = parent.level >= (perk.reqLevel || 1);
              const isBothRanked = parentUnlocked && perk.level > 0;

              return (
                <line
                  key={`line-${parent.id}-${perk.id}`}
                  x1={`${parent.treePosition.x}%`}
                  y1={`${parent.treePosition.y}%`}
                  x2={`${perk.treePosition.x}%`}
                  y2={`${perk.treePosition.y}%`}
                  stroke={isBothRanked ? '#d4af37' : parentUnlocked ? 'rgba(212, 175, 55, 0.45)' : '#27272a'}
                  strokeWidth={isBothRanked ? '3.5' : '2'}
                  strokeDasharray={parentUnlocked ? 'none' : '5 5'}
                  className="transition-all duration-300"
                />
              );
            })}
          </svg>

          {/* Perk Nodes */}
          <div className="relative w-full h-full z-10">
            {perks.map((perk) => {
              const IconComponent =
                (LucideIcons[perk.iconName as keyof typeof LucideIcons] as React.ComponentType<{ size?: number; className?: string }>) ||
                LucideIcons.Star;

              const unlocked = isPerkUnlocked(perk);
              const isMaxLevel = perk.level >= perk.maxLevel;
              const cost = perk.costPerLevel * (perk.level + 1);
              const canAfford = essence >= cost && !isMaxLevel && unlocked;
              const isSelected = selectedPerkId === perk.id;
              const isRanked = perk.level > 0;

              const itemText = getItemText(perk.id, language as Language, perk.name, perk.description);

              return (
                <div
                  key={perk.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPerkId(perk.id);
                  }}
                  style={{
                    left: `${perk.treePosition.x}%`,
                    top: `${perk.treePosition.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className="absolute cursor-pointer flex flex-col items-center group"
                >
                  {/* Node Circle */}
                  <div
                    className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center transition-all duration-300 ${
                      isSelected ? 'scale-115 z-30' : 'hover:scale-108 z-10'
                    } ${
                      isRanked
                        ? 'bg-[#141416] border-2 border-[#d4af37] text-[#d4af37] shadow-xl shadow-[#d4af37]/40'
                        : canAfford
                        ? 'bg-[#141416] border-2 border-[#f3e5ab] text-[#f3e5ab] animate-pulse shadow-lg shadow-[#f3e5ab]/30'
                        : unlocked
                        ? 'bg-[#141416] border border-neutral-600 text-neutral-300 hover:border-neutral-400'
                        : 'bg-[#0a0a0c] border border-neutral-800 text-neutral-600 opacity-60'
                    }`}
                  >
                    {/* Selected Active Ring */}
                    {isSelected && (
                      <div className="absolute -inset-2 rounded-full border-2 border-[#d4af37] animate-ping opacity-35 pointer-events-none" />
                    )}

                    {!unlocked ? (
                      <LucideIcons.Lock size={16} />
                    ) : (
                      <IconComponent size={22} />
                    )}

                    {/* Rank Badge */}
                    <div
                      className={`absolute -bottom-1 px-1.5 py-0.2 rounded-full text-[9px] font-bold font-serif uppercase border shadow-md ${
                        isRanked
                          ? 'bg-[#d4af37] text-black border-yellow-200'
                          : 'bg-black/90 text-neutral-400 border-neutral-700'
                      }`}
                    >
                      {perk.level}/{perk.maxLevel}
                    </div>
                  </div>

                  {/* Node Label */}
                  <span
                    className={`mt-1.5 text-[10px] sm:text-[11px] font-medium font-serif tracking-tight whitespace-nowrap px-2 py-0.5 rounded shadow-lg transition-colors ${
                      isSelected
                        ? 'bg-[#d4af37] text-black font-bold shadow-md shadow-[#d4af37]/30'
                        : isRanked
                        ? 'text-[#d4af37] bg-black/90 border border-[#d4af37]/30'
                        : 'text-neutral-400 bg-black/80 border border-white/5'
                    }`}
                  >
                    {itemText.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-xl mx-auto px-2 sm:px-4 py-2 flex flex-col gap-3 select-none flex-1 min-h-0 h-full overflow-y-auto pr-1">
      {/* Supernova Banner Header */}
      <div className="relative overflow-hidden p-3.5 sm:p-4 rounded-xl bg-[#121212]/95 border border-[#d4af37]/30 shadow-2xl shadow-black/80 flex flex-col items-center text-center gap-2">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2 text-[#d4af37]">
            <LucideIcons.RotateCcw size={20} className="animate-spin-slow" />
            <h2 className="text-xs sm:text-sm font-serif tracking-[0.15em] font-bold uppercase">
              {t.ascensionTitle}
            </h2>
          </div>

          {/* View Mode Switch */}
          <div className="flex items-center gap-1 bg-black/60 p-1 rounded-lg border border-white/10 text-[10px] font-serif">
            <button
              onClick={() => setViewMode('tree')}
              className={`px-2 py-0.5 rounded transition-colors flex items-center gap-1 ${
                viewMode === 'tree' ? 'bg-[#d4af37] text-black font-bold' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <LucideIcons.GitFork size={12} />
              {language === 'ja' ? 'ツリー' : 'Tree'}
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-2 py-0.5 rounded transition-colors flex items-center gap-1 ${
                viewMode === 'list' ? 'bg-[#d4af37] text-black font-bold' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <LucideIcons.List size={12} />
              {language === 'ja' ? 'リスト' : 'List'}
            </button>
          </div>
        </div>

        <p className="text-[11px] text-neutral-300 max-w-md font-sans leading-relaxed">
          {t.ascensionSubtitle}
        </p>

        {/* Essence Stats Row */}
        <div className="grid grid-cols-2 gap-2 w-full mt-1">
          <div className="p-2 sm:p-2.5 rounded-lg bg-white/5 border border-white/10 text-center font-serif">
            <span className="text-[9px] text-neutral-400 uppercase tracking-wider block">
              {t.essenceHeld}
            </span>
            <span className="text-sm sm:text-base font-bold text-[#d4af37] block">
              {formatNumber(essence)} 💎
            </span>
            <span className="text-[9px] text-neutral-400 block">
              (+{(essence * 10).toFixed(0)}% {language === 'ja' ? '全永久倍率' : 'Boost'})
            </span>
          </div>

          <div className="p-2 sm:p-2.5 rounded-lg bg-white/5 border border-white/10 text-center font-serif">
            <span className="text-[9px] text-neutral-400 uppercase tracking-wider block">
              {t.essencePending}
            </span>
            <span className="text-sm sm:text-base font-bold text-[#f3e5ab] block">
              +{formatNumber(calculatedPendingEssence)} 💎
            </span>
            <span className="text-[9px] text-[#d4af37]/80 block">
              {language === 'ja' ? '転生時に獲得' : 'On Supernova'}
            </span>
          </div>
        </div>

        {/* Supernova Trigger Button */}
        {!showConfirm ? (
          <button
            onClick={() => setShowConfirm(true)}
            disabled={calculatedPendingEssence <= 0}
            className={`w-full py-2 rounded-lg text-xs font-serif uppercase tracking-[0.12em] transition-all shadow-md ${
              calculatedPendingEssence > 0
                ? 'bg-[#d4af37] text-black border border-[#f3e5ab] hover:bg-[#e6ca65] active:scale-98 font-bold'
                : 'bg-white/5 text-neutral-500 border border-white/5 cursor-not-allowed'
            }`}
          >
            {calculatedPendingEssence > 0
              ? `${t.supernovaBtn} (+${calculatedPendingEssence} 💎)`
              : t.minEnergyRequired}
          </button>
        ) : (
          <div className="p-2.5 rounded-lg bg-black border border-[#d4af37]/50 flex flex-col gap-2 w-full font-serif">
            <p className="text-[11px] text-[#f3e5ab] font-medium leading-tight">
              {t.confirmSupernovaDesc}
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleSupernovaConfirm}
                className="flex-1 py-1.5 rounded bg-[#d4af37] text-black text-xs font-bold hover:bg-[#e6ca65]"
              >
                {t.confirmSupernovaBtn}
              </button>
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-1.5 rounded bg-white/10 text-neutral-300 text-xs font-medium hover:bg-white/20"
              >
                {t.cancelBtn}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* SKILL TREE VIEW MODE */}
      {viewMode === 'tree' ? (
        <div className="flex flex-col gap-3 flex-1 min-h-0">
          {renderTreeCanvas(false)}
          {selectedPerk && renderDetailPanel(selectedPerk)}
        </div>
      ) : (
        /* LIST VIEW MODE */
        <div className="flex flex-col gap-2 flex-1 min-h-0 overflow-y-auto pr-1">
          {perks.map((perk) => {
            const IconComponent =
              (LucideIcons[perk.iconName as keyof typeof LucideIcons] as React.ComponentType<{ size?: number; className?: string }>) ||
              LucideIcons.Star;

            const unlocked = isPerkUnlocked(perk);
            const isMaxLevel = perk.level >= perk.maxLevel;
            const cost = perk.costPerLevel * (perk.level + 1);
            const canAfford = essence >= cost && !isMaxLevel && unlocked;
            const itemText = getItemText(perk.id, language as Language, perk.name, perk.description);

            const parent = perks.find((p) => p.id === perk.reqPerkId);
            const parentText = parent
              ? getItemText(parent.id, language as Language, parent.name, parent.description)
              : null;

            return (
              <div
                key={perk.id}
                className={`p-3 rounded-xl border transition-all flex items-start sm:items-center gap-3 shrink-0 ${
                  unlocked ? 'bg-[#121212]/95 border-white/10' : 'bg-[#0a0a0c] border-white/5 opacity-60'
                }`}
              >
                <div className="p-2.5 rounded-lg bg-white/5 text-[#d4af37] border border-[#d4af37]/20 shrink-0 mt-0.5 sm:mt-0">
                  <IconComponent size={20} />
                </div>

                <div className="flex-1 min-w-0 pr-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-xs sm:text-sm font-medium text-neutral-100">{itemText.name}</h4>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-[#d4af37] border border-[#d4af37]/20 font-serif font-semibold shrink-0">
                      Rank {perk.level}/{perk.maxLevel}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-300/90 mt-0.5 font-sans leading-relaxed break-words">{itemText.description}</p>
                  {!unlocked && parent && (
                    <span className="text-[10px] text-red-400 block mt-1">
                      🔒 {language === 'ja' ? `要: ${parentText?.name} Lv.${perk.reqLevel || 1}` : `Requires: ${parentText?.name} Lv.${perk.reqLevel || 1}`}
                    </span>
                  )}
                </div>

                <button
                  onClick={() => onBuyPerk(perk.id)}
                  disabled={!canAfford || isMaxLevel}
                  className={`shrink-0 px-3 sm:px-3.5 py-2 rounded-lg text-xs font-serif transition-all border ${
                    isMaxLevel
                      ? 'bg-white/5 text-neutral-500 border-white/5 cursor-default'
                      : canAfford
                      ? 'bg-[#d4af37] text-black border-[#f3e5ab] hover:bg-[#e6ca65] active:scale-95 font-semibold shadow'
                      : 'bg-white/5 text-neutral-500 border-white/5 cursor-not-allowed'
                  }`}
                >
                  {isMaxLevel ? 'MAX' : `${t.buyBtn} (${cost} 💎)`}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* FULLSCREEN SKILL TREE OVERLAY MODAL */}
      {isFullscreenTree && (
        <div className="fixed inset-0 z-50 bg-[#050507]/98 p-3 sm:p-5 flex flex-col gap-3 backdrop-blur-xl animate-fade-in">
          {/* Fullscreen Header */}
          <div className="flex items-center justify-between bg-[#121215] p-3 rounded-xl border border-[#d4af37]/40 shrink-0">
            <div className="flex items-center gap-2.5">
              <LucideIcons.GitFork className="text-[#d4af37]" size={22} />
              <div>
                <h2 className="text-sm sm:text-base font-serif font-bold text-neutral-100 uppercase tracking-wider">
                  {language === 'ja' ? '大画面コズミック・スキルツリー' : 'Cosmic Skill Matrix'}
                </h2>
                <span className="text-[11px] text-[#d4af37] font-serif">
                  {language === 'ja' ? '全18ノードの転生パッシブツリー' : '18 Ascension Passive Perks'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="px-3 py-1.5 rounded-lg bg-black/60 border border-[#d4af37]/30 text-xs font-serif text-[#d4af37]">
                {t.essenceHeld}: <span className="font-bold">{formatNumber(essence)} 💎</span>
              </div>

              <button
                onClick={() => setIsFullscreenTree(false)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-neutral-200 transition-colors"
                title="Close Fullscreen"
              >
                <LucideIcons.X size={20} />
              </button>
            </div>
          </div>

          {/* Fullscreen Main Viewport + Selected Panel Split */}
          <div className="flex-1 min-h-0 w-full flex flex-col md:flex-row gap-3">
            <div className="flex-1 min-h-0 h-full">
              {renderTreeCanvas(true)}
            </div>

            {/* Side Detail Panel in Fullscreen */}
            {selectedPerk && (
              <div className="w-full md:w-80 shrink-0 overflow-y-auto">
                {renderDetailPanel(selectedPerk)}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
