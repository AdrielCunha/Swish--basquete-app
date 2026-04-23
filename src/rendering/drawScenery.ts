import { Skia, type SkCanvas, PaintStyle, StrokeCap } from '@shopify/react-native-skia';
import { GROUND_Y } from '../constants';

export function drawScenery(
  canvas: SkCanvas, W: number, H: number, themeKey: string,
  gy: (y: number) => number, gs: (s: number) => number
) {
  const groundScreenY = gy(GROUND_Y);
  const time = Date.now() / 1000;

  switch (themeKey) {
    case 'sunset':
      drawSunsetScenery(canvas, W, groundScreenY, gs, time);
      break;
    case 'arena':
      drawArenaScenery(canvas, W, groundScreenY, gs, time);
      break;
    case 'cyberpunk':
      drawCyberpunkScenery(canvas, W, groundScreenY, gs, time);
      break;
    case 'street':
      drawStreetScenery(canvas, W, groundScreenY, gs, time);
      break;
    case 'neon':
      drawNeonScenery(canvas, W, groundScreenY, gs, time);
      break;
    case 'beach':
      drawBeachScenery(canvas, W, groundScreenY, gs, time);
      break;
  }
}

// Pseudorandom generator based on seed
function sfc32(a: number, b: number, c: number, d: number) {
  return function() {
    a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0; 
    var t = (a + b) | 0;
    a = b ^ b >>> 9;
    b = c + (c << 3) | 0;
    c = (c << 21 | c >>> 11);
    d = d + 1 | 0;
    t = t + d | 0;
    c = c + t | 0;
    return (t >>> 0) / 4294967296;
  }
}

function drawSunsetScenery(canvas: SkCanvas, W: number, groundY: number, gs: (s: number) => number, time: number) {
  const paint = Skia.Paint();
  
  // Sun
  paint.setColor(Skia.Color('#ffcc44'));
  const sunY = groundY - gs(120);
  canvas.drawCircle(W / 2, sunY, gs(80), paint);

  // Distant City Skyline
  const rng = sfc32(1, 2, 3, 4);
  const numBuildings = 40;
  const buildingWidth = W / numBuildings;

  paint.setColor(Skia.Color('#2a1530')); // Dark purple silhouette
  for (let i = 0; i < numBuildings; i++) {
    const h = gs(40 + rng() * 100);
    const w = buildingWidth * (0.8 + rng() * 0.4);
    const x = i * buildingWidth;
    canvas.drawRect(Skia.XYWHRect(x, groundY - h, w, h), paint);
  }

  // Clouds (Static to save performance)
  paint.setColor(Skia.Color('rgba(255, 100, 100, 0.3)'));
  for (let i = 0; i < 4; i++) {
    const cx = W * 0.15 + i * (W * 0.25);
    const cy = groundY - gs(180 + (i % 2) * 60);
    canvas.drawRect(Skia.XYWHRect(cx, cy, gs(100), gs(20)), paint);
    canvas.drawRect(Skia.XYWHRect(cx + gs(20), cy - gs(10), gs(60), gs(20)), paint);
  }
}

function drawArenaScenery(canvas: SkCanvas, W: number, groundY: number, gs: (s: number) => number, time: number) {
  const paint = Skia.Paint();
  
  // Spotlight beams
  const beamPaint = Skia.Paint();
  beamPaint.setColor(Skia.Color('rgba(255, 255, 255, 0.05)'));
  
  const beamPath1 = Skia.Path.Make();
  beamPath1.moveTo(W * 0.2, 0);
  beamPath1.lineTo(W * 0.4, groundY);
  beamPath1.lineTo(W * 0.6, groundY);
  beamPath1.lineTo(W * 0.3, 0);
  beamPath1.close();
  canvas.drawPath(beamPath1, beamPaint);
  
  const beamPath2 = Skia.Path.Make();
  beamPath2.moveTo(W * 0.8, 0);
  beamPath2.lineTo(W * 0.6, groundY);
  beamPath2.lineTo(W * 0.4, groundY);
  beamPath2.lineTo(W * 0.7, 0);
  beamPath2.close();
  canvas.drawPath(beamPath2, beamPaint);

  const numTiers = 4;
  const tierHeight = gs(22);
  const standsY = groundY - numTiers * tierHeight;

  // Background of the bleachers
  paint.setColor(Skia.Color('#12122a'));
  canvas.drawRect(Skia.XYWHRect(0, standsY - gs(30), W, numTiers * tierHeight + gs(30)), paint);

  // Deterministic RNG initialized once per frame so people don't flicker!
  const rng = sfc32(42, 13, 7, 99);

  // Pre-mapped colors from the legacy HSL hues (210, 0, 45, 180, 30)
  const colors = [
    { body: '#3b6e9e', head: '#95b4d1' }, // 210 Blue
    { body: '#9e3b3b', head: '#d19595' }, // 0 Red
    { body: '#9e7a3b', head: '#d1ba95' }, // 45 Gold
    { body: '#3b9e9e', head: '#95d1d1' }, // 180 Cyan
    { body: '#9e623b', head: '#d1a795' }, // 30 Orange
  ];
  
  const bodyPaint = Skia.Paint();
  const headPaint = Skia.Paint();

  for (let row = 0; row < numTiers; row++) {
    const y = groundY - (numTiers - row) * tierHeight;
    paint.setColor(Skia.Color(`rgba(40, 40, 80, ${0.8 - row * 0.15})`));
    canvas.drawRect(Skia.XYWHRect(0, y, W, tierHeight), paint);
    
    for (let i = 0; i < 30; i++) {
      const x = (i / 30) * W + (row % 2) * (W / 60);
      const seated = rng() > 0.2; // Same deterministic sequence every frame
      
      if (seated) {
        const hueIdx = Math.floor(Math.abs(Math.sin(i * 7 + row * 13)) * 5);
        const c = colors[hueIdx];
        
        // Body
        bodyPaint.setColor(Skia.Color(c.body));
        canvas.drawRect(Skia.XYWHRect(x, y - gs(6), gs(8), gs(8)), bodyPaint);
        
        // Head
        headPaint.setColor(Skia.Color(c.head));
        canvas.drawCircle(x + gs(4), y - gs(9), gs(3), headPaint);
      }
    }
  }
}

