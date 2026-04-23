import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Animated, Modal } from 'react-native';
import type { GameMode, SportKey, SportConfig, ModeStats } from '../types';

interface StartScreenProps {
  sportConfig: SportConfig;
  onSelectMode: (mode: GameMode) => void;
  highScores: Record<GameMode, number>;
  lifetimeStats: Record<GameMode, ModeStats>;
}

export default function StartScreen({
  sportConfig, onSelectMode, highScores, lifetimeStats,
}: StartScreenProps) {
  const [statsVisible, setStatsVisible] = useState(false);
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(bounceAnim, { toValue: -12, duration: 500, useNativeDriver: true }),
      Animated.timing(bounceAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
    ])).start();
    Animated.loop(Animated.sequence([
      Animated.timing(pulseAnim, { toValue: 1.03, duration: 1500, useNativeDriver: true }),
      Animated.timing(pulseAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
    ])).start();
  }, []);

  const pct = (m: ModeStats) => m.shots > 0 ? ((m.baskets / m.shots) * 100).toFixed(1) : '0';

  return (
    <View style={styles.container}>

      <Pressable style={styles.statsBtn} onPress={() => setStatsVisible(true)}>
        <Text style={styles.statsBtnText}>🏆</Text>
      </Pressable>

      <Modal visible={statsVisible} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Melhores Pontuações</Text>
              <Pressable onPress={() => setStatsVisible(false)} style={styles.modalCloseBtn}>
                <Text style={styles.modalCloseBtnText}>✕</Text>
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {sportConfig.modes.map(m => {
                const ls = lifetimeStats[m.key];
                return (
                  <View key={m.key} style={styles.scoreRow}>
                    <View>
                      <Text style={styles.scoreLabel}>{m.label}</Text>
                      <Text style={styles.lifetimeText}>
                        Desde sempre: {ls.baskets} {sportConfig.labels.score.toLowerCase()} / {ls.shots} {sportConfig.labels.attempt.toLowerCase()} ({pct(ls)}%)
                      </Text>
                    </View>
                    <Text style={[styles.scoreValue, { color: sportConfig.accentColor }]}>{highScores[m.key]}</Text>
                  </View>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
        <View style={styles.titleRow}>
          <Animated.Text style={[styles.titleEmoji, { transform: [{ translateY: bounceAnim }] }]}>
            {sportConfig.emoji}
          </Animated.Text>
          <Text style={styles.title}> {sportConfig.name}</Text>
        </View>
      </Animated.View>
      <Text style={styles.subtitle}>ARRASTE  •  LANCE  •  MARQUE</Text>

      <View style={styles.modes}>
        {sportConfig.modes.map(m => (
          <Pressable
            key={m.key}
            style={({ pressed }) => [styles.modeBtn, pressed && [styles.modeBtnPressed, { borderColor: sportConfig.accentColor + '88' }]]}
            onPress={() => onSelectMode(m.key)}
          >
            <Text style={styles.modeBtnText}>{m.label}</Text>
            <Text style={styles.modeBtnSub}>{m.sub}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
  statsBtn: { position: 'absolute', top: 16, left: 16, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center', zIndex: 10 },
  statsBtnText: { fontSize: 20 },
  titleRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  titleEmoji: { fontSize: 56 },
  title: { fontSize: 52, fontWeight: '900', color: '#fff', letterSpacing: -2, textShadowColor: 'rgba(255,130,0,0.5)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 40 },
  subtitle: { color: 'rgba(255,255,255,0.4)', fontSize: 13, letterSpacing: 3, marginBottom: 48 },
  modes: { flexDirection: 'row', gap: 12, flexWrap: 'wrap', justifyContent: 'center' },
  modeBtn: { paddingVertical: 16, paddingHorizontal: 32, borderRadius: 14, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.3)', backgroundColor: 'rgba(0,0,0,0.7)', minWidth: 140, alignItems: 'center', elevation: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.5, shadowRadius: 4 },
  modeBtnPressed: { backgroundColor: 'rgba(0,0,0,0.9)' },
  modeBtnText: { color: '#fff', fontSize: 16, fontWeight: '600', textShadowColor: 'rgba(0,0,0,0.8)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 },
  modeBtnSub: { color: '#ccc', fontSize: 12, textShadowColor: 'rgba(0,0,0,0.8)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: 320, maxHeight: '80%', backgroundColor: '#1e1e24', borderRadius: 20, padding: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: '#fff' },
  modalCloseBtn: { padding: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 20 },
  modalCloseBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  scoreRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', padding: 12, borderRadius: 8, marginBottom: 8 },
  scoreLabel: { color: '#aaa', fontSize: 16, fontWeight: '600' },
  lifetimeText: { color: '#666', fontSize: 12, marginTop: 2 },
  scoreValue: { fontSize: 20, fontWeight: '800' },
});
