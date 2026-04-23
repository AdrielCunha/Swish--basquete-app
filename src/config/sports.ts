import type { SportConfig, SportKey } from '../types';

// ─── Basketball ──────────────────────────────────────────
const basketball: SportConfig = {
  key: 'basketball',
  name: 'Swish!',
  emoji: '🏀',
  accentColor: '#ff8800',
  labels: { score: 'Cestas', attempt: 'Arremessos', perfect: 'SWISH!' },
  modes: [
    { key: 'free', label: 'Modo Livre', sub: 'Sem limite' },
    { key: 'timed', label: 'Contra o Tempo', sub: '60 segundos' },
    { key: 'streak', label: 'Streak', sub: 'Errou, perdeu' },
  ],
  customization: {
    projectiles: [
      { key: 'classic', name: 'Clássica', baseColor: '#ee7722', stripeColor: '#cc5500', shadowColor: '#aa4400' },
      { key: 'fire', name: 'Fogo', baseColor: '#ff4400', stripeColor: '#ff8800', shadowColor: '#cc2200', glow: '#ff6600' },
      { key: 'neon', name: 'Neon', baseColor: '#00ff88', stripeColor: '#00cc66', shadowColor: '#009944', glow: '#00ff88' },
      { key: 'galaxy', name: 'Galáxia', baseColor: '#6644cc', stripeColor: '#8866ee', shadowColor: '#4422aa', glow: '#8855ff' },
      { key: 'gold', name: 'Ouro', baseColor: '#ffcc00', stripeColor: '#e6b800', shadowColor: '#b38f00', glow: '#ffe680' },
      { key: 'watermelon', name: 'Melancia', baseColor: '#ff3366', stripeColor: '#22cc55', shadowColor: '#cc0033' },
    ],
    targets: [
      { key: 'red', name: 'Vermelho', color: '#dd3333', highlight: '#ff5555' },
      { key: 'gold', name: 'Dourado', color: '#ddaa33', highlight: '#ffcc55' },
      { key: 'neonGreen', name: 'Neon Verde', color: '#00dd66', highlight: '#33ff88', glow: true },
      { key: 'neonBlue', name: 'Neon Azul', color: '#3366ff', highlight: '#5588ff', glow: true },
      { key: 'purple', name: 'Roxo', color: '#aa33ff', highlight: '#cc66ff' },
      { key: 'silver', name: 'Prata', color: '#cccccc', highlight: '#ffffff' },
    ],
    themes: [
      { key: 'street', name: 'Rua', bg: ['#2a1f1a', '#1a1210'], ground: '#3a3530', groundGradient: ['#3a3530', '#2a2520'], accent: '#ff8844', sky: ['#4a3525', '#1a1210'], courtLine: '#555045', backboard: '#8b7355', pole: '#666' },
      { key: 'arena', name: 'Arena', bg: ['#1a1a2e', '#0a0a15'], ground: '#c4883a', groundGradient: ['#c4883a', '#a06828'], accent: '#ff5555', sky: ['#1a1a2e', '#0a0a15'], courtLine: '#d4984a', backboard: '#eee', pole: '#999' },
      { key: 'sunset', name: 'Pôr do Sol', bg: ['#ff6b35', '#1a0a2e'], ground: '#4a3a30', groundGradient: ['#4a3a30', '#3a2a20'], accent: '#ffcc44', sky: ['#ff6b35', '#ff3864', '#4a1a6e', '#1a0a2e'], courtLine: '#5a4a40', backboard: '#ddc8a0', pole: '#776655' },
      { key: 'neon', name: 'Neon', bg: ['#0a0a1a', '#050510'], ground: '#0f0f25', groundGradient: ['#0f0f25', '#0a0a1a'], accent: '#00ffaa', sky: ['#0a0a1a', '#050510'], glow: true, courtLine: '#1a1a3a', backboard: '#1a1a3a', pole: '#333355' },
      { key: 'cyberpunk', name: 'Cyberpunk', bg: ['#2b0f4c', '#150626'], ground: '#1e0b36', groundGradient: ['#1e0b36', '#0f051c'], accent: '#00ffff', sky: ['#3a106b', '#ff0055', '#150626'], glow: true, courtLine: '#ff0055', backboard: '#00ffff', pole: '#ff0055' },
      { key: 'beach', name: 'Praia', bg: ['#66ccff', '#ccffff'], ground: '#f4d08e', groundGradient: ['#f4d08e', '#d2aa65'], accent: '#ff9900', sky: ['#33bbff', '#e6f7ff'], courtLine: '#ffffff', backboard: '#ffffff', pole: '#999999' },
    ],
  },
};

// ─── Registry ────────────────────────────────────────────
export const SPORT_CONFIGS: Record<SportKey, SportConfig> = {
  basketball,
};

export const SPORT_LIST: SportKey[] = ['basketball'];

export function getSportConfig(key: SportKey): SportConfig {
  return SPORT_CONFIGS[key];
}
