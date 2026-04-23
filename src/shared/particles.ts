/**
 * Shared particle system — used by all sports for score celebrations, fire effects, etc.
 */
import type { Particle } from '../types';

const SCORE_COLORS = ['#ffaa00', '#ff6600', '#ffdd44', '#ff4400', '#ffffff'];
const FIRE_COLORS = ['#ff4400', '#ff8800', '#ffcc00', '#ff2200'];

export function spawnParticles(
  particles: Particle[], x: number, y: number, count: number, type: string,
  customColors?: string[]
): void {
  const colors = customColors || (type === 'fire' ? FIRE_COLORS : SCORE_COLORS);
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 50 + Math.random() * 200;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const life = 0.4 + Math.random() * 0.5;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 80,
      life, maxLife: life,
      size: 2 + Math.random() * 4,
      color, type,
    });
  }
}

export function updateParticles(particles: Particle[], dt: number): void {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 300 * dt;
    p.life -= dt;
    if (p.life <= 0) {
      // O(1) swap-and-pop instead of O(n) splice
      particles[i] = particles[particles.length - 1];
      particles.pop();
    }
  }
}
