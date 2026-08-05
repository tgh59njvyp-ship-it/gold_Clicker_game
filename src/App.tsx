import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  THEMES,
  INITIAL_UPGRADES,
  INITIAL_SKILLS,
  INITIAL_ASCENSION_PERKS,
  INITIAL_ACHIEVEMENTS,
  INITIAL_COSMIC_ARTIFACTS,
  INITIAL_QUANTUM_RESEARCH,
  INITIAL_INFINITY_UPGRADES,
} from './data/gameData';
import {
  ThemeId,
  Upgrade,
  Skill,
  AscensionPerk,
  Achievement,
  GameStats,
  CelestialAnomaly,
  CosmicArtifact,
  QuantumResearch,
  InfinityUpgrade,
} from './types';
import { sound } from './utils/audio';
import { formatNumber } from './utils/format';
import { Language, getItemText } from './utils/i18n';
import { HeaderBar } from './components/HeaderBar';
import { NavigationTabs, TabType } from './components/NavigationTabs';
import { CoreCanvas } from './components/CoreCanvas';
import { UpgradesView } from './components/UpgradesView';
import { SkillsView } from './components/SkillsView';
import { ResearchView } from './components/ResearchView';
import { ArtifactsView } from './components/ArtifactsView';
import { InfinityView } from './components/InfinityView';
import { AscensionView } from './components/AscensionView';
import { AchievementsView } from './components/AchievementsView';
import { AnomalyOverlay } from './components/AnomalyOverlay';
import { ThemeModal } from './components/ThemeModal';
import { StatsModal } from './components/StatsModal';
import { OfflineModal } from './components/OfflineModal';
import { Flame, Sparkles, Volume2, VolumeX, Music, Palette, BarChart3, Globe } from 'lucide-react';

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
  const [artifacts, setArtifacts] = useState<CosmicArtifact[]>(INITIAL_COSMIC_ARTIFACTS);
  const [researchList, setResearchList] = useState<QuantumResearch[]>(INITIAL_QUANTUM_RESEARCH);
  const [infinityPoints, setInfinityPoints] = useState<number>(0);
  const [infinities1, setInfinities1] = useState<number>(0);
  const [infinities2, setInfinities2] = useState<number>(0);
  const [infinities3, setInfinities3] = useState<number>(0);
  const [infinitiesOmega, setInfinitiesOmega] = useState<number>(0);
  const [infinityUpgrades, setInfinityUpgrades] = useState<InfinityUpgrade[]>(INITIAL_INFINITY_UPGRADES);
  const [autoBuyerEnabled, setAutoBuyerEnabled] = useState<boolean>(false);

  const [themeId, setThemeId] = useState<ThemeId>('aurea');
  const [language, setLanguage] = useState<Language>('ja');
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

    // Apply all global multiplier research
    researchList.forEach((r) => {
      if (r.effectType === 'global_multiplier' && r.level > 0) {
        basePower *= (1 + r.level * r.multiplierPerLevel);
      }
    });

    // Quantum Research: Quantum Tap Matrix (+5% of total base passive per level to tap)
    const hyperTapsRes = researchList.find((r) => r.id === 'research_hyper_taps');
    if (hyperTapsRes && hyperTapsRes.level > 0) {
      let basePassive = 0;
      upgrades.forEach((u) => {
        if (u.category === 'generator') basePassive += u.level * u.baseOutput;
      });
      basePower += Math.floor(basePassive * hyperTapsRes.level * hyperTapsRes.multiplierPerLevel);
    }

    // Infinity Genesis: Add 10% of base passive to base tap power if unlocked
    const infinityGenesisPerk = perks.find((p) => p.id === 'perk_infinity_genesis');
    if (infinityGenesisPerk && infinityGenesisPerk.level > 0) {
      let basePassive = 0;
      upgrades.forEach((u) => {
        if (u.category === 'generator') basePassive += u.level * u.baseOutput;
      });
      basePower += Math.floor(basePassive * 0.10);
    }

    const coreGenesisPerk = perks.find((p) => p.id === 'perk_core_ignition');
    const coreMult = 1 + (coreGenesisPerk ? coreGenesisPerk.level * coreGenesisPerk.multiplierPerLevel : 0);

    const kineticPerk = perks.find((p) => p.id === 'perk_kinetic_efficiency');
    const perkMult = 1 + (kineticPerk ? kineticPerk.level * kineticPerk.multiplierPerLevel : 0);

    const hyperNovaPerk = perks.find((p) => p.id === 'perk_hyper_nova');
    const hyperMult = 1 + (hyperNovaPerk ? hyperNovaPerk.level * hyperNovaPerk.multiplierPerLevel : 0);

    const overlordPerk = perks.find((p) => p.id === 'perk_overlord_singularity');
    const overlordMult = overlordPerk ? Math.pow(2, overlordPerk.level) : 1;

    const omegaPerk = perks.find((p) => p.id === 'perk_omega_multiverse');
    const omegaMult = omegaPerk ? Math.pow(3, omegaPerk.level) : 1;

    // Artifact: Stardust Catalyst Gem (+5% per essence extra)
    const stardustGemArt = artifacts.find((a) => a.id === 'artifact_stardust_gem' && a.unlocked);
    const extraStardust = stardustGemArt ? 0.05 : 0;

    // Essence multiplier with Stardust Catalyst boost
    const stardustCatPerk = perks.find((p) => p.id === 'perk_stardust_magnet');
    const essencePerPiece = 0.10 + (stardustCatPerk ? stardustCatPerk.level * 0.03 : 0) + extraStardust;
    const essenceMult = 1 + essence * essencePerPiece;

    const warpDrivePerk = perks.find((p) => p.id === 'perk_warp_drive');
    const warpMult = 1 + (warpDrivePerk ? warpDrivePerk.level * 0.25 : 0);

    let skillMult = 1;
    skills.forEach((s) => {
      if (s.activeRemaining > 0 && s.multiplierEffect > 1) {
        skillMult *= (s.multiplierEffect * warpMult);
      }
    });

    // Artifact: Chrono Compass (+50% all power)
    const chronoArt = artifacts.find((a) => a.id === 'artifact_chrono_compass' && a.unlocked);
    const chronoMult = chronoArt ? 1.5 : 1.0;

    // Artifact: Omega Hypercube (2x total final power)
    const omegaCubeArt = artifacts.find((a) => a.id === 'artifact_omega_cube' && a.unlocked);
    const omegaCubeMult = omegaCubeArt ? 2.0 : 1.0;

    // Infinity Tier Multipliers
    const inf1Mult = 1 + infinities1 * 0.2;
    const inf2Mult = 1 + infinities2 * 2.0;
    const inf3Mult = 1 + infinities3 * 20.0;
    const infOmegaMult = 1 + infinitiesOmega * 200.0;

    const ipMultUp = infinityUpgrades.find((u) => u.id === 'inf_ip_mult');
    const ipMult = 1 + (ipMultUp ? ipMultUp.level * ipMultUp.multiplierPerLevel : 0);

    const overclockUp = infinityUpgrades.find((u) => u.id === 'inf_upgrade_overclock');
    const overclockMult = 1 + (overclockUp ? overclockUp.level * overclockUp.multiplierPerLevel : 0);

    const hyperExpUp = infinityUpgrades.find((u) => u.id === 'inf_upgrade_hyper_exponent');
    const expBonus = hyperExpUp ? hyperExpUp.level * 0.05 : 0;

    let total = Math.floor(
      basePower * coreMult * perkMult * hyperMult * overlordMult * omegaMult * essenceMult * skillMult * chronoMult * omegaCubeMult * inf1Mult * inf2Mult * inf3Mult * infOmegaMult * overclockMult * ipMult
    );

    if (expBonus > 0 && total > 1) {
      total = Math.floor(Math.pow(total, 1 + expBonus));
    }

    return total;
  }, [upgrades, perks, essence, skills, researchList, artifacts, infinities1, infinities2, infinities3, infinitiesOmega, infinityUpgrades]);

  const getPassivePerSec = useCallback(() => {
    let basePassive = 0;
    upgrades.forEach((u) => {
      if (u.category === 'generator') {
        basePassive += u.level * u.baseOutput;
      }
    });

    // Apply all global multiplier research
    researchList.forEach((r) => {
      if (r.effectType === 'global_multiplier' && r.level > 0) {
        basePassive *= (1 + r.level * r.multiplierPerLevel);
      }
    });

    const coreGenesisPerk = perks.find((p) => p.id === 'perk_core_ignition');
    const coreMult = 1 + (coreGenesisPerk ? coreGenesisPerk.level * coreGenesisPerk.multiplierPerLevel : 0);

    const starPerk = perks.find((p) => p.id === 'perk_star_knowledge');
    const perkMult = 1 + (starPerk ? starPerk.level * starPerk.multiplierPerLevel : 0);

    const astralResPerk = perks.find((p) => p.id === 'perk_astral_resonance');
    const astralMult = 1 + (astralResPerk ? astralResPerk.level * astralResPerk.multiplierPerLevel : 0);

    const passiveCritPerk = perks.find((p) => p.id === 'perk_passive_crit');
    const passiveCritMult = 1 + (passiveCritPerk ? passiveCritPerk.level * 0.15 : 0);

    const overlordPerk = perks.find((p) => p.id === 'perk_overlord_singularity');
    const overlordMult = overlordPerk ? Math.pow(2, overlordPerk.level) : 1;

    const omegaPerk = perks.find((p) => p.id === 'perk_omega_multiverse');
    const omegaMult = omegaPerk ? Math.pow(3, omegaPerk.level) : 1;

    // Artifact: Stardust Catalyst Gem (+5% per essence extra)
    const stardustGemArt = artifacts.find((a) => a.id === 'artifact_stardust_gem' && a.unlocked);
    const extraStardust = stardustGemArt ? 0.05 : 0;

    const stardustCatPerk = perks.find((p) => p.id === 'perk_stardust_magnet');
    const essencePerPiece = 0.10 + (stardustCatPerk ? stardustCatPerk.level * 0.03 : 0) + extraStardust;
    const essenceMult = 1 + essence * essencePerPiece;

    const warpDrivePerk = perks.find((p) => p.id === 'perk_warp_drive');
    const warpMult = 1 + (warpDrivePerk ? warpDrivePerk.level * 0.25 : 0);

    let skillMult = 1;
    skills.forEach((s) => {
      if (s.activeRemaining > 0 && s.multiplierEffect > 1) {
        skillMult *= (s.multiplierEffect * warpMult);
      }
    });

    // Artifact: Chrono Compass (+50% all power)
    const chronoArt = artifacts.find((a) => a.id === 'artifact_chrono_compass' && a.unlocked);
    const chronoMult = chronoArt ? 1.5 : 1.0;

    // Artifact: Omega Hypercube (2x total final power)
    const omegaCubeArt = artifacts.find((a) => a.id === 'artifact_omega_cube' && a.unlocked);
    const omegaCubeMult = omegaCubeArt ? 2.0 : 1.0;

    // Infinity Tier Multipliers
    const inf1Mult = 1 + infinities1 * 0.2;
    const inf2Mult = 1 + infinities2 * 2.0;
    const inf3Mult = 1 + infinities3 * 20.0;
    const infOmegaMult = 1 + infinitiesOmega * 200.0;

    const ipMultUp = infinityUpgrades.find((u) => u.id === 'inf_ip_mult');
    const ipMult = 1 + (ipMultUp ? ipMultUp.level * ipMultUp.multiplierPerLevel : 0);

    const overclockUp = infinityUpgrades.find((u) => u.id === 'inf_upgrade_overclock');
    const overclockMult = 1 + (overclockUp ? overclockUp.level * overclockUp.multiplierPerLevel : 0);

    const hyperExpUp = infinityUpgrades.find((u) => u.id === 'inf_upgrade_hyper_exponent');
    const expBonus = hyperExpUp ? hyperExpUp.level * 0.05 : 0;

    let total = Math.floor(
      basePassive * coreMult * perkMult * astralMult * passiveCritMult * overlordMult * omegaMult * essenceMult * skillMult * chronoMult * omegaCubeMult * inf1Mult * inf2Mult * inf3Mult * infOmegaMult * overclockMult * ipMult
    );

    if (expBonus > 0 && total > 1) {
      total = Math.floor(Math.pow(total, 1 + expBonus));
    }

    return total;
  }, [upgrades, perks, essence, skills, researchList, artifacts, infinities1, infinities2, infinities3, infinitiesOmega, infinityUpgrades]);

  const getComboMultiplier = useCallback(() => {
    const heatPerk = perks.find((p) => p.id === 'perk_heat_retention');
    const maxComboLimit = 10 + (heatPerk ? heatPerk.level * 2 : 0);
    return 1 + Math.min(maxComboLimit, comboStreak * 0.1);
  }, [comboStreak, perks]);

  const getCritChanceAndMult = useCallback(() => {
    const critPerk = perks.find((p) => p.id === 'perk_crit_affinity');
    let chance = 0.05 + (critPerk ? critPerk.level * 0.05 : 0);
    let mult = 2.0 + (critPerk ? critPerk.level * 0.5 : 0);

    // Artifact: Singularity Core (+10% Crit Chance, +100% Crit Mult)
    const singCoreArt = artifacts.find((a) => a.id === 'artifact_singularity_core' && a.unlocked);
    if (singCoreArt) {
      chance += 0.10;
      mult += 1.0;
    }

    const quantumSkill = skills.find((s) => s.id === 'skill_quantum_surge');
    if (quantumSkill && quantumSkill.activeRemaining > 0) {
      chance = 1.0; // 100% crit guarantee
      mult *= quantumSkill.multiplierEffect;
    }

    return { chance, mult };
  }, [perks, skills, artifacts]);

  // --- Initialize & Load Save State ---
  useEffect(() => {
    try {
      const savedRaw = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (savedRaw) {
        const data = JSON.parse(savedRaw);
        setEnergy(data.energy || 0);
        setTotalEnergyEarned(data.totalEnergyEarned || 0);
        setEssence(data.essence || 0);
        if (data.infinityPoints !== undefined) setInfinityPoints(data.infinityPoints);
        if (data.infinities1 !== undefined) setInfinities1(data.infinities1);
        if (data.infinities2 !== undefined) setInfinities2(data.infinities2);
        if (data.infinities3 !== undefined) setInfinities3(data.infinities3);
        if (data.infinitiesOmega !== undefined) setInfinitiesOmega(data.infinitiesOmega);

        if (data.infinityUpgrades) {
          setInfinityUpgrades((prev) =>
            prev.map((iu) => ({
              ...iu,
              level: data.infinityUpgrades![iu.id] ?? iu.level,
            }))
          );
        }
        setThemeId(data.themeId || 'aurea');
        setLanguage(data.language || 'ja');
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

        // Restore artifacts
        if (data.artifactsUnlocked) {
          setArtifacts((prev) =>
            prev.map((art) => ({
              ...art,
              unlocked: data.artifactsUnlocked[art.id] ?? art.unlocked,
            }))
          );
        }

        // Restore research
        if (data.researchLevels) {
          setResearchList((prev) =>
            prev.map((r) => ({
              ...r,
              level: data.researchLevels[r.id] ?? r.level,
            }))
          );
        }

        if (data.autoBuyerEnabled !== undefined) {
          setAutoBuyerEnabled(data.autoBuyerEnabled);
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

      const artifactsUnlockedMap: Record<string, boolean> = {};
      artifacts.forEach((art) => (artifactsUnlockedMap[art.id] = art.unlocked));

      const researchLevelsMap: Record<string, number> = {};
      researchList.forEach((r) => (researchLevelsMap[r.id] = r.level));

      const infinityUpgradesMap: Record<string, number> = {};
      infinityUpgrades.forEach((iu) => (infinityUpgradesMap[iu.id] = iu.level));

      const saveData = {
        energy,
        totalEnergyEarned,
        essence,
        infinityPoints,
        infinities1,
        infinities2,
        infinities3,
        infinitiesOmega,
        infinityUpgrades: infinityUpgradesMap,
        upgrades: upgradeLevels,
        skillsUnlocked: skillUnlockedMap,
        ascensionPerks: perkLevels,
        artifactsUnlocked: artifactsUnlockedMap,
        researchLevels: researchLevelsMap,
        autoBuyerEnabled,
        achievementsUnlocked: unlockedAchievementIds,
        themeId,
        language,
        soundEnabled,
        musicEnabled,
        stats,
        lastSaveTime: Date.now(),
      };

      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(saveData));
    }, 3000);

    return () => clearInterval(saveInterval);
  }, [energy, totalEnergyEarned, essence, infinities1, infinities2, infinities3, infinitiesOmega, infinityUpgrades, upgrades, skills, perks, artifacts, researchList, autoBuyerEnabled, achievements, themeId, language, soundEnabled, musicEnabled, stats]);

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
    if (!upgrade || quantity <= 0) return;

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

  const handleBuyArtifact = (artifactId: string) => {
    const art = artifacts.find((a) => a.id === artifactId);
    if (!art || art.unlocked || essence < art.costEssence) return;

    setEssence((prev) => prev - art.costEssence);
    setArtifacts((prev) =>
      prev.map((a) => (a.id === artifactId ? { ...a, unlocked: true } : a))
    );
    sound.playAnomalySound();
  };

  const handleBuyResearch = (researchId: string) => {
    const resItem = researchList.find((r) => r.id === researchId);
    if (!resItem) return;
    const cost = Math.floor(resItem.baseCost * Math.pow(resItem.costMultiplier, resItem.level));
    if (energy < cost) return;

    setEnergy((prev) => prev - cost);
    setResearchList((prev) =>
      prev.map((r) => (r.id === researchId ? { ...r, level: r.level + 1 } : r))
    );
    sound.playUpgradeSound();
  };

  const handleBigCrunch = () => {
    sound.playSupernovaSound();
    if (energy < 1e308) return;

    const extra = energy > 1e308 ? Math.floor(Math.log10(energy) - 308) : 0;
    const gainedIP = Math.max(1, 1 + extra);
    setInfinityPoints((prev) => prev + gainedIP);

    const tier2Up = infinityUpgrades.find((iu) => iu.id === 'inf_ip_tier2');
    if (tier2Up && tier2Up.level > 0) {
      setInfinities1((prev) => prev + 1);
    }
    const tier3Up = infinityUpgrades.find((iu) => iu.id === 'inf_ip_tier3');
    if (tier3Up && tier3Up.level > 0) {
      setInfinities2((prev) => prev + 1);
    }

    const keepUp = infinityUpgrades.find((iu) => iu.id === 'inf_ip_keep');
    const keepRatio = keepUp && keepUp.level > 0 ? 0.5 : 0;

    if (keepRatio > 0) {
      setUpgrades((prev) =>
        prev.map((u) => ({
          ...u,
          level: Math.floor(u.level * keepRatio),
        }))
      );
    } else {
      setUpgrades((prev) => prev.map((u) => ({ ...u, level: 0 })));
    }

    setEnergy(0);
  };

  const handleBreakInfinity = (tier: 1 | 2 | 3) => {
    sound.playSupernovaSound();
    if (tier === 1) {
      if (energy < 1e12) return;
      const gained = Math.max(1, Math.floor(Math.pow(energy / 1e12, 0.35)));
      setInfinities1((prev) => prev + gained);
      setEnergy(0);
    } else if (tier === 2) {
      if (infinities1 < 1e6) return;
      const gained = Math.max(1, Math.floor(Math.pow(infinities1 / 1e6, 0.35)));
      setInfinities2((prev) => prev + gained);
      setInfinities1(0);
    } else if (tier === 3) {
      if (infinities2 < 1e6) return;
      const gained = Math.max(1, Math.floor(Math.pow(infinities2 / 1e6, 0.35)));
      setInfinities3((prev) => prev + gained);
      setInfinities2(0);
    }
  };

  const handleBuyInfinityUpgrade = (upgradeId: string) => {
    const upgrade = infinityUpgrades.find((iu) => iu.id === upgradeId);
    if (!upgrade) return;

    if (upgrade.maxLevel !== undefined && upgrade.level >= upgrade.maxLevel) return;

    const cost = Math.floor(upgrade.baseCost * Math.pow(upgrade.costMultiplier, upgrade.level));

    if (upgrade.currencyType === 'ip') {
      if (infinityPoints < cost) return;
      setInfinityPoints((prev) => prev - cost);
    } else if (upgrade.currencyType === 'infinity1') {
      if (infinities1 < cost) return;
      setInfinities1((prev) => prev - cost);
    } else if (upgrade.currencyType === 'infinity2') {
      if (infinities2 < cost) return;
      setInfinities2((prev) => prev - cost);
    } else if (upgrade.currencyType === 'infinity3') {
      if (infinities3 < cost) return;
      setInfinities3((prev) => prev - cost);
    }

    setInfinityUpgrades((prev) =>
      prev.map((iu) => (iu.id === upgradeId ? { ...iu, level: iu.level + 1 } : iu))
    );
    sound.playUpgradeSound();
  };

  // Passive Infinity Cascade & Auto-Crunch Loop
  useEffect(() => {
    const infInterval = setInterval(() => {
      // Omega Loop: Generate ∞² passively per second
      const omegaLoopUp = infinityUpgrades.find((iu) => iu.id === 'inf_upgrade_omega_loop');
      if (omegaLoopUp && omegaLoopUp.level > 0) {
        setInfinities2((prev) => prev + omegaLoopUp.level);
      }

      // Auto Big Crunch: Trigger when 10^308 reached if auto-crunch unlocked
      const autoCrunchUp = infinityUpgrades.find((iu) => iu.id === 'inf_ip_autobreak');
      if (autoCrunchUp && autoCrunchUp.level > 0 && energy >= 1e308) {
        handleBigCrunch();
      }
    }, 1000);

    return () => clearInterval(infInterval);
  }, [infinityUpgrades, energy]);

  // Auto-buyer loop effect
  useEffect(() => {
    if (!autoBuyerEnabled) return;
    const autoInterval = setInterval(() => {
      let cheapestUpgrade: Upgrade | null = null;
      let minCost = Infinity;

      upgrades.forEach((u) => {
        const cost = u.baseCost * Math.pow(u.costMultiplier, u.level);
        if (cost <= energy && cost < minCost) {
          minCost = cost;
          cheapestUpgrade = u;
        }
      });

      if (cheapestUpgrade) {
        handleBuyUpgrade((cheapestUpgrade as Upgrade).id, 1);
      }
    }, 450);

    return () => clearInterval(autoInterval);
  }, [autoBuyerEnabled, energy, upgrades]);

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
    const essencePerk = perks.find((p) => p.id === 'perk_essence_affinity');
    const essenceMult = 1 + (essencePerk ? essencePerk.level * essencePerk.multiplierPerLevel : 0);

    // Quantum Research: Singularity Harvest (+25% Essence / level)
    const singHarvestRes = researchList.find((r) => r.id === 'research_singularity_harvest');
    const researchEssenceMult = 1 + (singHarvestRes ? singHarvestRes.level * singHarvestRes.multiplierPerLevel : 0);

    const pendingEssence = Math.floor(
      Math.pow(totalEnergyEarned / 100000, 0.4) * essenceMult * researchEssenceMult
    );
    if (pendingEssence <= 0) return;

    sound.playSupernovaSound();

    setEssence((prev) => prev + pendingEssence);
    setEnergy(0);
    setTotalEnergyEarned(0);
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

    if (perk.reqPerkId) {
      const parent = perks.find((p) => p.id === perk.reqPerkId);
      const reqLvl = perk.reqLevel || 1;
      if (!parent || parent.level < reqLvl) return;
    }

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
      className={`h-screen w-full bg-gradient-to-b ${theme.bgGradient} text-slate-100 flex flex-col justify-between font-sans relative overflow-hidden select-none`}
    >
      {/* Standard HeaderBar (Visible in Portrait mode) */}
      <div className="shrink-0 landscape:hidden">
        <HeaderBar
          theme={theme}
          energy={energy}
          passivePerSec={getPassivePerSec()}
          comboStreak={comboStreak}
          comboMultiplier={getComboMultiplier()}
          soundEnabled={soundEnabled}
          musicEnabled={musicEnabled}
          language={language}
          onToggleSound={handleToggleSound}
          onToggleMusic={handleToggleMusic}
          onToggleLanguage={() => setLanguage((l) => (l === 'ja' ? 'en' : 'ja'))}
          onOpenThemes={() => setShowThemes(true)}
          onOpenStats={() => setShowStats(true)}
        />
      </div>

      {/* Golden Celestial Anomaly Overlay */}
      <AnomalyOverlay
        theme={theme}
        anomaly={anomaly}
        onCatchAnomaly={handleCatchAnomaly}
      />

      {/* Main Content Layout - Single Column in Portrait, Side-by-Side Dual Pane in Landscape */}
      <main className="flex-1 min-h-0 w-full max-w-5xl mx-auto flex flex-col landscape:flex-row overflow-hidden p-2 gap-2">
        {/* Left Column (Core Canvas + Energy Stats in Landscape, OR Core view in Portrait) */}
        <div
          className={`
            ${activeTab === 'core' ? 'flex flex-col flex-1 min-h-0 w-full items-center justify-center' : 'hidden landscape:flex landscape:flex-col landscape:w-[42%] landscape:min-h-0'}
            gap-2
          `}
        >
          {/* Landscape Compact Header Bar */}
          <div className="hidden landscape:flex flex-col gap-1 p-2 rounded-xl bg-[#121212]/90 border border-white/10 backdrop-blur-md shrink-0 w-full">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  className="w-2 h-2 rounded-full animate-pulse shadow-[0_0_8px]"
                  style={{ backgroundColor: theme.primary, boxShadow: `0 0 10px ${theme.primary}` }}
                />
                <h1 className="text-[10px] font-serif tracking-[0.2em] uppercase text-neutral-300 font-medium">
                  KINETIC CORE
                </h1>
              </div>

              {/* Utility Icons */}
              <div className="flex items-center gap-1 bg-white/5 px-2 py-0.5 rounded-full border border-white/10">
                <button
                  onClick={() => setLanguage((l) => (l === 'ja' ? 'en' : 'ja'))}
                  className="p-1 rounded-full text-neutral-400 hover:text-[#d4af37] font-serif text-[10px] flex items-center gap-0.5"
                  title="Toggle Language"
                >
                  <Globe size={13} />
                  <span className="font-bold uppercase">{language}</span>
                </button>
                <button
                  onClick={handleToggleSound}
                  className={`p-1 rounded-full transition-colors ${
                    soundEnabled ? 'text-[#d4af37]' : 'text-neutral-500'
                  }`}
                >
                  {soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
                </button>
                <button
                  onClick={handleToggleMusic}
                  className={`p-1 rounded-full transition-colors ${
                    musicEnabled ? 'text-[#d4af37]' : 'text-neutral-500'
                  }`}
                >
                  <Music size={13} />
                </button>
                <button
                  onClick={() => setShowThemes(true)}
                  className="p-1 rounded-full text-neutral-400 hover:text-[#d4af37]"
                >
                  <Palette size={13} />
                </button>
                <button
                  onClick={() => setShowStats(true)}
                  className="p-1 rounded-full text-neutral-400 hover:text-[#d4af37]"
                >
                  <BarChart3 size={13} />
                </button>
              </div>
            </div>

            {/* Score in Landscape */}
            <div className="flex items-baseline justify-between px-1">
              <div
                className="text-2xl font-serif font-bold tracking-tight"
                style={{
                  color: theme.primary,
                  textShadow: `0 0 15px ${theme.glow}`,
                }}
              >
                {formatNumber(energy)}
              </div>
              <div className="text-[10px] font-serif text-[#d4af37]">
                +{formatNumber(getPassivePerSec())}/s
              </div>
            </div>

            {comboStreak > 0 && (
              <div className="flex items-center gap-1 text-[10px] text-[#f3e5ab] font-serif">
                <Flame size={12} className="text-[#d4af37]" />
                <span>Combo {comboStreak}x ({getComboMultiplier().toFixed(1)}x)</span>
              </div>
            )}
          </div>

          {/* Quick Skill Bar */}
          <div className="flex items-center justify-center gap-1.5 px-3 py-1 rounded-xl bg-[#121212]/80 border border-white/10 backdrop-blur-md shrink-0">
            {skills.map((skill) => {
              const isActive = skill.activeRemaining > 0;
              const isOnCd = skill.cooldownRemaining > 0 && !isActive;
              const itemText = getItemText(skill.id, language, skill.name, skill.description);

              return (
                <button
                  key={skill.id}
                  onClick={() => handleActivateSkill(skill.id)}
                  disabled={!skill.unlocked || isOnCd}
                  className={`relative px-2 py-1 rounded-lg text-[10px] font-serif transition-all border flex items-center gap-1 ${
                    isActive
                      ? 'bg-[#d4af37] text-black border-[#f3e5ab] font-bold animate-pulse'
                      : skill.unlocked && !isOnCd
                      ? 'bg-white/5 text-[#d4af37] border-[#d4af37]/30 hover:bg-white/10'
                      : 'bg-white/[0.02] text-neutral-600 border-white/5 cursor-not-allowed'
                  }`}
                >
                  <Sparkles size={12} />
                  <span className="truncate max-w-[70px]">{itemText.name}</span>
                  {isActive ? (
                    <span className="font-sans text-[9px]">{Math.ceil(skill.activeRemaining)}s</span>
                  ) : isOnCd ? (
                    <span className="font-sans text-[9px] text-neutral-500">
                      {Math.ceil(skill.cooldownRemaining)}s
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {/* Kinetic Core Interactive Canvas */}
          <div className="flex-1 min-h-0 w-full flex items-center justify-center">
            <CoreCanvas
              theme={theme}
              comboStreak={comboStreak}
              isOverdrive={isOverdriveActive}
              language={language}
              onTapCore={handleTapCore}
            />
          </div>
        </div>

        {/* Right Column (Tab Views in Landscape, OR selected Tab View in Portrait) */}
        <div
          className={`
            ${activeTab !== 'core' ? 'flex flex-col flex-1 min-h-0 w-full' : 'hidden landscape:flex landscape:flex-col landscape:w-[58%] landscape:min-h-0'}
            h-full overflow-hidden
          `}
        >
          {/* Landscape Tab Navigation Bar */}
          <div className="hidden landscape:block shrink-0 mb-1">
            <NavigationTabs
              theme={theme}
              activeTab={activeTab === 'core' ? 'upgrades' : activeTab}
              language={language}
              onSelectTab={setActiveTab}
              unclaimedAchievementsCount={unclaimedAchievementsCount}
            />
          </div>

          <div className="flex-1 min-h-0 h-full w-full overflow-hidden">
            {(activeTab === 'upgrades' || (activeTab === 'core' && true)) && (
              <div className={activeTab === 'core' ? 'hidden landscape:block h-full' : 'h-full'}>
                <UpgradesView
                  theme={theme}
                  energy={energy}
                  upgrades={upgrades}
                  autoBuyerEnabled={autoBuyerEnabled}
                  language={language}
                  onBuyUpgrade={handleBuyUpgrade}
                  onToggleAutoBuyer={() => setAutoBuyerEnabled((prev) => !prev)}
                />
              </div>
            )}

            {activeTab === 'research' && (
              <ResearchView
                theme={theme}
                energy={energy}
                researchList={researchList}
                language={language}
                onBuyResearch={handleBuyResearch}
              />
            )}

            {activeTab === 'artifacts' && (
              <ArtifactsView
                theme={theme}
                essence={essence}
                artifacts={artifacts}
                language={language}
                onBuyArtifact={handleBuyArtifact}
              />
            )}

            {activeTab === 'infinity' && (
              <InfinityView
                theme={theme}
                energy={energy}
                infinityPoints={infinityPoints}
                infinities1={infinities1}
                infinities2={infinities2}
                infinities3={infinities3}
                infinitiesOmega={infinitiesOmega}
                infinityUpgrades={infinityUpgrades}
                language={language}
                onBigCrunch={handleBigCrunch}
                onBreakInfinity={handleBreakInfinity}
                onBuyInfinityUpgrade={handleBuyInfinityUpgrade}
              />
            )}

            {activeTab === 'skills' && (
              <SkillsView
                theme={theme}
                energy={energy}
                skills={skills}
                language={language}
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
                language={language}
                onTriggerSupernova={handleTriggerSupernova}
                onBuyPerk={handleBuyPerk}
              />
            )}

            {activeTab === 'achievements' && (
              <AchievementsView
                theme={theme}
                achievements={achievements}
                stats={stats}
                language={language}
                onClaimReward={handleClaimAchievementReward}
              />
            )}
          </div>
        </div>
      </main>

      {/* Bottom Navigation Tabs (Visible in Portrait mode) */}
      <div className="shrink-0 landscape:hidden">
        <NavigationTabs
          theme={theme}
          activeTab={activeTab}
          language={language}
          onSelectTab={setActiveTab}
          unclaimedAchievementsCount={unclaimedAchievementsCount}
        />
      </div>

      {/* Theme Selector Modal */}
      {showThemes && (
        <ThemeModal
          currentThemeId={themeId}
          language={language}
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
          language={language}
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
          language={language}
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
