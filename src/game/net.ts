import type { Ball, Net, Hoop } from '../types';
import { NET_COLS, NET_ROWS, NET_REST_LEN, RIM_RADIUS, GRAVITY } from '../constants';

export function initNet(hoop: Hoop): Net {
  const points = [];
  const leftX = hoop.rimLeft.x;
  const rightX = hoop.rimRight.x;
  const topY = hoop.y + RIM_RADIUS;

  for (let row = 0; row < NET_ROWS; row++) {
    const t = row / (NET_ROWS - 1);
    const narrowFactor = 1 - t * 0.45;
    const cx = (leftX + rightX) / 2;
    const halfW = ((rightX - leftX) / 2) * narrowFactor;
    for (let col = 0; col < NET_COLS; col++) {
      const ct = col / (NET_COLS - 1);
      const px = cx - halfW + ct * halfW * 2;
      const py = topY + row * NET_REST_LEN;
      points.push({
        x: px, y: py,
        ox: px, oy: py,
        pinned: row === 0,
        baseX: px, baseY: py,
      });
    }
  }

  const constraints = [];
  for (let row = 0; row < NET_ROWS; row++) {
    for (let col = 0; col < NET_COLS; col++) {
      const idx = row * NET_COLS + col;
      if (col < NET_COLS - 1) {
        const right = idx + 1;
        const dx = points[right].x - points[idx].x;
        const dy = points[right].y - points[idx].y;
        constraints.push({ a: idx, b: right, len: Math.sqrt(dx * dx + dy * dy) });
      }
      if (row < NET_ROWS - 1) {
        const below = idx + NET_COLS;
        const dx = points[below].x - points[idx].x;
        const dy = points[below].y - points[idx].y;
        constraints.push({ a: idx, b: below, len: Math.sqrt(dx * dx + dy * dy) });
      }
    }
  }

  return { points, constraints };
}

export function updateNet(net: Net, ball: Ball | null, ballInFlight: boolean, dt: number): void {
  const pts = net.points;
  const g = GRAVITY * 0.4;

  for (let i = 0; i < pts.length; i++) {
    if (pts[i].pinned) continue;
    const p = pts[i];
    const vx = (p.x - p.ox) * 0.98;
    const vy = (p.y - p.oy) * 0.98 + g * dt * dt;
    p.ox = p.x;
    p.oy = p.y;
    p.x += vx;
    p.y += vy;
  }

  for (let iter = 0; iter < 4; iter++) {
    for (const c of net.constraints) {
      const a = pts[c.a], b = pts[c.b];
      const dx = b.x - a.x, dy = b.y - a.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 0.001;
      const diff = (dist - c.len) / dist * 0.5;
      if (!a.pinned) { a.x += dx * diff; a.y += dy * diff; }
      if (!b.pinned) { b.x -= dx * diff; b.y -= dy * diff; }
    }
  }

  if (ballInFlight && ball) {
    for (let i = 0; i < pts.length; i++) {
      if (pts[i].pinned) continue;
      const dx = pts[i].x - ball.x;
      const dy = pts[i].y - ball.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const minDist = ball.r * 0.8;
      if (dist < minDist && dist > 0) {
        const push = (minDist - dist) / dist;
        pts[i].x += dx * push * 0.8;
        pts[i].y += dy * push * 0.8;
      }
    }
  }
}
