import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Modal } from 'react-native';
import { Canvas, Picture, createPicture } from '@shopify/react-native-skia';
import type { SportConfig, SportData, Projectile } from '../types';
import { drawCircleProjectile, drawSkyGradient, drawGround } from '../shared/rendering';

interface CustomizeMenuProps {
  visible: boolean;
  onClose: () => void;
  sportConfig: SportConfig;
  sportData: SportData;
  onProjectileChange: (key: string) => void;
  onTargetChange: (key: string) => void;
  onThemeChange: (key: string) => void;
}

function OptionGrid<T extends { key: string; name: string }>({
  items, current, onChange, renderPreview,
}: {
  items: T[]; current: string;
  onChange: (key: string) => void;
  renderPreview: (item: T) => React.ReactNode;
}) {
  return (
    <View style={styles.grid}>
      {items.map(item => (
        <Pressable
          key={item.key}
          style={[styles.gridItem, current === item.key && styles.gridItemActive]}
          onPress={() => onChange(item.key)}
        >
          <View style={styles.previewContainer}>{renderPreview(item)}</View>
          <Text style={[styles.gridItemText, current === item.key && styles.gridItemTextActive]}>
            {item.name}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export default function CustomizeMenu({
  visible, onClose, sportConfig, sportData,
  onProjectileChange, onTargetChange, onThemeChange,
}: CustomizeMenuProps) {
  const { projectiles, targets, themes } = sportConfig.customization;

  const renderProjectilePreview = (item: typeof projectiles[0]) => {
    const dummy = { x: 30, y: 30, r: 22, rotation: 0, vx: 0, vy: 0, angularVel: 0, grounded: false, scored: false, active: true, custom: {} } as Projectile;
    const pic = React.useMemo(() => createPicture(c => {
      drawCircleProjectile(c, dummy, item.baseColor, item.stripeColor, item.shadowColor, item.glow, false, x => x, y => y, s => s);
    }), [item]);
    return <Canvas style={{ width: 60, height: 60 }}><Picture picture={pic} /></Canvas>;
  };

  const renderTargetPreview = (item: typeof targets[0]) => (
    <View style={{
      width: 44, height: 44,
      backgroundColor: 'transparent',
      borderRadius: 22,
      borderWidth: 6,
      borderColor: item.color,
      shadowColor: item.glow ? item.highlight : 'transparent',
      shadowOpacity: 1,
      shadowRadius: 6,
      elevation: item.glow ? 5 : 0,
    }} />
  );

  const renderThemePreview = (item: typeof themes[0]) => {
    const pic = React.useMemo(() => createPicture(c => {
      drawSkyGradient(c, 70, 50, item.sky);
      drawGround(c, 70, item.groundGradient, item.accent, !!item.glow, y => y * (50 / 600), s => s * (50 / 600));
    }), [item]);
    return <Canvas style={{ width: 70, height: 50, borderRadius: 6, overflow: 'hidden' }}><Picture picture={pic} /></Canvas>;
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.panel}>
          <View style={styles.header}>
            <Text style={styles.title}>{sportConfig.emoji} Customizar</Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeBtnText}>✕</Text>
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.sectionTitle}>PROJÉTIL</Text>
            <OptionGrid items={projectiles} current={sportData.selectedProjectile} onChange={onProjectileChange} renderPreview={renderProjectilePreview} />

            <Text style={styles.sectionTitle}>ALVO</Text>
            <OptionGrid items={targets} current={sportData.selectedTarget} onChange={onTargetChange} renderPreview={renderTargetPreview} />

            <Text style={styles.sectionTitle}>TEMA</Text>
            <OptionGrid items={themes} current={sportData.selectedTheme} onChange={onThemeChange} renderPreview={renderThemePreview} />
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
  sectionTitle: { color: 'rgba(255,255,255,0.5)', fontSize: 11, letterSpacing: 1.5, fontWeight: '600', marginBottom: 10, marginTop: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  gridItem: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.08)', minWidth: '45%', alignItems: 'center' },
  gridItemActive: { backgroundColor: 'rgba(255,160,0,0.15)', borderColor: 'rgba(255,160,0,0.5)' },
  gridItemText: { color: '#ccc', fontSize: 13, fontWeight: '500' },
  gridItemTextActive: { color: '#ffaa00' },
  previewContainer: { height: 60, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
});
