import { Skia, type SkCanvas, PaintStyle } from '@shopify/react-native-skia';
import type { Hoop, Net, HoopColor, Theme } from '../types';
import { RIM_RADIUS, BACKBOARD_X } from '../constants';

export function drawRim(
  canvas: SkCanvas,
  hoop: Hoop, hoopColor: HoopColor, theme: Theme,
  gx: (x: number) => number, gy: (y: number) => number, gs: (s: number) => number
) {
  const lx = gx(hoop.rimLeft.x), ly = gy(hoop.rimLeft.y);
  const rx = gx(hoop.rimRight.x), ry = gy(hoop.rimRight.y);
  const rr = gs(RIM_RADIUS);

  const paint = Skia.Paint();

  if (hoopColor.glow || theme.glow) {
    paint.setMaskFilter(Skia.MaskFilter.MakeBlur(0, gs(12), true));
  }

  paint.setStyle(PaintStyle.Stroke);
  paint.setColor(Skia.Color(hoopColor.color));
  paint.setStrokeWidth(gs(4));
  canvas.drawLine(lx, ly, rx, ry, paint);

  paint.setStyle(PaintStyle.Fill);
  paint.setColor(Skia.Color(hoopColor.highlight));
  paint.setMaskFilter(null);
  canvas.drawCircle(lx, ly, rr, paint);
  canvas.drawCircle(rx, ry, rr, paint);

  const connPaint = Skia.Paint();
  connPaint.setStyle(PaintStyle.Stroke);
  connPaint.setColor(Skia.Color(hoopColor.color));
  connPaint.setStrokeWidth(gs(3));
  const bbConnectX = gx(BACKBOARD_X);
  canvas.drawLine(rx, ry, bbConnectX, ry, connPaint);
}

export function drawNet(
  canvas: SkCanvas,
  net: Net, hoopColor: HoopColor, theme: Theme,
  gx: (x: number) => number, gy: (y: number) => number, gs: (s: number) => number
) {
  const pts = net.points;
  const paint = Skia.Paint();
  paint.setStyle(PaintStyle.Stroke);
  paint.setStrokeWidth(gs(1.2));

  if (theme.glow) {
    paint.setColor(Skia.Color(hoopColor.color + '66'));
  } else {
    paint.setColor(Skia.Color('rgba(255,255,255,0.4)'));
  }

  for (const c of net.constraints) {
    const a = pts[c.a], b = pts[c.b];
    canvas.drawLine(gx(a.x), gy(a.y), gx(b.x), gy(b.y), paint);
  }
}
