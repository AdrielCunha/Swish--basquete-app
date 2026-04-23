import type { Ball, Hoop } from '../types';
import { GRAVITY, GROUND_Y, BASE_W, RIM_RADIUS } from '../constants';

export interface CollisionResult {
  collided: boolean;
  shakeAmount: number;
  playBounce: boolean;
}

export function circleCircleCollision(
  ball: Ball, cx: number, cy: number, cr: number, restitution: number
): CollisionResult {
  const dx = ball.x - cx;
  const dy = ball.y - cy;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const minDist = ball.r + cr;
  if (dist < minDist && dist > 0) {
    const nx = dx / dist;
    const ny = dy / dist;
    const overlap = minDist - dist;
    ball.x += nx * overlap;
    ball.y += ny * overlap;
    const dotVN = ball.vx * nx + ball.vy * ny;
    ball.vx -= (1 + restitution) * dotVN * nx;
    ball.vy -= (1 + restitution) * dotVN * ny;
    ball.angularVel += (ball.vx * ny - ball.vy * nx) * 0.02;
    ball.touchedRim = true;
    return { collided: true, shakeAmount: 4, playBounce: true };
  }
  return { collided: false, shakeAmount: 0, playBounce: false };
}

export function rectCollision(
  ball: Ball, rx: number, ry: number, rw: number, rh: number, restitution: number
): CollisionResult {
  const closestX = Math.max(rx, Math.min(ball.x, rx + rw));
  const closestY = Math.max(ry, Math.min(ball.y, ry + rh));
  const dx = ball.x - closestX;
  const dy = ball.y - closestY;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist < ball.r && dist > 0) {
    const nx = dx / dist;
    const ny = dy / dist;
    const overlap = ball.r - dist;
    ball.x += nx * overlap;
    ball.y += ny * overlap;
    const dotVN = ball.vx * nx + ball.vy * ny;
    ball.vx -= (1 + restitution) * dotVN * nx;
    ball.vy -= (1 + restitution) * dotVN * ny;
    ball.angularVel += ball.vx * 0.01;
    return { collided: true, shakeAmount: 3, playBounce: true };
  }
  return { collided: false, shakeAmount: 0, playBounce: false };
}

export interface PhysicsEvents {
  bounced: boolean;
  grounded: boolean;
  shakeAmount: number;
}

export function updatePhysics(ball: Ball, hoop: Hoop, dt: number, bounds: { left: number, right: number, top: number }): PhysicsEvents {
  let bounced = false;
  let maxShake = 0;

  ball.vy += GRAVITY * dt;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.rotation += ball.angularVel * dt;

  let r = circleCircleCollision(ball, hoop.rimLeft.x, hoop.rimLeft.y, RIM_RADIUS, 0.5);
  if (r.playBounce) { bounced = true; maxShake = Math.max(maxShake, r.shakeAmount); }

  r = circleCircleCollision(ball, hoop.rimRight.x, hoop.rimRight.y, RIM_RADIUS, 0.5);
  if (r.playBounce) { bounced = true; maxShake = Math.max(maxShake, r.shakeAmount); }

  const bb = hoop.backboard;
  r = rectCollision(ball, bb.x, bb.y, bb.w, bb.h, 0.4);
  if (r.playBounce) { bounced = true; maxShake = Math.max(maxShake, r.shakeAmount); }

  if (ball.y + ball.r > GROUND_Y) {
    ball.y = GROUND_Y - ball.r;
    ball.vy *= -0.55;
    ball.vx *= 0.8;
    ball.angularVel *= 0.9;
    if (Math.abs(ball.vy) < 20) {
      ball.vy = 0;
      ball.grounded = true;
    }
    bounced = true;
  }

  if (ball.x - ball.r < bounds.left) { ball.x = bounds.left + ball.r; ball.vx *= -0.5; }
  if (ball.x + ball.r > bounds.right) { ball.x = bounds.right - ball.r; ball.vx *= -0.5; }

  return { bounced, grounded: ball.grounded, shakeAmount: maxShake };
}
