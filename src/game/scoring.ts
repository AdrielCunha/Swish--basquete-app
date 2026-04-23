import type { Ball, Hoop } from '../types';
import { RIM_RADIUS } from '../constants';

export interface ScoreResult {
  scored: boolean;
  wasSwish: boolean;
}

export function checkScoring(ball: Ball, hoop: Hoop): ScoreResult {
  if (ball.scoredThisShot) return { scored: false, wasSwish: false };

  const hoopTopY = hoop.y;

  if (ball.y + ball.r < hoopTopY) {
    ball.cameFromAbove = true;
  } else if (ball.y - ball.r > hoopTopY) {
    ball.cameFromAbove = false;
  }

  if (ball.x > hoop.rimLeft.x + RIM_RADIUS &&
      ball.x < hoop.rimRight.x - RIM_RADIUS) {
    if (!ball.passedHoopPlane && ball.vy > 0 && ball.cameFromAbove &&
        ball.y > hoopTopY - 5 && ball.y < hoopTopY + 15) {
      ball.passedHoopPlane = true;
    }
    if (ball.passedHoopPlane && ball.y > hoopTopY + 15) {
      ball.scoredThisShot = true;
      return { scored: true, wasSwish: !ball.touchedRim };
    }
  }
  return { scored: false, wasSwish: false };
}
