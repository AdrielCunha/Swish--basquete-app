import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Modal, Alert } from 'react-native';
import type { SportConfig } from '../types';

interface SettingsMenuProps {
  visible: boolean;
  onClose: () => void;
  muted: boolean;
  onMuteChange: (muted: boolean) => void;
  haptics: boolean;
  onHapticsChange: (haptics: boolean) => void;
  onResetStats: () => void;
  onResetHighScores: () => void;
  sportConfig: SportConfig;
}

export default function SettingsMenu({
  visible, onClose,
  muted, onMuteChange,
  haptics, onHapticsChange,
  onResetStats, onResetHighScores,
  sportConfig,
}: SettingsMenuProps) {
  const handleResetStats = () => {
    Alert.alert(
      "Zerar Estatísticas",
      `Tem certeza? Isso apagará o histórico de ${sportConfig.labels.score.toLowerCase()} e ${sportConfig.labels.attempt.toLowerCase()} do ${sportConfig.name}. Essa ação não pode ser desfeita.`,
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Zerar", style: "destructive", onPress: () => { onResetStats(); Alert.alert("✅ Pronto!", `Estatísticas do ${sportConfig.name} zeradas.`); } },
      ]
    );
  };

  const handleResetHighScores = () => {
    Alert.alert(
      "Zerar Recordes",
      `Tem certeza? Isso apagará as melhores pontuações do ${sportConfig.name}. Essa ação não pode ser desfeita.`,
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Zerar", style: "destructive", onPress: () => { onResetHighScores(); Alert.alert("✅ Pronto!", `Recordes do ${sportConfig.name} zerados.`); } },
      ]
    );
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.panel}>
          <View style={styles.header}>
            <Text style={styles.title}>Configurações</Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeBtnText}>✕</Text>
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.optionRow}>
              <Text style={styles.optionLabel}>Som do Jogo</Text>
              <Pressable style={[styles.toggleBtn, !muted && styles.toggleBtnActive]} onPress={() => onMuteChange(!muted)}>
                <Text style={styles.toggleBtnText}>{muted ? '🔇 Desligado' : '🔊 Ligado'}</Text>
              </Pressable>
            </View>

            <View style={styles.optionRow}>
              <Text style={styles.optionLabel}>Vibração</Text>
              <Pressable style={[styles.toggleBtn, haptics && styles.toggleBtnActive]} onPress={() => onHapticsChange(!haptics)}>
                <Text style={styles.toggleBtnText}>{haptics ? '📳 Ligado' : '📴 Desligado'}</Text>
              </Pressable>
            </View>

            <View style={styles.divider} />

            <View style={styles.dangerZone}>
              <Text style={styles.dangerTitle}>ZONA DE PERIGO — {sportConfig.emoji} {sportConfig.name.toUpperCase()}</Text>

              <Text style={styles.dangerDesc}>
                Zera o histórico de {sportConfig.labels.score.toLowerCase()}, {sportConfig.labels.attempt.toLowerCase()} e aproveitamento.
              </Text>
              <Pressable style={styles.resetBtn} onPress={handleResetStats}>
                <Text style={styles.resetBtnText}>🗑️ Zerar Estatísticas</Text>
              </Pressable>

              <View style={styles.dangerSpacer} />

              <Text style={styles.dangerDesc}>Zera os recordes de pontuação de todos os modos.</Text>
              <Pressable style={styles.resetBtn} onPress={handleResetHighScores}>
                <Text style={styles.resetBtnText}>🏆 Zerar Melhores Pontuações</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
  panel: { width: 320, maxHeight: '80%', backgroundColor: '#1e1e24', borderRadius: 20, padding: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  title: { color: '#fff', fontSize: 20, fontWeight: '800' },
  closeBtn: { padding: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 20 },
  closeBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  optionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  optionLabel: { color: '#fff', fontSize: 16, fontWeight: '600' },
  toggleBtn: { backgroundColor: 'rgba(255,255,255,0.1)', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8 },
  toggleBtnActive: { backgroundColor: 'rgba(255,160,0,0.2)', borderColor: 'rgba(255,160,0,0.5)', borderWidth: 1 },
  toggleBtnText: { color: '#fff', fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.1)', marginVertical: 20 },
  dangerZone: { backgroundColor: 'rgba(255,50,50,0.05)', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,50,50,0.2)' },
  dangerTitle: { color: '#ff5555', fontWeight: '800', fontSize: 14, marginBottom: 12 },
  dangerDesc: { color: '#aaa', fontSize: 12, marginBottom: 10 },
  dangerSpacer: { height: 16 },
  resetBtn: { backgroundColor: 'rgba(255,50,50,0.2)', padding: 12, borderRadius: 8, alignItems: 'center' },
  resetBtnText: { color: '#ff5555', fontWeight: 'bold', fontSize: 13 },
});
