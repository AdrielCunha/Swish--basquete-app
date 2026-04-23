import { useState, useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { SportKey, GameMode, SportData, AllSportsData, ModeStats } from '../types';
import { SPORT_LIST } from '../config/sports';

const STORAGE_KEY = 'swish_sports_v2';

function createEmptySportData(): SportData {
  return {
    highScores: { free: 0, timed: 0, streak: 0 },
    lifetimeStats: {
      free: { shots: 0, baskets: 0 },
      timed: { shots: 0, baskets: 0 },
      streak: { shots: 0, baskets: 0 },
    },
    selectedProjectile: 'classic',
    selectedTarget: 'red',
    selectedTheme: 'street',
  };
}

function createEmptyAllData(): AllSportsData {
  const data: Partial<AllSportsData> = {};
  for (const key of SPORT_LIST) {
    data[key] = createEmptySportData();
  }
  return data as AllSportsData;
}

/** Migrates legacy swish_prefs (basketball-only) to the new multi-sport format */
async function migrateFromLegacy(): Promise<AllSportsData | null> {
  const legacy = await AsyncStorage.getItem('swish_prefs');
  if (!legacy) return null;
  try {
    const parsed = JSON.parse(legacy);
    const data = createEmptyAllData();
    // Migrate basketball data
    const bb = data.basketball;
    if (parsed.highScores) bb.highScores = { ...bb.highScores, ...parsed.highScores };
    if (parsed.lifetimeStats) {
      if (typeof parsed.lifetimeStats.shots === 'number') {
        bb.lifetimeStats.free = parsed.lifetimeStats;
      } else {
        bb.lifetimeStats = { ...bb.lifetimeStats, ...parsed.lifetimeStats };
      }
    }
    if (parsed.ball) bb.selectedProjectile = parsed.ball;
    if (parsed.hoop) bb.selectedTarget = parsed.hoop;
    if (parsed.theme) bb.selectedTheme = parsed.theme;
    return data;
  } catch { return null; }
}

export interface GameDataHook {
  ready: boolean;
  allData: AllSportsData;
  muted: boolean;
  haptics: boolean;

  // Per-sport data access
  getSportData: (sport: SportKey) => SportData;
  getHighScore: (sport: SportKey, mode: GameMode) => number;
  getLifetimeStats: (sport: SportKey, mode: GameMode) => ModeStats;

  // Updates
  updateHighScore: (sport: SportKey, mode: GameMode, score: number) => void;
  recordShot: (sport: SportKey, mode: GameMode, scored: boolean) => void;
  setCustomization: (sport: SportKey, key: 'selectedProjectile' | 'selectedTarget' | 'selectedTheme', value: string) => void;

  // Resets
  resetLifetimeStats: (sport: SportKey) => void;
  resetHighScores: (sport: SportKey) => void;

  // Global settings
  setMuted: (m: boolean) => void;
  setHaptics: (h: boolean) => void;
}

export function useGameData(): GameDataHook {
  const [allData, setAllData] = useState<AllSportsData>(createEmptyAllData);
  const [muted, setMutedState] = useState(false);
  const [haptics, setHapticsState] = useState(true);
  const [ready, setReady] = useState(false);

  // Persist to storage
  const persist = useCallback((data: AllSportsData, m: boolean, h: boolean) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ sports: data, muted: m, haptics: h }));
  }, []);

  // Auto-save whenever data or settings change
  useEffect(() => {
    if (ready) {
      persist(allData, muted, haptics);
    }
  }, [allData, muted, haptics, ready, persist]);

  // Load on mount
  useEffect(() => {
    (async () => {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          const base = createEmptyAllData();
          // Merge stored data onto defaults so new sports get empty data
          for (const key of SPORT_LIST) {
            if (parsed.sports?.[key]) {
              base[key] = { ...base[key], ...parsed.sports[key] };
            }
          }
          setAllData(base);
          if (parsed.muted !== undefined) setMutedState(parsed.muted);
          if (parsed.haptics !== undefined) setHapticsState(parsed.haptics);
        } catch {}
      } else {
        // Try migrating from legacy
        const migrated = await migrateFromLegacy();
        if (migrated) {
          setAllData(migrated);
          persist(migrated, false, true);
        }
      }
      setReady(true);
    })();
  }, []);

  const getSportData = useCallback((sport: SportKey) => allData[sport], [allData]);
  const getHighScore = useCallback((sport: SportKey, mode: GameMode) => allData[sport].highScores[mode], [allData]);
  const getLifetimeStats = useCallback((sport: SportKey, mode: GameMode) => allData[sport].lifetimeStats[mode], [allData]);

  const updateHighScore = useCallback((sport: SportKey, mode: GameMode, score: number) => {
    setAllData(prev => {
      if (score <= prev[sport].highScores[mode]) return prev;
      return { ...prev, [sport]: { ...prev[sport], highScores: { ...prev[sport].highScores, [mode]: score } } };
    });
  }, []);

  const recordShot = useCallback((sport: SportKey, mode: GameMode, scored: boolean) => {
    setAllData(prev => {
      const ms = prev[sport].lifetimeStats[mode];
      return {
        ...prev,
        [sport]: {
          ...prev[sport],
          lifetimeStats: {
            ...prev[sport].lifetimeStats,
            [mode]: { shots: ms.shots + 1, baskets: ms.baskets + (scored ? 1 : 0) },
          },
        },
      };
    });
  }, []);

  const setCustomization = useCallback((sport: SportKey, key: 'selectedProjectile' | 'selectedTarget' | 'selectedTheme', value: string) => {
    setAllData(prev => ({ ...prev, [sport]: { ...prev[sport], [key]: value } }));
  }, []);

  const resetLifetimeStats = useCallback((sport: SportKey) => {
    setAllData(prev => ({
      ...prev,
      [sport]: { ...prev[sport], lifetimeStats: createEmptySportData().lifetimeStats },
    }));
  }, []);

  const resetHighScores = useCallback((sport: SportKey) => {
    setAllData(prev => ({
      ...prev,
      [sport]: { ...prev[sport], highScores: { free: 0, timed: 0, streak: 0 } },
    }));
  }, []);

  const setMuted = useCallback((m: boolean) => {
    setMutedState(m);
  }, []);

  const setHaptics = useCallback((h: boolean) => {
    setHapticsState(h);
  }, []);

  return {
    ready, allData, muted, haptics,
    getSportData, getHighScore, getLifetimeStats,
    updateHighScore, recordShot, setCustomization,
    resetLifetimeStats, resetHighScores,
    setMuted, setHaptics,
  };
}
