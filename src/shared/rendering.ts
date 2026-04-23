/**
 * Shared rendering functions used across all sports.
 * Sport-specific rendering composes these.
 */
import { Skia, type SkCanvas, PaintStyle, StrokeCap } from '@shopify/react-native-skia';
import type { Projectile, Particle, TrailPoint, Vec2 } from '../types';
import { GROUND_Y, MAX_POWER } from './physics';

// ─── Background Gradient ─────────────────────────────────
export function drawSkyGradient(canvas: SkCanvas, W: number, H: number, skyColors: string[]): void {
  const paint = Skia.Paint();
  const colors = skyColors.map(c => Skia.Color(c));
  const positions = skyColors.map((_, i) => i / (skyColors.length - 1));
  const shader = Skia.Shader.MakeLinearGradient({ x: 0, y: 0 }, { x: 0, y: H }, colors, positions, 0);
  paint.setShader(shader);
  canvas.drawRect(Skia.XYWHRect(0, 0, W, H), paint);
}

// ─── Ground ──────────────────────────────────────────────
export function drawGround(
  canvas: SkCanvas, W: number,
  groundGradient: string[], groundLineColor: string, glow: boolean,
  gy: (y: number) => number, gs: (s: number) => number
): void {
  const groundY = gy(GROUND_Y);
  const H = gy(600);
  const paint = Skia.Paint();
  const gradColors = groundGradient.map(c => Skia.Color(c));
  const shader = Skia.Shader.MakeLinearGradient(
    { x: 0, y: groundY - gs(30) }, { x: 0, y: H }, gradColors, [0, 1], 0
  );
  paint.setShader(shader);
  canvas.drawRect(Skia.XYWHRect(0, groundY - gs(2), W, H - groundY + gs(2)), paint);
  paint.setShader(null);

  paint.setStyle(PaintStyle.Stroke);
  paint.setColor(Skia.Color(groundLineColor));
  paint.setStrokeWidth(gs(2));
  canvas.drawLine(0, groundY, W, groundY, paint);

  if (glow) {
    const glowPaint = Skia.Paint();
    glowPaint.setStyle(PaintStyle.Stroke);
    glowPaint.setColor(Skia.Color(groundLineColor + '44'));
    glowPaint.setStrokeWidth(gs(2));
    glowPaint.setMaskFilter(Skia.MaskFilter.MakeBlur(0, gs(15), true));
    canvas.drawLine(0, groundY, W, groundY, glowPaint);
  }
}

// ─── Ball/Projectile ─────────────────────────────────────
export function drawCircleProjectile(
  canvas: SkCanvas, proj: Projectile,
  baseColor: string, stripeColor: string, shadowColor: string, glowColor: string | undefined, onFire: boolean,
  gx: (x: number) => number, gy: (y: number) => number, gs: (s: number) => number
): void {
  const bx = gx(proj.x), by = gy(proj.y);
  const br = gs(proj.r);

  canvas.save();
  canvas.translate(bx, by);
  canvas.rotate(proj.rotation * (180 / Math.PI), 0, 0);

  const paint = Skia.Paint();

  if (glowColor || onFire) {
    const gc = onFire ? '#ff6600' : (glowColor || baseColor);
    paint.setMaskFilter(Skia.MaskFilter.MakeBlur(0, gs(20), true));
    paint.setColor(Skia.Color(gc));
    paint.setAlphaf(80 / 255);
    canvas.drawCircle(0, 0, br * 1.3, paint);
    paint.setMaskFilter(null);
    paint.setAlphaf(1);
  }

  const gradColors = [Skia.Color(baseColor), Skia.Color(baseColor), Skia.Color(shadowColor)];
  const gradShader = Skia.Shader.MakeRadialGradient(
    { x: -br * 0.3, y: -br * 0.3 }, br, gradColors, [0, 0.7, 1], 0
  );
  paint.setShader(gradShader);
  canvas.drawCircle(0, 0, br, paint);
  paint.setShader(null);

  const stripePaint = Skia.Paint();
  stripePaint.setStyle(PaintStyle.Stroke);
  stripePaint.setColor(Skia.Color(stripeColor));
  stripePaint.setStrokeWidth(gs(1.5));
  canvas.drawLine(-br, 0, br, 0, stripePaint);

  const arc1 = Skia.Path.Make();
  arc1.addArc(Skia.XYWHRect(-br * 0.7, -br * 0.7, br * 1.4, br * 1.4), -17, 34);
  canvas.drawPath(arc1, stripePaint);
  const arc2 = Skia.Path.Make();
  arc2.addArc(Skia.XYWHRect(-br * 0.7, -br * 0.7, br * 1.4, br * 1.4), 163, 34);
  canvas.drawPath(arc2, stripePaint);

  const outlinePaint = Skia.Paint();
  outlinePaint.setStyle(PaintStyle.Stroke);
  outlinePaint.setColor(Skia.Color(shadowColor + '44'));
  outlinePaint.setStrokeWidth(gs(1));
  canvas.drawCircle(0, 0, br, outlinePaint);

  canvas.restore();
}

// ─── Shadow ──────────────────────────────────────────────
export function drawProjectileShadow(
  canvas: SkCanvas, proj: Projectile,
  gx: (x: number) => number, gy: (y: number) => number, gs: (s: number) => number
): void {
  const groundScreenY = gy(GROUND_Y);
  const bx = gx(proj.x);
  const heightAboveGround = groundScreenY - gy(proj.y);
  const maxHeight = gs(300);
  const shadowScale = Math.max(0.3, 1 - heightAboveGround / maxHeight);
  const shadowAlpha = Math.max(0.05, 0.25 * shadowScale);

  const paint = Skia.Paint();
  paint.setColor(Skia.Color('#000000'));
  paint.setAlphaf(shadowAlpha);

  canvas.save();
  canvas.translate(bx, groundScreenY - gs(2));
  canvas.scale(1, 0.25);
  canvas.drawCircle(0, 0, gs(proj.r * shadowScale * 1.2), paint);
  canvas.restore();
}

