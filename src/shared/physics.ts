/**
 * Shared physics primitives used across all sports.
 * Sport-specific physics extend these base functions.
 */
import type { Projectile, Vec2 } from '../types';
import {
  GRAVITY, BASE_W, BASE_H, GROUND_Y, FIXED_DT, MAX_POWER, POWER_MULT,
} from '../constants';

// Re-export constants so existing imports from './physics' still work
export { GRAVITY, BASE_W, BASE_H, GROUND_Y, FIXED_DT, MAX_POWER, POWER_MULT };

// ─── Circle-Circle Collision ─────────────────────────────
export function circleCollision(
  proj: Projectile, cx: number, cy: number, cr: number, restitution: number
): { collided: boolean; shakeAmount: number } {
  const dx = proj.x - cx;
  const dy = proj.y - cy;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const minDist = proj.r + cr;
  if (dist < minDist && dist > 0) {
    const nx = dx / dist;
    const ny = dy / dist;
    const overlap = minDist - dist;
    proj.x += nx * overlap;
    proj.y += ny * overlap;
    const dotVN = proj.vx * nx + proj.vy * ny;
    proj.vx -= (1 + restitution) * dotVN * nx;
    proj.vy -= (1 + restitution) * dotVN * ny;
    proj.angularVel += (proj.vx * ny - proj.vy * nx) * 0.02;
    return { collided: true, shakeAmount: 4 };
  }
  return { collided: false, shakeAmount: 0 };
}

// ─── Rectangle Collision ─────────────────────────────────
export function rectCollision(
  proj: Projectile, rx: number, ry: number, rw: number, rh: number, restitution: number
): { collided: boolean; shakeAmount: number } {
  const closestX = Math.max(rx, Math.min(proj.x, rx + rw));
  const closestY = Math.max(ry, Math.min(proj.y, ry + rh));
  const dx = proj.x - closestX;
  const dy = proj.y - closestY;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist < proj.r && dist > 0) {
    const nx = dx / dist;
    const ny = dy / dist;
    const overlap = proj.r - dist;
    proj.x += nx * overlap;
    proj.y += ny * overlap;
    const dotVN = proj.vx * nx + proj.vy * ny;
    proj.vx -= (1 + restitution) * dotVN * nx;
    proj.vy -= (1 + restitution) * dotVN * ny;
    proj.angularVel += proj.vx * 0.01;
    return { collided: true, shakeAmount: 3 };
  }
  return { collided: false, shakeAmount: 0 };
}

// ─── Ground Bounce ───────────────────────────────────────
export function groundBounce(proj: Projectile, groundY: number): boolean {
  if (proj.y + proj.r > groundY) {
    proj.y = groundY - proj.r;
    proj.vy *= -0.55;
    proj.vx *= 0.8;
    proj.angularVel *= 0.9;
    if (Math.abs(proj.vy) < 20) {
      proj.vy = 0;
      proj.grounded = true;
    }
    return true;
  }
  return false;
}

// ─── Wall Bounce (left/right only, no ceiling) ───────────
export function wallBounce(proj: Projectile, left: number, right: number): boolean {
  let hit = false;
  if (proj.x - proj.r < left) { proj.x = left + proj.r; proj.vx *= -0.5; hit = true; }
  if (proj.x + proj.r > right) { proj.x = right - proj.r; proj.vx *= -0.5; hit = true; }
  return hit;
}

// ─── Apply Gravity ───────────────────────────────────────
export function applyGravity(proj: Projectile, dt: number, gravity = GRAVITY): void {
  proj.vy += gravity * dt;
  proj.x += proj.vx * dt;
  proj.y += proj.vy * dt;
  proj.rotation += proj.angularVel * dt;
}

// ─── Trajectory Prediction ───────────────────────────────
export function predictTrajectory(
  x: number, y: number, vx: number, vy: number, steps: number, gravity = GRAVITY
): Vec2[] {
  const pts: Vec2[] = [];
  const dt = FIXED_DT;
  for (let i = 0; i < steps; i++) {
    vy += gravity * dt;
    x += vx * dt;
    y += vy * dt;
    pts.push({ x, y });
    if (y > GROUND_Y) break;
  }
  return pts;
}

// ─── Create base projectile ─────────────────────────────
export function createProjectile(x: number, y: number, r: number): Projectile {
  return {
    x, y, vx: 0, vy: 0, r,
    rotation: 0, angularVel: 0,
    grounded: false, scored: false, active: true,
    custom: {},
  };
}
