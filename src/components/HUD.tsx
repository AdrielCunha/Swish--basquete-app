import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { GameMode, SportConfig, ModeStats } from '../types';

interface HUDProps {
  sportConfig: SportConfig;
  score: number;
  combo: number;
  onFire: boolean;
  timeLeft: number | null;
  message: string;
  shots?: number;
  baskets?: number;
  gameMode?: GameMode;
  lifetimeStats?: ModeStats;
}

export default function HUD({
  sportConfig, score, combo, onFire, timeLeft, message,
  shots = 0, baskets = 0, lifetimeStats = { shots: 0, baskets: 0 },
}: HUDProps) {
  const accuracy = shots > 0 ? Math.round((baskets / shots) * 100) : 0;
  const lifetimeAccuracy = lifetimeStats.shots > 0 ? Math.round((lifetimeStats.baskets / lifetimeStats.shots) * 100) : 0;
  const { labels } = sportConfig;

  return (
    <View style={styles.container} pointerEvents="none">
      <View style={styles.scoreContainer}>
        <Text style={styles.score}>{score}</Text>
        {combo > 1 && (
          <Text style={[styles.combo, onFire && styles.comboFire]}>
            x{combo} COMBO
          </Text>
        )}
        {timeLeft !== null && <Text style={styles.timer}>{timeLeft}s</Text>}
      </View>

      {message !== '' && (
        <View style={styles.messageContainer}>
          <Text style={styles.message}>{message}</Text>
        </View>
      )}

      <View style={styles.statsContainer}>
        <Text style={styles.statsTitle}>PARTIDA ATUAL</Text>
        <Text style={styles.statsText}>{labels.score}: {baskets}</Text>
        <Text style={styles.statsText}>{labels.attempt}: {shots}</Text>
        <Text style={styles.statsText}>Aproveitamento: {accuracy}%</Text>
        <View style={styles.divider} />
        <Text style={styles.statsTitle}>DESDE SEMPRE</Text>
        <Text style={styles.statsText}>{labels.score}: {lifetimeStats.baskets}</Text>
        <Text style={styles.statsText}>{labels.attempt}: {lifetimeStats.shots}</Text>
        <Text style={styles.statsText}>Aproveitamento: {lifetimeAccuracy}%</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { ...StyleSheet.absoluteFillObject },
  scoreContainer: { position: 'absolute', top: 50, alignSelf: 'center', alignItems: 'center' },
  score: { fontSize: 64, fontWeight: '800', color: '#fff', letterSpacing: -2, textShadowColor: 'rgba(0,0,0,0.6)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 8 },
  combo: { fontSize: 22, fontWeight: '700', color: '#ffaa00', marginTop: 2 },
  comboFire: { color: '#ff4400', textShadowColor: 'rgba(255,68,0,0.6)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 15 },
  timer: { fontSize: 28, fontWeight: '600', color: '#fff', marginTop: 4 },
  messageContainer: { position: 'absolute', top: '45%', alignSelf: 'center' },
  message: { fontSize: 48, fontWeight: '900', color: '#fff', textShadowColor: 'rgba(255,150,0,0.8)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 30, textAlign: 'center' },
  statsContainer: { position: 'absolute', top: 80, right: 24, backgroundColor: 'rgba(15,15,20,0.7)', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', alignItems: 'flex-end' },
  statsTitle: { color: '#ffaa00', fontSize: 10, fontWeight: '800', marginBottom: 6, letterSpacing: 1.5 },
  statsText: { color: '#fff', fontSize: 13, fontWeight: '600', marginTop: 2 },
  divider: { height: 1, width: '100%', backgroundColor: 'rgba(255,255,255,0.2)', marginVertical: 10 },
});
