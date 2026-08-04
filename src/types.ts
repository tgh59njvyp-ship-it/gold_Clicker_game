export type ThemeId = 'aurea' | 'aether' | 'cyberpunk' | 'gold' | 'violet' | 'emerald' | 'crimson';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  primary: string; // e.g. '#06b6d4'
  secondary: string; // e.g. '#3b82f6'
  accent: string; // e.g. '#22d3ee'
  glow: string; // e.g. 'rgba(6, 182, 212, 0.5)'
  bgGradient: string; // Tailwind class or inline css
  cardBg: string;
  borderColor: string;
  particleColors: string[];
}

export type UpgradeCategory = 'click' | 'generator';

export interface Upgrade {
  id: string;
  name: string;
  description: string;
  category: UpgradeCategory;
  baseCost: number;
  costMultiplier: number;
  level: number;
  baseOutput: number; // Base energy/sec or base energy/click
  iconName: string;
  unlockedAtTotalEnergy: number;
}

export interface Skill {
  id: string;
  name: string;
  description: string;
  duration: number; // in seconds
  cooldown: number; // in seconds
  iconName: string;
  activeRemaining: number; // seconds remaining
  cooldownRemaining: number; // seconds remaining
  multiplierEffect: number;
  unlocked: boolean;
  unlockCost: number;
}

export interface AscensionPerk {
  id: string;
  name: string;
  description: string;
  level: number;
  maxLevel: number;
  costPerLevel: number; // Essence cost
  multiplierPerLevel: number; // e.g. 0.25 = +25%
  iconName: string;
  tier: number;
  reqPerkId?: string;
  reqLevel?: number;
  treePosition: { x: number; y: number }; // 0~100 percentage or grid column/row for responsive SVG tree
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: 'clicks' | 'energy' | 'combos' | 'upgrades' | 'ascension';
  target: number;
  progress: number;
  unlocked: boolean;
  rewardEssence: number;
  iconName: string;
}

export interface CelestialAnomaly {
  id: string;
  x: number; // percentage 10-90
  y: number; // percentage 10-80
  size: number;
  reward: number;
  type: 'frenzy' | 'burst' | 'essence';
  duration: number; // seconds left to click
}

export interface GameStats {
  totalClicks: number;
  manualEnergyEarned: number;
  passiveEnergyEarned: number;
  maxCombo: number;
  anomaliesCaught: number;
  totalSupernovas: number;
  playTimeSeconds: number;
  gameStartedAt: number;
}

export interface CosmicArtifact {
  id: string;
  name: string;
  description: string;
  costEssence: number;
  unlocked: boolean;
  effectType: 'all_power' | 'tap_crit' | 'combo_save' | 'passive_boost' | 'anomaly_frequency';
  effectValue: number; // multiplier or bonus
  iconName: string;
}

export interface QuantumResearch {
  id: string;
  name: string;
  description: string;
  baseCost: number;
  costMultiplier: number;
  level: number;
  multiplierPerLevel: number;
  iconName: string;
  effectType: 'global_multiplier' | 'auto_clicker' | 'essence_multiplier' | 'skill_cooldown';
}

export interface InfinityUpgrade {
  id: string;
  name: string;
  description: string;
  currencyType: 'ip' | 'infinity1' | 'infinity2' | 'infinity3'; // ip (Infinity Points), ∞, ∞², ∞³
  baseCost: number;
  costMultiplier: number;
  level: number;
  maxLevel?: number;
  multiplierPerLevel: number;
  iconName: string;
  effectType: 'energy_mult' | 'auto_break' | 'exponent_boost' | 'gen_inf1' | 'gen_inf2' | 'keep_upgrades' | 'break_infinity' | 'unlock_tier2' | 'unlock_tier3';
}

export type BuyMode = 1 | 10 | 100 | 'max';

export interface GameSaveData {
  energy: number;
  totalEnergyEarned: number;
  essence: number; // Ascension prestige currency
  infinityPoints?: number; // IP (無限ポイント earned by reaching 10^308)
  infinities1?: number; // ∞ (Tier 1 Infinity count)
  infinities2?: number; // ∞² (Tier 2 Infinity Infinities count)
  infinities3?: number; // ∞³ (Tier 3 Hyper Infinities count)
  infinitiesOmega?: number; // ∞^∞ (Omega Singularity count)
  infinityUpgrades?: Record<string, number>; // upgradeId -> level
  upgrades: Record<string, number>; // upgradeId -> level
  skillsUnlocked: Record<string, boolean>; // skillId -> boolean
  ascensionPerks: Record<string, number>; // perkId -> level
  artifactsUnlocked?: Record<string, boolean>; // artifactId -> unlocked
  researchLevels?: Record<string, number>; // researchId -> level
  autoBuyerEnabled?: boolean;
  achievementsUnlocked: string[];
  themeId: ThemeId;
  soundEnabled: boolean;
  musicEnabled: boolean;
  stats: GameStats;
  lastSaveTime: number;
}