// ─── Trail ───────────────────────────────────────────────
export function drawTrail(
  canvas: SkCanvas, trailPoints: TrailPoint[], proj: Projectile,
  color: string, onFire: boolean,
  gx: (x: number) => number, gy: (y: number) => number, gs: (s: number) => number
): void {
  if (trailPoints.length < 2) return;
  const paint = Skia.Paint();
  paint.setStyle(PaintStyle.Stroke);
  const trailColor = onFire ? '#ff6600' : color;
  paint.setColor(Skia.Color(trailColor));

  for (let i = 1; i < trailPoints.length; i++) {
    const t = i / trailPoints.length;
    const p = trailPoints[i];
    const pp = trailPoints[i - 1];
    paint.setAlphaf(t * 0.3);
    paint.setStrokeWidth(gs(proj.r * 2 * t * 0.5));
    canvas.drawLine(gx(pp.x), gy(pp.y), gx(p.x), gy(p.y), paint);
  }
}

// ─── Particles ───────────────────────────────────────────
export function drawParticles(
  canvas: SkCanvas, particles: Particle[],
  gx: (x: number) => number, gy: (y: number) => number, gs: (s: number) => number
): void {
  const paint = Skia.Paint();
  for (const p of particles) {
    const t = p.life / p.maxLife;
    paint.setColor(Skia.Color(p.color));
    paint.setAlphaf(t);
    canvas.drawCircle(gx(p.x), gy(p.y), gs(p.size * t), paint);
  }
}

// ─── Trajectory Preview ──────────────────────────────────
export function drawTrajectoryPreview(
  canvas: SkCanvas,
  dragStartX: number, dragStartY: number,
  dragCurrentX: number, dragCurrentY: number,
  proj: Projectile, scale: number, trajectoryPts: Vec2[],
  gx: (x: number) => number, gy: (y: number) => number, gs: (s: number) => number
): void {
  const dragDx = (dragStartX - dragCurrentX) / scale;
  const dragDy = (dragStartY - dragCurrentY) / scale;
  const power = Math.sqrt(dragDx * dragDx + dragDy * dragDy);
  if (power < 10) return;

  const clampedPower = Math.min(power, MAX_POWER);

  const dotPaint = Skia.Paint();
  for (let i = 0; i < trajectoryPts.length; i += 2) {
    const t = 1 - i / trajectoryPts.length;
    dotPaint.setColor(Skia.Color('#ffffff'));
    dotPaint.setAlphaf(t * 0.5);
    canvas.drawCircle(gx(trajectoryPts[i].x), gy(trajectoryPts[i].y), gs(3 * t), dotPaint);
  }

  const powerFrac = clampedPower / MAX_POWER;
  const indicatorColor = powerFrac < 0.5 ? '#44ff88' : powerFrac < 0.8 ? '#ffaa00' : '#ff4444';
  const angle = Math.atan2(dragDy, dragDx);
  const arrowLen = gs(30 + powerFrac * 40);
  const bsx = gx(proj.x), bsy = gy(proj.y);

  const arrowPaint = Skia.Paint();
  arrowPaint.setStyle(PaintStyle.Stroke);
  arrowPaint.setColor(Skia.Color(indicatorColor));
  arrowPaint.setStrokeWidth(gs(3));
  arrowPaint.setAlphaf(0.7);
  canvas.drawLine(bsx, bsy, bsx + Math.cos(angle) * arrowLen, bsy + Math.sin(angle) * arrowLen, arrowPaint);
}

// ─── Drag Indicator ──────────────────────────────────────
export function drawDragIndicator(
  canvas: SkCanvas,
  dragStartX: number, dragStartY: number,
  dragCurrentX: number, dragCurrentY: number,
  gs: (s: number) => number
): void {
  const linePaint = Skia.Paint();
  linePaint.setStyle(PaintStyle.Stroke);
  linePaint.setColor(Skia.Color('rgba(255,255,255,0.2)'));
  linePaint.setStrokeWidth(gs(1.5));
  linePaint.setPathEffect(Skia.PathEffect.MakeDash([gs(4), gs(4)], 0));
  canvas.drawLine(dragStartX, dragStartY, dragCurrentX, dragCurrentY, linePaint);

  const dotPaint = Skia.Paint();
  dotPaint.setColor(Skia.Color('rgba(255,255,255,0.25)'));
  canvas.drawCircle(dragStartX, dragStartY, gs(5), dotPaint);
}

// ─── Ball Pulse ──────────────────────────────────────────
export function drawBallPulse(
  canvas: SkCanvas, proj: Projectile, totalShots: number,
  gx: (x: number) => number, gy: (y: number) => number, gs: (s: number) => number
): void {
  const pulse = 0.4 + 0.3 * Math.sin(Date.now() * 0.004);
  const bsx = gx(proj.x), bsy = gy(proj.y);

  const pulsePaint = Skia.Paint();
  pulsePaint.setStyle(PaintStyle.Stroke);
  pulsePaint.setColor(Skia.Color('#ffffff'));
  pulsePaint.setAlphaf(pulse * 0.2);
  pulsePaint.setStrokeWidth(gs(2));
  canvas.drawCircle(bsx, bsy, gs(proj.r + 8 + Math.sin(Date.now() * 0.003) * 3), pulsePaint);
}
