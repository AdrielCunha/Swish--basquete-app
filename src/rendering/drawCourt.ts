import { Skia, type SkCanvas, PaintStyle, StrokeCap } from '@shopify/react-native-skia';
import type { Theme, Hoop } from '../types';
import { BACKBOARD_X, BACKBOARD_W, BACKBOARD_Y, BACKBOARD_H, GROUND_Y } from '../constants';

export function drawCourt(
  canvas: SkCanvas, W: number,
  theme: Theme, themeKey: string,
  gy: (y: number) => number, gs: (s: number) => number
) {
  const groundY = gy(GROUND_Y);
  const H = gy(600);

  const paint = Skia.Paint();
  const gradColors = theme.groundGradient.map(c => Skia.Color(c));
  const shader = Skia.Shader.MakeLinearGradient(
    { x: 0, y: groundY - gs(30) }, { x: 0, y: H },
    gradColors, [0, 1], 0
  );
  paint.setShader(shader);
  canvas.drawRect(Skia.XYWHRect(0, groundY - gs(2), W, H - groundY + gs(2)), paint);
  paint.setShader(null);

  paint.setStyle(PaintStyle.Stroke);
  paint.setColor(Skia.Color(theme.courtLine));
  paint.setStrokeWidth(gs(2));
  canvas.drawLine(0, groundY, W, groundY, paint);

  if (themeKey === 'neon') {
    const glowPaint = Skia.Paint();
    glowPaint.setStyle(PaintStyle.Stroke);
    glowPaint.setColor(Skia.Color(theme.accent + '44'));
    glowPaint.setStrokeWidth(gs(2));
    glowPaint.setMaskFilter(Skia.MaskFilter.MakeBlur(0, gs(15), true));
    canvas.drawLine(0, groundY, W, groundY, glowPaint);
  }
}

export function drawPole(
  canvas: SkCanvas,
  theme: Theme, themeKey: string,
  gx: (x: number) => number, gy: (y: number) => number, gs: (s: number) => number
) {
  const px = gx(BACKBOARD_X + BACKBOARD_W / 2);
  const py1 = gy(BACKBOARD_Y + BACKBOARD_H);
  const py2 = gy(GROUND_Y + 2);

  const paint = Skia.Paint();
  paint.setStyle(PaintStyle.Stroke);
  paint.setColor(Skia.Color(theme.pole));
  paint.setStrokeWidth(gs(5));
  paint.setStrokeCap(StrokeCap.Round);

  if (themeKey === 'neon') {
    paint.setMaskFilter(Skia.MaskFilter.MakeBlur(0, gs(6), true));
  }

  canvas.drawLine(px, py1, px, py2, paint);
}

export function drawBackboard(
  canvas: SkCanvas,
  hoop: Hoop, theme: Theme, themeKey: string,
  gx: (x: number) => number, gy: (y: number) => number, gs: (s: number) => number
) {
  const bb = hoop.backboard;
  const bx = gx(bb.x), by = gy(bb.y);
  const bw = gs(bb.w), bh = gs(bb.h);

  const paint = Skia.Paint();
  paint.setColor(Skia.Color(theme.backboard));
  canvas.drawRect(Skia.XYWHRect(bx, by, bw, bh), paint);

  paint.setStyle(PaintStyle.Stroke);
  paint.setColor(Skia.Color('rgba(0,0,0,0.2)'));
  paint.setStrokeWidth(gs(1));
  canvas.drawRect(Skia.XYWHRect(bx, by, bw, bh), paint);

  if (themeKey === 'neon') {
    const glowPaint = Skia.Paint();
    glowPaint.setStyle(PaintStyle.Stroke);
    glowPaint.setColor(Skia.Color(theme.accent + '88'));
    glowPaint.setStrokeWidth(gs(1.5));
    glowPaint.setMaskFilter(Skia.MaskFilter.MakeBlur(0, gs(10), true));
    canvas.drawRect(Skia.XYWHRect(bx, by, bw, bh), glowPaint);
  }
}
