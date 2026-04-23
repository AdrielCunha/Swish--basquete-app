// ─── Shared Geometry ─────────────────────────────────────
export interface Vec2 { x: number; y: number }

// ─── Projectile (universal for all sports) ───────────────
export interface Projectile {
  x: number; y: number;
  vx: number; vy: number;
  r: number;
  rotation: number;
  angularVel: number;
  grounded: boolean;
  scored: boolean;
  active: boolean;           // still in play?
  custom: Record<string, any>; // sport-specific flags
}

// ─── Particles & Trail ───────────────────────────────────
export interface Particle {
  x: number; y: number;
  vx: number; vy: number;
  life: number; maxLife: number;
  size: number; color: string; type: string;
}

export interface TrailPoint { x: number; y: number; life: number }

// ─── Game Flow ───────────────────────────────────────────
export type GameState = 'menu' | 'playing' | 'gameover';
export type GameMode  = 'free' | 'timed' | 'streak';
export type SportKey  = 'basketball';

// ─── Sport Configuration (one per sport) ─────────────────
export interface SportConfig {
  key: SportKey;
  name: string;
  emoji: string;
  accentColor: string;

  // Terminology — drives HUD, GameOver, StartScreen labels
  labels: {
    score: string;       // "Cestas" / "Gols" / "Acertos"
    attempt: string;     // "Arremessos" / "Chutes" / "Flechas"
    perfect: string;     // "SWISH!" / "GOL LIMPO!" / "BULLSEYE!"
  };

  modes: { key: GameMode; label: string; sub: string }[];

  // Customization categories for this sport
  customization: {
    projectiles: { key: string; name: string; baseColor: string; stripeColor: string; shadowColor: string; glow?: string }[];
    targets: { key: string; name: string; color: string; highlight: string; glow?: boolean }[];
    themes: {
      key: string; name: string;
      bg: string[]; ground: string; groundGradient: string[];
      accent: string; sky: string[];
      courtLine: string; backboard: string; pole: string;
      glow?: boolean;
    }[];
  };
}

// ─── Physics Events (returned from sport physics) ────────
export interface PhysicsEvents {
  bounced: boolean;
  grounded: boolean;
  shakeAmount: number;
}

// ─── Score Result (returned from sport scoring) ──────────
export interface ScoreResult {
  scored: boolean;
  perfect: boolean;   // swish / gol limpo / bullseye
  points: number;     // raw points before combo
  message?: string;   // extra message
}

// ─── Per-Sport Stats (persisted) ─────────────────────────
export interface ModeStats {
  shots: number;
  baskets: number;  // reused for all "successful" scores
}

export interface SportData {
  highScores: Record<GameMode, number>;
  lifetimeStats: Record<GameMode, ModeStats>;
  selectedProjectile: string;
  selectedTarget: string;
  selectedTheme: string;
}

export type AllSportsData = Record<SportKey, SportData>;

// ─── Rendering types ─────────────────────────────────────
export interface Theme {
  name: string; bg: string[]; court: string; courtLine: string;
  sky: string[]; backboard: string; pole: string; accent: string;
  groundGradient: string[]; glow?: boolean;
}
export interface BallSkin {
  name: string; baseColor: string; stripeColor: string;
  shadowColor: string; glow?: string;
}
export interface HoopColor {
  name: string; color: string; highlight: string; glow?: boolean;
}

// ─── Basketball-specific types ───────────────────────────
export interface Rim { x: number; y: number; r: number }
export interface Backboard { x: number; y: number; w: number; h: number }
export interface Hoop {
  x: number; y: number; width: number;
  rimLeft: Rim; rimRight: Rim; backboard: Backboard;
}
export interface NetPoint {
  x: number; y: number; ox: number; oy: number;
  pinned: boolean; baseX: number; baseY: number;
}
export interface NetConstraint { a: number; b: number; len: number }
export interface Net { points: NetPoint[]; constraints: NetConstraint[] }

// Ball extends Projectile with basketball-specific tracking fields
export interface Ball extends Projectile {
  touchedRim: boolean;
  passedHoopPlane: boolean;
  cameFromAbove: boolean;
  scoredThisShot: boolean;
}