function drawCyberpunkScenery(canvas: SkCanvas, W: number, groundY: number, gs: (s: number) => number, time: number) {
  const paint = Skia.Paint();
  const rng = sfc32(42, 42, 42, 42);

  const numBuildings = 20;
  const bWidth = W / numBuildings;

  for (let i = 0; i < numBuildings; i++) {
    const h = gs(100 + rng() * 300);
    const w = bWidth * (0.8 + rng() * 0.6);
    const x = i * bWidth;
    
    paint.setColor(Skia.Color('#0a0410'));
    canvas.drawRect(Skia.XYWHRect(x, groundY - h, w, h), paint);
    
    // Windows (drawn as dashed vertical lines for massive performance boost)
    const windowPaint = Skia.Paint();
    windowPaint.setStyle(PaintStyle.Stroke);
    windowPaint.setColor(Skia.Color('#00ffff'));
    windowPaint.setStrokeWidth(gs(6));
    windowPaint.setPathEffect(Skia.PathEffect.MakeDash([gs(10), gs(15)], 0));

    const windowPaint2 = Skia.Paint();
    windowPaint2.setStyle(PaintStyle.Stroke);
    windowPaint2.setColor(Skia.Color('#ffff5588'));
    windowPaint2.setStrokeWidth(gs(6));
    windowPaint2.setPathEffect(Skia.PathEffect.MakeDash([gs(10), gs(20)], gs(10)));

    const numCols = Math.floor(w / gs(15));
    for (let c = 1; c < numCols; c++) {
      const isNeon = rng() > 0.5;
      const wx = x + c * gs(15);
      if (rng() > 0.3) {
        canvas.drawLine(wx, groundY - h + gs(10), wx, groundY - gs(10), isNeon ? windowPaint : windowPaint2);
      }
    }
  }
}

function drawStreetScenery(canvas: SkCanvas, W: number, groundY: number, gs: (s: number) => number, time: number) {
  const paint = Skia.Paint();
  
  // Brick wall
  const wallH = gs(150);
  const wallY = groundY - wallH;
  paint.setColor(Skia.Color('#3a2520'));
  canvas.drawRect(Skia.XYWHRect(0, wallY, W, wallH), paint);
  
  // Bricks (optimized with dashed lines)
  paint.setStyle(PaintStyle.Stroke);
  paint.setColor(Skia.Color('#2a1510'));
  paint.setStrokeWidth(gs(2));
  
  const brickW = gs(40);
  const brickH = gs(15);
  
  // Horizontal lines
  for (let y = wallY; y <= groundY; y += brickH) {
    canvas.drawLine(0, y, W, y, paint);
  }
  
  // Vertical lines
  const vertPaint = Skia.Paint();
  vertPaint.setStyle(PaintStyle.Stroke);
  vertPaint.setColor(Skia.Color('#2a1510'));
  vertPaint.setStrokeWidth(gs(2));
  vertPaint.setPathEffect(Skia.PathEffect.MakeDash([brickH, brickH], 0));
  
  for (let x = 0; x < W; x += brickW) {
    canvas.drawLine(x, wallY, x, groundY, vertPaint);
    canvas.drawLine(x + brickW / 2, wallY + brickH, x + brickW / 2, groundY, vertPaint);
  }
  
  paint.setStyle(PaintStyle.Fill);

  // Chainlink fence on top
  const fenceH = gs(100);
  paint.setStyle(PaintStyle.Stroke);
  paint.setColor(Skia.Color('#555555'));
  paint.setStrokeWidth(gs(1.5));
  for (let x = 0; x < W; x += gs(20)) {
    canvas.drawLine(x, wallY - fenceH, x + gs(20), wallY, paint);
    canvas.drawLine(x + gs(20), wallY - fenceH, x, wallY, paint);
  }
  
  // Fence posts
  paint.setColor(Skia.Color('#333333'));
  paint.setStrokeWidth(gs(5));
  for (let x = gs(10); x < W; x += gs(100)) {
    canvas.drawLine(x, wallY - fenceH, x, wallY, paint);
  }
  paint.setStyle(PaintStyle.Fill);
}

