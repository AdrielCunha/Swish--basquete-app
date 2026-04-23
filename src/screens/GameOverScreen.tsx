import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import type { SportConfig } from '../types';

interface GameOverScreenProps {
  sportConfig: SportConfig;
  score: number;
  baskets: number;
  shots: number;
  bestStreak: number;
  onRestart: () => void;
  onMenu: () => void;
}

export default function GameOverScreen({ sportConfig, score, baskets, shots, bestStreak, onRestart, onMenu }: GameOverScreenProps) {
  const accuracy = shots > 0 ? Math.round((baskets / shots) * 100) : 0;
  const { labels, accentColor } = sportConfig;

  return (
    <View style={styles.overlay}>
      <View style={styles.card}>
        <Text style={styles.heading}>Fim de Jogo!</Text>
        <Text style={[styles.finalScore, { color: accentColor }]}>{score}</Text>
        <View style={styles.stats}>
          <Text style={styles.statText}>{labels.score}: {baskets} / {shots}</Text>
          <Text style={styles.statText}>Aproveitamento: {accuracy}%</Text>
          <Text style={styles.statText}>Melhor streak: {bestStreak}</Text>
        </View>
        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [styles.buttonSecondary, pressed && styles.buttonPressed]}
            onPress={onMenu}
          >
            <Text style={styles.buttonTextSecondary}>Menu Principal</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.button, { backgroundColor: accentColor }, pressed && styles.buttonPressed]}
            onPress={onRestart}
          >
            <Text style={styles.buttonText}>Jogar de Novo</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  card: {
    backgroundColor: 'rgba(15,15,20,0.95)',
    borderRadius: 20,
    paddingVertical: 40,
    paddingHorizontal: 48,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  heading: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 8,
  },
  finalScore: {
    fontSize: 72,
    fontWeight: '900',
    lineHeight: 80,
  },
  stats: {
    marginTop: 16,
    marginBottom: 24,
    gap: 4,
  },
  statText: {
    color: '#999',
    fontSize: 14,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  buttonSecondary: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  buttonPressed: {
    transform: [{ scale: 1.05 }],
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  buttonTextSecondary: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
