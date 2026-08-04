import React, { useState } from 'react';
import { X, Copy, Download, Upload, RotateCcw } from 'lucide-react';
import { GameSaveData, GameStats } from '../types';
import { formatNumber, formatTime } from '../utils/format';
import { Language, TRANSLATIONS } from '../utils/i18n';

interface StatsModalProps {
  stats: GameStats;
  totalEnergyEarned: number;
  essence: number;
  language?: Language;
  onClose: () => void;
  onExportSave: () => string;
  onImportSave: (saveCode: string) => boolean;
  onResetSave: () => void;
}

export const StatsModal: React.FC<StatsModalProps> = ({
  stats,
  totalEnergyEarned,
  essence,
  language = 'ja',
  onClose,
  onExportSave,
  onImportSave,
  onResetSave,
}) => {
  const [importCode, setImportCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const t = TRANSLATIONS[language];

  const handleExport = () => {
    const code = onExportSave();
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleImport = () => {
    if (!importCode.trim()) return;
    const success = onImportSave(importCode.trim());
    if (success) {
      setStatusMsg(language === 'ja' ? 'セーブデータを復元しました！' : 'Save data restored successfully!');
      setImportCode('');
    } else {
      setStatusMsg(language === 'ja' ? '無効なセーブコードです。' : 'Invalid save code format.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md select-none">
      <div className="w-full max-w-md rounded-xl bg-[#121212] border border-white/10 p-5 shadow-2xl flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <h3 className="text-sm font-serif uppercase tracking-[0.15em] font-medium text-neutral-100">{t.statsTitle}</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-white/5"
          >
            <X size={18} />
          </button>
        </div>

        {/* Lifetime Stats */}
        <div className="grid grid-cols-2 gap-2 text-xs font-serif">
          <div className="p-3 rounded-lg bg-white/5 border border-white/10">
            <span className="text-neutral-400 block text-[10px] uppercase">{t.totalEnergy}</span>
            <span className="text-sm font-bold text-[#d4af37]">
              {formatNumber(totalEnergyEarned)}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-white/5 border border-white/10">
            <span className="text-neutral-400 block text-[10px] uppercase">{t.essenceHeld}</span>
            <span className="text-sm font-bold text-[#d4af37]">{essence} 💎</span>
          </div>

          <div className="p-3 rounded-lg bg-white/5 border border-white/10">
            <span className="text-neutral-400 block text-[10px] uppercase">{t.totalTaps}</span>
            <span className="text-sm font-bold text-neutral-200">
              {formatNumber(stats.totalClicks)}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-white/5 border border-white/10">
            <span className="text-neutral-400 block text-[10px] uppercase">{t.maxCombo}</span>
            <span className="text-sm font-bold text-[#f3e5ab]">{stats.maxCombo}x</span>
          </div>

          <div className="p-3 rounded-lg bg-white/5 border border-white/10">
            <span className="text-neutral-400 block text-[10px] uppercase">{t.anomalies}</span>
            <span className="text-sm font-bold text-[#d4af37]">
              {stats.anomaliesCaught}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-white/5 border border-white/10">
            <span className="text-neutral-400 block text-[10px] uppercase">{t.ascensions}</span>
            <span className="text-sm font-bold text-neutral-200">
              {stats.totalSupernovas}
            </span>
          </div>
        </div>

        {/* Save/Restore Section */}
        <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
          <span className="text-xs font-serif uppercase tracking-wider text-neutral-300">{t.saveManagement}</span>

          <div className="flex gap-2">
            <button
              onClick={handleExport}
              className="flex-1 py-2 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-serif text-neutral-200 flex items-center justify-center gap-1.5 border border-white/10"
            >
              <Copy size={14} />
              <span>{copied ? (language === 'ja' ? 'コピー完了!' : 'Copied!') : t.exportSave}</span>
            </button>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder={language === 'ja' ? 'セーブコードを貼り付け...' : 'Paste save code here...'}
              value={importCode}
              onChange={(e) => setImportCode(e.target.value)}
              className="flex-1 bg-black/60 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#d4af37]"
            />
            <button
              onClick={handleImport}
              className="px-3 py-1.5 rounded-lg bg-[#d4af37] text-black font-serif text-xs font-bold hover:bg-[#e6ca65]"
            >
              {t.importSave}
            </button>
          </div>

          {statusMsg && (
            <span className="text-[11px] font-serif text-[#d4af37] text-center">
              {statusMsg}
            </span>
          )}
        </div>

        {/* Danger Zone: Reset Save */}
        <div className="pt-2 border-t border-white/10">
          {!showResetConfirm ? (
            <button
              onClick={() => setShowResetConfirm(true)}
              className="w-full py-2 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-400 text-xs font-serif border border-red-800/40 flex items-center justify-center gap-1.5"
            >
              <RotateCcw size={14} />
              <span>{t.resetData}</span>
            </button>
          ) : (
            <div className="p-3 rounded-lg bg-red-950/80 border border-red-600 flex flex-col gap-2 text-center font-serif">
              <span className="text-xs text-red-200">
                {language === 'ja' ? 'すべてのセーブデータを消去しますか？' : 'Permanently purge all archive progress?'}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    onResetSave();
                    setShowResetConfirm(false);
                    onClose();
                  }}
                  className="flex-1 py-1.5 rounded bg-red-600 text-white text-xs font-bold hover:bg-red-500"
                >
                  {language === 'ja' ? '消去する' : 'Yes, Purge'}
                </button>
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 py-1.5 rounded bg-white/10 text-neutral-300 text-xs"
                >
                  {t.cancelBtn}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