function drawNeonScenery(canvas: SkCanvas, W: number, groundY: number, gs: (s: number) => number, time: number) {
  const paint = Skia.Paint();
  
  // Legacy "Neon Stars" from original index.html
  for (let i = 0; i < 20; i++) {
    const x = ((i * 137.5) % 1) * W;
    const y = ((i * 91.3) % 0.6) * (groundY * 1.5);
    const flicker = 0.3 + 0.7 * Math.abs(Math.sin(time * 0.5 + i * 2));
    
    paint.setColor(Skia.Color(`rgba(255, 255, 255, ${flicker * 0.4})`));
    canvas.drawCircle(x, y, gs(1.5), paint);
  }
}

function drawBeachScenery(canvas: SkCanvas, W: number, groundY: number, gs: (s: number) => number, time: number) {
  const paint = Skia.Paint();
  
  // Beach sun
  paint.setColor(Skia.Color('#ffdd55'));
  const sunY = groundY - gs(180);
  canvas.drawCircle(W * 0.5, sunY, gs(60), paint);

  // Ocean (deep blue)
  const oceanY = groundY - gs(120);
  paint.setColor(Skia.Color('#1f6b9c'));
  canvas.drawRect(Skia.XYWHRect(0, oceanY, W, groundY - oceanY), paint);

  // Sun reflection on water
  paint.setColor(Skia.Color('rgba(255, 220, 85, 0.4)'));
  for (let i = 0; i < 6; i++) {
    const rw = gs(100 - i * 10 + Math.sin(time * 2 + i) * 8);
    const ry = oceanY + gs(10 + i * 15);
    canvas.drawRect(Skia.XYWHRect(W * 0.5 - rw / 2, ry, rw, gs(4)), paint);
  }
  
  // Distant land / mountains on horizon
  paint.setColor(Skia.Color('#254d4a'));
  canvas.drawOval(Skia.XYWHRect(-gs(50), oceanY - gs(40), W * 0.4, gs(60)), paint);
  canvas.drawOval(Skia.XYWHRect(W * 0.7, oceanY - gs(50), W * 0.5, gs(70)), paint);

  // Big palm tree silhouettes framing the sides
  const trunkPaint = Skia.Paint();
  trunkPaint.setStyle(PaintStyle.Stroke);
  trunkPaint.setColor(Skia.Color('#10221c'));
  trunkPaint.setStrokeCap(StrokeCap.Round);
  
  // Left palm tree
  trunkPaint.setStrokeWidth(gs(8));
  canvas.drawLine(gs(30), groundY, gs(20), groundY - gs(160), trunkPaint);
  // leaves
  trunkPaint.setStrokeWidth(gs(6));
  canvas.drawLine(gs(20), groundY - gs(160), gs(60), groundY - gs(110), trunkPaint);
  canvas.drawLine(gs(20), groundY - gs(160), gs(70), groundY - gs(150), trunkPaint);
  canvas.drawLine(gs(20), groundY - gs(160), -gs(20), groundY - gs(130), trunkPaint);
  canvas.drawLine(gs(20), groundY - gs(160), gs(30), groundY - gs(200), trunkPaint);
  canvas.drawLine(gs(20), groundY - gs(160), -gs(10), groundY - gs(180), trunkPaint);

  // Right palm tree
  trunkPaint.setStrokeWidth(gs(10));
  const rtx = W - gs(40);
  canvas.drawLine(rtx, groundY, rtx + gs(15), groundY - gs(180), trunkPaint);
  // leaves
  trunkPaint.setStrokeWidth(gs(8));
  canvas.drawLine(rtx + gs(15), groundY - gs(180), rtx - gs(50), groundY - gs(140), trunkPaint);
  canvas.drawLine(rtx + gs(15), groundY - gs(180), rtx - gs(30), groundY - gs(120), trunkPaint);
  canvas.drawLine(rtx + gs(15), groundY - gs(180), rtx + gs(40), groundY - gs(130), trunkPaint);
  canvas.drawLine(rtx + gs(15), groundY - gs(180), rtx - gs(10), groundY - gs(220), trunkPaint);
}
