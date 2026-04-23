import React, { useState, useEffect } from 'react';
import { View, StyleSheet, StatusBar, Pressable, Text } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as ScreenOrientation from 'expo-screen-orientation';

import type { GameState, GameMode, SportKey } from './src/types';
import { getSportConfig } from './src/config/sports';
import { useGameData } from './src/hooks/useGameData';


import StartScreen from './src/screens/StartScreen';
import GameOverScreen from './src/screens/GameOverScreen';
import HUD from './src/components/HUD';
import CustomizeMenu from './src/components/CustomizeMenu';
import SettingsMenu from './src/components/SettingsMenu';
import BasketballGame from './src/sports/basketball/BasketballGame';
import { loadSounds } from './src/audio/sounds';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('menu');
  const [gameMode, setGameMode] = useState<GameMode>('free');
  const [currentSport, setCurrentSport] = useState<SportKey>('basketball');

  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // In-game temporary state for HUD
  const [currentScore, setCurrentScore] = useState(0);
  const [currentCombo, setCurrentCombo] = useState(1);
  const [onFire, setOnFire] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [hudMessage, setHudMessage] = useState('');
  const [currentBaskets, setCurrentBaskets] = useState(0);
  const [currentShots, setCurrentShots] = useState(0);

  const [finalScore, setFinalScore] = useState(0);
  const [finalBaskets, setFinalBaskets] = useState(0);
  const [finalShots, setFinalShots] = useState(0);
  const [finalStreak, setFinalStreak] = useState(0);

  const gameData = useGameData();

  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
    loadSounds();
  }, []);

  // Continuously update high score for non-streak modes
  useEffect(() => {
    if (gameState === 'playing' && gameMode !== 'streak' && currentScore > 0) {
      gameData.updateHighScore(currentSport, gameMode, currentScore);
    }
  }, [currentScore, gameState, gameMode, currentSport]);

  if (!gameData.ready) return null;

  const sportConfig = getSportConfig(currentSport);
  const sportData = gameData.getSportData(currentSport);
  const highScores = sportData.highScores;
  const lifetimeStats = sportData.lifetimeStats;
  const modeLifetimeStats = lifetimeStats[gameMode];

  const handleStartGame = (mode: GameMode) => {
    setGameMode(mode);
    setGameState('playing');
    setCurrentScore(0);
    setCurrentCombo(1);
    setOnFire(false);
    setTimeLeft(mode === 'timed' ? 60 : null);
    setHudMessage('');
    setCurrentBaskets(0);
    setCurrentShots(0);
  };

  const handleGameOver = (score: number, baskets: number, shots: number, bestStreak: number) => {
    setFinalScore(score);
    setFinalBaskets(baskets);
    setFinalShots(shots);
    setFinalStreak(bestStreak);
    setGameState('gameover');
    
    if (gameMode === 'streak') {
      gameData.updateHighScore(currentSport, 'streak', bestStreak);
    } else {
      gameData.updateHighScore(currentSport, gameMode, score);
    }
  };

  const showMessage = (msg: string) => {
    setHudMessage(msg);
    setTimeout(() => setHudMessage(''), 1500);
  };

  const handleRecordShot = (scored: boolean) => {
    gameData.recordShot(currentSport, gameMode, scored);
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      <StatusBar hidden />

      <BasketballGame
        sportKey={currentSport}
        sportConfig={sportConfig}
        sportData={sportData}
        gameState={gameState}
        gameMode={gameMode}
        muted={gameData.muted}
        haptics={gameData.haptics}
        onScoreChange={setCurrentScore}
        onComboChange={(c, f) => { setCurrentCombo(c); setOnFire(f); }}
        onTimeChange={setTimeLeft}
        onGameOver={handleGameOver}
        onMessage={showMessage}
        onStatsChange={(shots, baskets) => { setCurrentShots(shots); setCurrentBaskets(baskets); }}
        recordShot={handleRecordShot}
      />



      {gameState === 'menu' && (
        <StartScreen
          sportConfig={sportConfig}
          highScores={highScores}
          lifetimeStats={lifetimeStats}
          onSelectMode={handleStartGame}
        />
      )}

      {gameState === 'playing' && (
        <HUD
          sportConfig={sportConfig}
          score={currentScore}
          combo={currentCombo}
          onFire={onFire}
          timeLeft={timeLeft}
          message={hudMessage}
          shots={currentShots}
          baskets={currentBaskets}
          gameMode={gameMode}
          lifetimeStats={modeLifetimeStats}
        />
      )}

      {gameState === 'gameover' && (
        <GameOverScreen
          sportConfig={sportConfig}
          score={finalScore}
          baskets={finalBaskets}
          shots={finalShots}
          bestStreak={finalStreak}
          onRestart={() => handleStartGame(gameMode)}
          onMenu={() => setGameState('menu')}
        />
      )}

      {gameState === 'menu' && (
        <View style={styles.topBar}>
          <Pressable style={styles.iconBtn} onPress={() => setSettingsOpen(true)}>
            <Text style={styles.iconText}>⚙️</Text>
          </Pressable>
          <Pressable style={styles.iconBtn} onPress={() => setMenuOpen(true)}>
            <Text style={styles.iconText}>🎨</Text>
          </Pressable>
        </View>
      )}

      {gameState === 'playing' && (
        <View style={styles.topLeftBar}>
          <Pressable style={styles.iconBtn} onPress={() => setGameState('menu')}>
            <Text style={styles.iconText}>⬅️</Text>
          </Pressable>
        </View>
      )}

      <CustomizeMenu
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        sportConfig={sportConfig}
        sportData={sportData}
        onProjectileChange={(v) => gameData.setCustomization(currentSport, 'selectedProjectile', v)}
        onTargetChange={(v) => gameData.setCustomization(currentSport, 'selectedTarget', v)}
        onThemeChange={(v) => gameData.setCustomization(currentSport, 'selectedTheme', v)}
      />

      <SettingsMenu
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        sportConfig={sportConfig}
        muted={gameData.muted}
        onMuteChange={gameData.setMuted}
        haptics={gameData.haptics}
        onHapticsChange={gameData.setHaptics}
        onResetStats={() => gameData.resetLifetimeStats(currentSport)}
        onResetHighScores={() => gameData.resetHighScores(currentSport)}
      />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  topBar: {
    position: 'absolute',
    top: 16,
    right: 16,
    flexDirection: 'row',
    gap: 12,
    zIndex: 10,
  },
  topLeftBar: {
    position: 'absolute',
    top: 16,
    left: 16,
    zIndex: 10,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 20,
  },
});
