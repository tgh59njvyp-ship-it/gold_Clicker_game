import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  THEMES,
  INITIAL_UPGRADES,
  INITIAL_SKILLS,
  INITIAL_ASCENSION_PERKS,
  INITIAL_ACHIEVEMENTS,
} from './data/gameData';
import {
  ThemeId,
  Upgrade,
  Skill,
  AscensionPerk,
  Achievement,
  GameStats,
  CelestialAnomaly,
} from './types';
import { sound } from './utils/audio';
import { HeaderBar } from './components/HeaderBar';
import { NavigationTabs, TabType } from './components/NavigationTabs';
import { CoreCanvas } from './components/CoreCanvas';
import { UpgradesView } from './components/UpgradesView';
import { SkillsView } from './components/SkillsView';
import { AscensionView } from './components/AscensionView';
import { AchievementsView } from './components/AchievementsView';
import { AnomalyOverlay } from './components/AnomalyOverlay';
import { ThemeModal } from './components/ThemeModal';
import { StatsModal } from './components/StatsModal';
import { OfflineModal } from './components/OfflineModal';
import { Flame, Sparkles } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'kinetic_core_clicker_save_v1';

export default function App() {
  // --- Game Primary State ---
  const [energy, setEnergy] = useState<number>(0);
  const [totalEnergyEarned, setTotalEnergyEarned] = useState<number>(0);
  const [essence, setEssence] = useState<number>(0);

  const [upgrades, setUpgrades] = useState<Upgrade[]>(INITIAL_UPGRADES);
  const [skills, setSkills] = useState<Skill[]>(INITIAL_SKILLS);
  const [perks, setPerks] = useState<AscensionPerk[]>(INITIAL_ASCENSION_PERKS);
  const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);

  const [themeId, setThemeId] = useState<ThemeId>('aurea');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(false);

  const [comboStreak, setComboStreak] = useState<number>(0);
  const [lastClickTime, setLastClickTime] = useState<number>(Date.now());

  const [activeTab, setActiveTab] = useState<TabType>('core');
  const [anomaly, setAnomaly] = useState<CelestialAnomaly | null>(null);

  const [showThemes, setShowThemes] = useState<boolean>(false);
  const [showStats, setShowStats] = useState<boolean>(false);
  const [offlineData, setOfflineData] = useState<{ timeAway: number; earned: number } | null>(null);

  const [stats, setStats] = useState<GameStats>({
    totalClicks: 0,
    manualEnergyEarned: 0,
    passiveEnergyEarned: 0,
    maxCombo: 0,
    anomaliesCaught: 0,
    totalSupernovas: 0,
    playTimeSeconds: 0,
    gameStartedAt: Date.now(),
  });

  const theme = THEMES[themeId] || THEMES.aurea;

  // --- Derived Multipliers & Stat Calculations ---
  const getTapPower = useCallback(() => {
    let basePower = 1;
    upgrades.forEach((u) => {
      if (u.category === 'click') {
        basePower += u.level * u.baseOutput;
      }
    });

    const kineticPerk = perks.find((p) => p.id === 'perk_kinetic_efficiency');
    const perkMult = 1 + (kineticPerk ? kineticPerk.level * kineticPerk.multiplierPerLevel : 0);
    const essenceMult = 1 + essence * 0.10; // +10% per Essence

    const overdriveSkill = skills.find((s) => s.id === 'skill_overdrive');
    const skillMult = overdriveSkill && overdriveSkill.activeRemaining > 0 ? overdriveSkill.multiplierEffect : 1;

    return Math.floor(basePower * perkMult * essenceMult * skillMult);
  }, [upgrades, perks, essence, skills]);

  const getPassivePerSec = useCallback(() => {
    let basePassive = 0;
    upgrades.forEach((u) => {
      if (u.category === 'generator') {
        basePassive += u.level * u.baseOutput;
      }
    });

    const starPerk = perks.find((p) => p.id === 'perk_star_knowledge');
    const perkMult = 1 + (starPerk ? starPerk.level * starPerk.multiplierPerLevel : 0);
    const essenceMult = 1 + essence * 0.10;

    const novaSkill = skills.find((s) => s.id === 'skill_novaburst');
    const skillMult = novaSkill && novaSkill.activeRemaining > 0 ? novaSkill.multiplierEffect : 1;

    return Math.floor(basePassive * perkMult * essenceMult * skillMult);
  }, [upgrades, perks, essence, skills]);

  const getComboMultiplier = useCallback(() => {
    const heatPerk = perks.find((p) => p.id === 'perk_heat_retention');
    const maxComboLimit = 10 + (heatPerk ? heatPerk.level * 2 : 0);
    return 1 + Math.min(maxComboLimit, comboStreak * 0.1);
  }, [comboStreak, perks]);

  const getCritChanceAndMult = useCallback(() => {
    const critPerk = perks.find((p) => p.id === 'perk_crit_affinity');
    let chance = 0.05 + (critPerk ? critPerk.level * 0.05 : 0);
    let mult = 2.0 + (critPerk ? critPerk.level * 0.5 : 0);

    const quantumSkill = skills.find((s) => s.id === 'skill_quantum_surge');
    if (quantumSkill && quantumSkill.activeRemaining > 0) {
      chance = 1.0; // 100% crit guarantee
      mult *= quantumSkill.multiplierEffect;
    }

    return { chance, mult };
  }, [perks, skills]);

  // --- Initialize & Load Save State ---
  useEffect(() => {
    try {
      const savedRaw = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (savedRaw) {
        const data = JSON.parse(savedRaw);
        setEnergy(data.energy || 0);
        setTotalEnergyEarned(data.totalEnergyEarned || 0);
        setEssence(data.essence || 0);
        setThemeId(data.themeId || 'aether');
        setSoundEnabled(data.soundEnabled ?? true);
        setMusicEnabled(data.musicEnabled ?? false);
        sound.setSoundEnabled(data.soundEnabled ?? true);

        if (data.stats) {
          setStats(data.stats);
        }

        // Restore upgrades level
        if (data.upgrades) {
          setUpgrades((prev) =>
            prev.map((u) => ({
              ...u,
              level: data.upgrades[u.id] ?? u.level,
            }))
          );
        }

        // Restore skills
        if (data.skillsUnlocked) {
          setSkills((prev) =>
            prev.map((s) => ({
              ...s,
              unlocked: data.skillsUnlocked[s.id] ?? s.unlocked,
            }))
          );
        }

        // Restore perks
        if (data.ascensionPerks) {
          setPerks((prev) =>
            prev.map((p) => ({
              ...p,
              level: data.ascensionPerks[p.id] ?? p.level,
            }))
          );
        }

        // Restore achievements
        if (data.achievementsUnlocked) {
          setAchievements((prev) =>
            prev.map((a) => ({
              ...a,
              unlocked: data.achievementsUnlocked.includes(a.id),
            }))
          );
        }

        // Offline earnings check
        if (data.lastSaveTime) {
          const now = Date.now();
          const timeAwaySec = Math.floor((now - data.lastSaveTime) / 1000);
          if (timeAwaySec > 10) {
            // Cap at 24 hours (86400s)
            const cappedTimeSec = Math.min(86400, timeAwaySec);
            // Calculate offline rate
            let passiveRate = 0;
            INITIAL_UPGRADES.forEach((u) => {
              if (u.category === 'generator') {
                const lvl = data.upgrades?.[u.id] ?? 0;
                passiveRate += lvl * u.baseOutput;
              }
            });
            const earned = Math.floor(passiveRate * cappedTimeSec);
            if (earned > 0) {
              setOfflineData({ timeAway: cappedTimeSec, earned });
            }
          }
        }
      }
    } catch {
      // ignore JSON parse error
    }
  }, []);

  // --- Auto-Save Effect ---
  useEffect(() => {
    const saveInterval = setInterval(() => {
      const upgradeLevels: Record<string, number> = {};
      upgrades.forEach((u) => (upgradeLevels[u.id] = u.level));

      const skillUnlockedMap: Record<string, boolean> = {};
      skills.forEach((s) => (skillUnlockedMap[s.id] = s.unlocked));

      const perkLevels: Record<string, number> = {};
      perks.forEach((p) => (perkLevels[p.id] = p.level));

      const unlockedAchievementIds = achievements.filter((a) => a.unlocked).map((a) => a.id);

      const saveData = {
        energy,
        totalEnergyEarned,
        essence,
        upgrades: upgradeLevels,
        skillsUnlocked: skillUnlockedMap,
        ascensionPerks: perkLevels,
        achievementsUnlocked: unlockedAchievementIds,
        themeId,
        soundEnabled,
        musicEnabled,
        stats,
        lastSaveTime: Date.now(),
      };

      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(saveData));
    }, 3000);

    return () => clearInterval(saveInterval);
  }, [energy, totalEnergyEarned, essence, upgrades, skills, perks, achievements, themeId, soundEnabled, musicEnabled, stats]);

  // --- Main Tick Game Loop (100ms precision) ---
  useEffect(() => {
    const tickInterval = setInterval(() => {
      const now = Date.now();

      // 1. Calculate Passive Production (0.1 sec fraction)
      const passivePerSec = getPassivePerSec();
      if (passivePerSec > 0) {
        const addedEnergy = passivePerSec / 10;
        setEnergy((prev) => prev + addedEnergy);
        setTotalEnergyEarned((prev) => prev + addedEnergy);
        setStats((prev) => ({
          ...prev,
          passiveEnergyEarned: prev.passiveEnergyEarned + addedEnergy,
        }));
      }

      // 2. Decay Combo Streak if idle for > 1.8 seconds
      setLastClickTime((lastTime) => {
        if (now - lastTime > 1800) {
          setComboStreak((streak) => Math.max(0, streak - 1));
        }
        return lastTime;
      });

      // 3. Update Skill Duration and Cooldown Timers
      setSkills((prevSkills) =>
        prevSkills.map((skill) => {
          let updatedActive = skill.activeRemaining;
          let updatedCooldown = skill.cooldownRemaining;

          if (updatedActive > 0) {
            updatedActive = Math.max(0, updatedActive - 0.1);
          } else if (updatedCooldown > 0) {
            updatedCooldown = Math.max(0, updatedCooldown - 0.1);
          }

          return {
            ...skill,
            activeRemaining: updatedActive,
            cooldownRemaining: updatedCooldown,
          };
        })
      );

      // 4. Update Play Time Stat (every 10 ticks = 1 sec)
      setStats((prev) => ({
        ...prev,
        playTimeSeconds: prev.playTimeSeconds + 0.1,
      }));

      // 5. Check and Update Achievements Progress
      setAchievements((prevAchs) =>
        prevAchs.map((ach) => {
          let currentVal = 0;
          if (ach.category === 'clicks') currentVal = stats.totalClicks;
          if (ach.category === 'energy') currentVal = totalEnergyEarned;
          if (ach.category === 'combos') currentVal = stats.maxCombo;
          if (ach.category === 'ascension') currentVal = stats.totalSupernovas;

          return {
            ...ach,
            progress: Math.max(ach.progress, currentVal),
          };
        })
      );
    }, 100);

    return () => clearInterval(tickInterval);
  }, [getPassivePerSec, stats.totalClicks, totalEnergyEarned, stats.maxCombo, stats.totalSupernovas]);

  // --- Celestial Anomaly Spawner Loop ---
  useEffect(() => {
    const anomalyInterval = setInterval(() => {
      // Chance to spawn if none active
      if (!anomaly && Math.random() < 0.35) {
        const anomalyPerk = perks.find((p) => p.id === 'perk_anomaly_magnet');
        const rewardMult = 1 + (anomalyPerk ? anomalyPerk.level * anomalyPerk.multiplierPerLevel : 0);

        const newAnomaly: CelestialAnomaly = {
          id: 'anom_' + Date.now(),
          x: 15 + Math.random() * 70,
          y: 20 + Math.random() * 60,
          size: 44,
          reward: Math.max(50, Math.floor(getPassivePerSec() * 25 + getTapPower() * 15)) * rewardMult,
          type: 'frenzy',
          duration: 8,
        };
        setAnomaly(newAnomaly);

        // Auto expire after 8s
        setTimeout(() => {
          setAnomaly(null);
        }, 8000);
      }
    }, 45000); // Check every 45 seconds

    return () => clearInterval(anomalyInterval);
  }, [anomaly, perks, getPassivePerSec, getTapPower]);

  // --- Core Tap Event Handler ---
  const handleTapCore = (tapX: number, tapY: number) => {
    const now = Date.now();
    setLastClickTime(now);

    // Calculate Combo
    const newStreak = comboStreak + 1;
    setComboStreak(newStreak);
    const comboMult = getComboMultiplier();

    // Calculate Crit
    const { chance: critChance, mult: critMult } = getCritChanceAndMult();
    const isCrit = Math.random() < critChance;

    const baseTapPower = getTapPower();
    const gainedEnergy = Math.floor(baseTapPower * comboMult * (isCrit ? critMult : 1));

    // Sound
    sound.playTapSound(newStreak, isCrit);

    // Update Energy and Stats
    setEnergy((prev) => prev + gainedEnergy);
    setTotalEnergyEarned((prev) => prev + gainedEnergy);

    setStats((prev) => ({
      ...prev,
      totalClicks: prev.totalClicks + 1,
      manualEnergyEarned: prev.manualEnergyEarned + gainedEnergy,
      maxCombo: Math.max(prev.maxCombo, newStreak),
    }));

    return { amount: gainedEnergy, isCrit };
  };

  // --- Actions & Handlers ---
  const handleBuyUpgrade = (upgradeId: string, quantity: number) => {
    const upgrade = upgrades.find((u) => u.id === upgradeId);
    if (!upgrade) return;

    let totalCost = 0;
    let currentCost = upgrade.baseCost * Math.pow(upgrade.costMultiplier, upgrade.level);
    for (let i = 0; i < quantity; i++) {
      totalCost += currentCost;
      currentCost *= upgrade.costMultiplier;
    }

    if (energy >= totalCost) {
      setEnergy((prev) => prev - totalCost);
      setUpgrades((prev) =>
        prev.map((u) => (u.id === upgradeId ? { ...u, level: u.level + quantity } : u))
      );
      sound.playUpgradeSound();
    }
  };

  const handleUnlockSkill = (skillId: string) => {
    const skill = skills.find((s) => s.id === skillId);
    if (!skill || skill.unlocked) return;

    if (energy >= skill.unlockCost) {
      setEnergy((prev) => prev - skill.unlockCost);
      setSkills((prev) =>
        prev.map((s) => (s.id === skillId ? { ...s, unlocked: true } : s))
      );
      sound.playUpgradeSound();
    }
  };

  const handleActivateSkill = (skillId: string) => {
    const skill = skills.find((s) => s.id === skillId);
    if (!skill || !skill.unlocked || skill.cooldownRemaining > 0 || skill.activeRemaining > 0) return;

    sound.playSkillSound();

    if (skill.id === 'skill_timewarp') {
      // Instant 30s passive energy warp
      const bonusEnergy = Math.floor(getPassivePerSec() * skill.multiplierEffect);
      setEnergy((prev) => prev + bonusEnergy);
      setTotalEnergyEarned((prev) => prev + bonusEnergy);

      setSkills((prev) =>
        prev.map((s) =>
          s.id === skillId
            ? { ...s, cooldownRemaining: s.cooldown }
            : s
        )
      );
    } else if (skill.id === 'skill_novaburst') {
      // Max combo + 15s passive boost
      setComboStreak(25);
      setSkills((prev) =>
        prev.map((s) =>
          s.id === skillId
            ? { ...s, activeRemaining: s.duration, cooldownRemaining: s.cooldown }
            : s
        )
      );
    } else {
      // Overdrive or Quantum Surge
      setSkills((prev) =>
        prev.map((s) =>
          s.id === skillId
            ? { ...s, activeRemaining: s.duration, cooldownRemaining: s.cooldown }
            : s
        )
      );
    }
  };

  const handleCatchAnomaly = (anomalyId: string) => {
    if (!anomaly || anomaly.id !== anomalyId) return;

    sound.playAnomalySound();
    setEnergy((prev) => prev + anomaly.reward);
    setTotalEnergyEarned((prev) => prev + anomaly.reward);
    setComboStreak((prev) => prev + 5);

    setStats((prev) => ({
      ...prev,
      anomaliesCaught: prev.anomaliesCaught + 1,
    }));

    setAnomaly(null);
  };

  const handleTriggerSupernova = () => {
    const pendingEssence = Math.floor(Math.pow(totalEnergyEarned / 100000, 0.4));
    if (pendingEssence <= 0) return;

    sound.playSupernovaSound();

    setEssence((prev) => prev + pendingEssence);
    setEnergy(0);
    setComboStreak(0);

    // Reset upgrades and skills
    setUpgrades(INITIAL_UPGRADES);
    setSkills(INITIAL_SKILLS);

    setStats((prev) => ({
      ...prev,
      totalSupernovas: prev.totalSupernovas + 1,
    }));
  };

  const handleBuyPerk = (perkId: string) => {
    const perk = perks.find((p) => p.id === perkId);
    if (!perk || perk.level >= perk.maxLevel) return;

    const cost = perk.costPerLevel * (perk.level + 1);
    if (essence >= cost) {
      setEssence((prev) => prev - cost);
      setPerks((prev) =>
        prev.map((p) => (p.id === perkId ? { ...p, level: p.level + 1 } : p))
      );
      sound.playUpgradeSound();
    }
  };

  const handleClaimAchievementReward = (achId: string) => {
    const ach = achievements.find((a) => a.id === achId);
    if (!ach || ach.unlocked) return;

    setEssence((prev) => prev + ach.rewardEssence);
    setAchievements((prev) =>
      prev.map((a) => (a.id === achId ? { ...a, unlocked: true } : a))
    );
    sound.playAnomalySound();
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    sound.setSoundEnabled(next);
  };

  const handleToggleMusic = () => {
    const next = !musicEnabled;
    setMusicEnabled(next);
    sound.setMusicEnabled(next);
  };

  const handleExportSave = () => {
    const upgradeLevels: Record<string, number> = {};
    upgrades.forEach((u) => (upgradeLevels[u.id] = u.level));

    const skillUnlockedMap: Record<string, boolean> = {};
    skills.forEach((s) => (skillUnlockedMap[s.id] = s.unlocked));

    const perkLevels: Record<string, number> = {};
    perks.forEach((p) => (perkLevels[p.id] = p.level));

    const saveData = {
      energy,
      totalEnergyEarned,
      essence,
      upgrades: upgradeLevels,
      skillsUnlocked: skillUnlockedMap,
      ascensionPerks: perkLevels,
      achievementsUnlocked: achievements.filter((a) => a.unlocked).map((a) => a.id),
      themeId,
      soundEnabled,
      musicEnabled,
      stats,
      lastSaveTime: Date.now(),
    };

    return btoa(JSON.stringify(saveData));
  };

  const handleImportSave = (saveCode: string): boolean => {
    try {
      const decoded = atob(saveCode);
      const data = JSON.parse(decoded);

      if (typeof data.energy === 'number') {
        setEnergy(data.energy);
        setTotalEnergyEarned(data.totalEnergyEarned || data.energy);
        setEssence(data.essence || 0);
        setThemeId(data.themeId || 'aether');

        if (data.upgrades) {
          setUpgrades((prev) =>
            prev.map((u) => ({ ...u, level: data.upgrades[u.id] ?? u.level }))
          );
        }
        if (data.stats) setStats(data.stats);
        return true;
      }
    } catch {
      // ignore invalid
    }
    return false;
  };

  const handleResetSave = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    setEnergy(0);
    setTotalEnergyEarned(0);
    setEssence(0);
    setComboStreak(0);
    setUpgrades(INITIAL_UPGRADES);
    setSkills(INITIAL_SKILLS);
    setPerks(INITIAL_ASCENSION_PERKS);
    setAchievements(INITIAL_ACHIEVEMENTS);
    setStats({
      totalClicks: 0,
      manualEnergyEarned: 0,
      passiveEnergyEarned: 0,
      maxCombo: 0,
      anomaliesCaught: 0,
      totalSupernovas: 0,
      playTimeSeconds: 0,
      gameStartedAt: Date.now(),
    });
  };

  const unclaimedAchievementsCount = achievements.filter(
    (a) => !a.unlocked && a.progress >= a.target
  ).length;

  const isOverdriveActive = skills.some(
    (s) => s.id === 'skill_overdrive' && s.activeRemaining > 0
  );

  return (
    <div
      className={`min-h-screen w-full bg-gradient-to-b ${theme.bgGradient} text-slate-100 flex flex-col justify-between font-sans relative overflow-x-hidden select-none`}
    >
      {/* Header Stat & Utility Bar */}
      <HeaderBar
        theme={theme}
        energy={energy}
        passivePerSec={getPassivePerSec()}
        comboStreak={comboStreak}
        comboMultiplier={getComboMultiplier()}
        soundEnabled={soundEnabled}
        musicEnabled={musicEnabled}
        onToggleSound={handleToggleSound}
        onToggleMusic={handleToggleMusic}
        onOpenThemes={() => setShowThemes(true)}
        onOpenStats={() => setShowStats(true)}
      />

      {/* Golden Celestial Anomaly Overlay */}
      <AnomalyOverlay
        theme={theme}
        anomaly={anomaly}
        onCatchAnomaly={handleCatchAnomaly}
      />

      {/* Main Tab Content Display */}
      <main className="flex-1 w-full max-w-xl mx-auto flex flex-col justify-center items-center py-2">
        {activeTab === 'core' && (
          <div className="w-full flex flex-col items-center justify-center gap-2">
            {/* Quick Skill Bar on Core view */}
            <div className="flex items-center justify-center gap-2 px-4 py-1.5 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-md">
              {skills.map((skill) => {
                const isActive = skill.activeRemaining > 0;
                const isOnCd = skill.cooldownRemaining > 0 && !isActive;

                return (
                  <button
                    key={skill.id}
                    onClick={() => handleActivateSkill(skill.id)}
                    disabled={!skill.unlocked || isOnCd}
                    className={`relative p-2 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-cyan-500 text-slate-950 border-cyan-300 animate-pulse shadow-md'
                        : skill.unlocked && !isOnCd
                        ? 'bg-slate-800 text-cyan-300 border-cyan-500/30 hover:bg-slate-700'
                        : 'bg-slate-900/60 text-slate-600 border-slate-800 cursor-not-allowed'
                    }`}
                  >
                    <Sparkles size={14} />
                    <span className="hidden sm:inline">{skill.name}</span>
                    {isActive ? (
                      <span className="text-[10px]">{Math.ceil(skill.activeRemaining)}s</span>
                    ) : isOnCd ? (
                      <span className="text-[10px] text-slate-500">
                        {Math.ceil(skill.cooldownRemaining)}s
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            {/* Kinetic Core Interactive Canvas */}
            <CoreCanvas
              theme={theme}
              comboStreak={comboStreak}
              isOverdrive={isOverdriveActive}
              onTapCore={handleTapCore}
            />
          </div>
        )}

        {activeTab === 'upgrades' && (
          <UpgradesView
            theme={theme}
            energy={energy}
            upgrades={upgrades}
            onBuyUpgrade={handleBuyUpgrade}
          />
        )}

        {activeTab === 'skills' && (
          <SkillsView
            theme={theme}
            energy={energy}
            skills={skills}
            onUnlockSkill={handleUnlockSkill}
            onActivateSkill={handleActivateSkill}
          />
        )}

        {activeTab === 'ascension' && (
          <AscensionView
            theme={theme}
            energy={energy}
            totalEnergyEarned={totalEnergyEarned}
            essence={essence}
            perks={perks}
            onTriggerSupernova={handleTriggerSupernova}
            onBuyPerk={handleBuyPerk}
          />
        )}

        {activeTab === 'achievements' && (
          <AchievementsView
            theme={theme}
            achievements={achievements}
            stats={stats}
            onClaimReward={handleClaimAchievementReward}
          />
        )}
      </main>

      {/* Bottom Segment Navigation Tabs */}
      <NavigationTabs
        theme={theme}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        unclaimedAchievementsCount={unclaimedAchievementsCount}
      />

      {/* Theme Selector Modal */}
      {showThemes && (
        <ThemeModal
          currentThemeId={themeId}
          onSelectTheme={(id) => {
            setThemeId(id);
            setShowThemes(false);
          }}
          onClose={() => setShowThemes(false)}
        />
      )}

      {/* Stats & Data Management Modal */}
      {showStats && (
        <StatsModal
          stats={stats}
          totalEnergyEarned={totalEnergyEarned}
          essence={essence}
          onClose={() => setShowStats(false)}
          onExportSave={handleExportSave}
          onImportSave={handleImportSave}
          onResetSave={handleResetSave}
        />
      )}

      {/* Offline Earnings Popup Modal */}
      {offlineData && (
        <OfflineModal
          timeAwaySeconds={offlineData.timeAway}
          earnedEnergy={offlineData.earned}
          onClaim={() => {
            setEnergy((prev) => prev + offlineData.earned);
            setTotalEnergyEarned((prev) => prev + offlineData.earned);
            setOfflineData(null);
          }}
        />
      )}
    </div>
  );
}
