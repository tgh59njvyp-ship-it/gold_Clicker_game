import React from 'react';
import { Sparkles, Zap } from 'lucide-react';
import { CelestialAnomaly, ThemeConfig } from '../types';

interface AnomalyOverlayProps {
  theme: ThemeConfig;
  anomaly: CelestialAnomaly | null;
  onCatchAnomaly: (anomalyId: string) => void;
}

export const AnomalyOverlay: React.FC<AnomalyOverlayProps> = ({
  theme,
  anomaly,
  onCatchAnomaly,
}) => {
  if (!anomaly) return null;

  return (
    <button
      onClick={() => onCatchAnomaly(anomaly.id)}
      style={{
        left: `${anomaly.x}%`,
        top: `${anomaly.y}%`,
      }}
      className="absolute -translate-x-1/2 -translate-y-1/2 z-40 p-3 rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-yellow-300 text-slate-950 shadow-2xl shadow-amber-500/80 border-2 border-white animate-bounce cursor-pointer active:scale-125 transition-transform"
    >
      <div className="absolute -inset-2 rounded-full bg-amber-400/40 animate-ping pointer-events-none" />
      <div className="flex items-center gap-1 font-extrabold text-xs tracking-wider uppercase">
        <Sparkles size={18} className="animate-spin" />
        <span>ANOMALY!</span>
      </div>
    </button>
  );
};
