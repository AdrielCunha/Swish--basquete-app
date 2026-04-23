import React, { useRef, useCallback, useEffect, useState } from 'react';
import { View, useWindowDimensions, StyleSheet } from 'react-native';
import { Canvas, Picture, createPicture } from '@shopify/react-native-skia';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import type { SkPicture } from '@shopify/react-native-skia';
import * as Haptics from 'expo-haptics';

import type {
  GameState, GameMode, SportConfig, SportData, SportKey,
  Particle, TrailPoint, Vec2, Ball, Hoop, Net
} from '../../types';

import {
  BASE_W, BASE_H, BALL_RADIUS, GROUND_Y, FIXED_DT, MAX_POWER, POWER_MULT,
  HOOP_X, HOOP_Y, HOOP_WIDTH, RIM_RADIUS, BACKBOARD_X, BACKBOARD_Y, BACKBOARD_W, BACKBOARD_H
} from '../../constants'; // Will need to fix imports

import { predictTrajectory } from '../../shared/physics';
import { spawnParticles, updateParticles } from '../../shared/particles';
import { playSound } from '../../audio/sounds';

import { drawSkyGradient, drawGround, drawCircleProjectile, drawProjectileShadow, drawTrail, drawParticles, drawTrajectoryPreview, drawDragIndicator, drawBallPulse } from '../../shared/rendering';

// Basketball-specific game logic
import { updatePhysics } from '../../game/physics';
import { initNet, updateNet } from '../../game/net';
import { checkScoring } from '../../game/scoring';
import { drawCourt, drawPole, drawBackboard } from '../../rendering/drawCourt';
import { drawScenery } from '../../rendering/drawScenery';
import { drawRim, drawNet } from '../../rendering/drawHoop';

function createBallObj(bounds: { left: number; right: number; top: number }): Ball {
  const minX = bounds.left + 40;
  const maxX = HOOP_X - 60;
  const minY = bounds.top + 60;
  const maxY = GROUND_Y - BALL_RADIUS - 10;

  return {
    x: minX + Math.random() * (maxX - minX),
    y: minY + Math.random() * (maxY - minY),
    vx: 0, vy: 0, r: BALL_RADIUS,
    rotation: 0, angularVel: 0,
    grounded: false, scoredThisShot: false,
    touchedRim: false, passedHoopPlane: false, cameFromAbove: false,
    scored: false, active: true, custom: {}
  };
}

function createHoop(): Hoop {
  return {
    x: HOOP_X, y: HOOP_Y, width: HOOP_WIDTH,
    rimLeft: { x: HOOP_X - HOOP_WIDTH / 2, y: HOOP_Y, r: RIM_RADIUS },
    rimRight: { x: HOOP_X + HOOP_WIDTH / 2, y: HOOP_Y, r: RIM_RADIUS },
    backboard: { x: BACKBOARD_X, y: BACKBOARD_Y, w: BACKBOARD_W, h: BACKBOARD_H },
  };
}

interface BasketballGameProps {
  sportKey: SportKey;
  sportConfig: SportConfig;
  sportData: SportData;
  gameState: GameState;
  gameMode: GameMode;
  muted: boolean;
  haptics: boolean;
  onScoreChange: (score: number) => void;
  onComboChange: (combo: number, onFire: boolean) => void;
  onTimeChange: (time: number) => void;
  onGameOver: (score: number, baskets: number, shots: number, bestStreak: number) => void;
  onMessage: (text: string) => void;
  onStatsChange: (shots: number, baskets: number) => void;
  recordShot: (scored: boolean) => void;
}

export default function BasketballGame({
  sportConfig, sportData, gameState, gameMode, muted, haptics,
  onScoreChange, onComboChange, onTimeChange, onGameOver, onMessage, onStatsChange, recordShot
}: BasketballGameProps) {
  const { width: W, height: H } = useWindowDimensions();
  const scale = Math.min(W / BASE_W, H / BASE_H);
  const offsetX = (W / scale - BASE_W) / 2;
  const offsetY = (H / scale - BASE_H) / 2;

  const boundsRef = useRef({ left: -offsetX, right: BASE_W + offsetX, top: -offsetY });
  useEffect(() => { boundsRef.current = { left: -offsetX, right: BASE_W + offsetX, top: -offsetY }; }, [offsetX, offsetY]);

  const ball = useRef<Ball>(createBallObj(boundsRef.current));
  const hoop = useRef<Hoop>(createHoop());
  const net = useRef<Net>(initNet(hoop.current));
  const particles = useRef<Particle[]>([]);
  const trailPoints = useRef<TrailPoint[]>([]);

  const ballInFlight = useRef(false);
  const resetPending = useRef(false);
  const dragging = useRef(false);
  const dragStart = useRef<Vec2>({ x: 0, y: 0 });
  const dragCurrent = useRef<Vec2>({ x: 0, y: 0 });

  const scoreVal = useRef(0);
  const streakVal = useRef(0);
  const bestStreakVal = useRef(0);
  const totalShots = useRef(0);
  const totalBaskets = useRef(0);
  const comboMultiplier = useRef(1);
  const onFire = useRef(false);
  const fireTimer = useRef(0);
  const timeLeft = useRef(60);
  const shakeAmount = useRef(0);
  const lastFrameTime = useRef(0);
  const accumulator = useRef(0);
  const gameOverFired = useRef(false);
  const trajectoryPts = useRef<Vec2[]>([]);

  const gameStateRef = useRef(gameState);
  const gameModeRef = useRef(gameMode);
  const mutedRef = useRef(muted);
  const hapticsRef = useRef(haptics);
  const dataRef = useRef(sportData);
  const scaleRef = useRef(scale);
  const wRef = useRef(W);
  const hRef = useRef(H);

  const [picture, setPicture] = useState<SkPicture | null>(null);

  useEffect(() => { gameStateRef.current = gameState; }, [gameState]);
  useEffect(() => { gameModeRef.current = gameMode; }, [gameMode]);
  useEffect(() => { mutedRef.current = muted; }, [muted]);
  useEffect(() => { hapticsRef.current = haptics; }, [haptics]);
  useEffect(() => { dataRef.current = sportData; }, [sportData]);
  useEffect(() => { scaleRef.current = scale; wRef.current = W; hRef.current = H; }, [scale, W, H]);

  const onScoreChangeRef = useRef(onScoreChange);
  const onComboChangeRef = useRef(onComboChange);
  const onTimeChangeRef = useRef(onTimeChange);
  const onGameOverRef = useRef(onGameOver);
  const onMessageRef = useRef(onMessage);
  const onStatsChangeRef = useRef(onStatsChange);
  const recordShotRef = useRef(recordShot);

  useEffect(() => { onScoreChangeRef.current = onScoreChange; }, [onScoreChange]);
  useEffect(() => { onComboChangeRef.current = onComboChange; }, [onComboChange]);
  useEffect(() => { onTimeChangeRef.current = onTimeChange; }, [onTimeChange]);
  useEffect(() => { onGameOverRef.current = onGameOver; }, [onGameOver]);
  useEffect(() => { onMessageRef.current = onMessage; }, [onMessage]);
  useEffect(() => { onStatsChangeRef.current = onStatsChange; }, [onStatsChange]);
  useEffect(() => { recordShotRef.current = recordShot; }, [recordShot]);

  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (gameState === 'playing') {
      ball.current = createBallObj(boundsRef.current);
      hoop.current = createHoop();
      net.current = initNet(hoop.current);
      particles.current = [];
      trailPoints.current = [];
      ballInFlight.current = false;
      resetPending.current = false;
      dragging.current = false;
      scoreVal.current = 0;
      streakVal.current = 0;
      bestStreakVal.current = 0;
      totalShots.current = 0;
      totalBaskets.current = 0;
      comboMultiplier.current = 1;
      onFire.current = false;
      fireTimer.current = 0;
      timeLeft.current = 60;
      shakeAmount.current = 0;
      accumulator.current = 0;
      lastFrameTime.current = 0;
      gameOverFired.current = false;
      onStatsChangeRef.current(0, 0);
    }
    // Always clear pending reset timer on any state change
    if (resetTimerRef.current) { clearTimeout(resetTimerRef.current); resetTimerRef.current = null; }
  }, [gameState]);

  const resetBall = useCallback(() => {
    ball.current = createBallObj(boundsRef.current);
    ballInFlight.current = false;
    trailPoints.current = [];
  }, []);

  useEffect(() => {
    return () => { if (resetTimerRef.current) clearTimeout(resetTimerRef.current); };
  }, []);

  useEffect(() => {
    let running = true;
    let frameId: number;

    const loop = () => {
      if (!running) return;

      const curW = wRef.current;
      const curH = hRef.current;
      const curScale = scaleRef.current;
      const curGx = (x: number) => (curW - BASE_W * curScale) / 2 + x * curScale;
      const curGy = (y: number) => (curH - BASE_H * curScale) / 2 + y * curScale;
      const curGs = (s: number) => s * curScale;

      const now = Date.now();
      const rawDt = lastFrameTime.current === 0 ? FIXED_DT : (now - lastFrameTime.current) / 1000;
      const dt = Math.min(rawDt, 0.05);
      lastFrameTime.current = now;

      if (gameStateRef.current === 'playing') {
        accumulator.current += dt;
        while (accumulator.current >= FIXED_DT) {
          if (ballInFlight.current) {
            const events = updatePhysics(ball.current, hoop.current, FIXED_DT, boundsRef.current);
            if (events.bounced) {
              playSound('bounce', mutedRef.current);
              if (hapticsRef.current) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              shakeAmount.current = Math.max(shakeAmount.current, events.shakeAmount);
            }

            const scoreResult = checkScoring(ball.current, hoop.current);
            if (scoreResult.scored) {
              const wasSwish = scoreResult.wasSwish;
              totalBaskets.current++;
              streakVal.current++;
              if (streakVal.current > bestStreakVal.current) bestStreakVal.current = streakVal.current;

              let points = 2;
              if (wasSwish) points += 1;
              comboMultiplier.current = Math.min(streakVal.current, 10);
              points *= comboMultiplier.current;
              scoreVal.current += points;

              onScoreChangeRef.current(scoreVal.current);
              onComboChangeRef.current(comboMultiplier.current, onFire.current);
              onStatsChangeRef.current(totalShots.current, totalBaskets.current);
              recordShotRef.current(true);

              if (wasSwish) {
                onMessageRef.current(sportConfig.labels.perfect);
                playSound('swish', mutedRef.current);
                if (hapticsRef.current) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                spawnParticles(particles.current, ball.current.x, ball.current.y, 30, 'score');
              } else {
                playSound('score', mutedRef.current);
                if (hapticsRef.current) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                spawnParticles(particles.current, ball.current.x, ball.current.y, 15, 'score');
              }

              if (streakVal.current >= 3 && !onFire.current) {
                onFire.current = true;
                fireTimer.current = 0;
                onMessageRef.current('ON FIRE!');
                playSound('onfire', mutedRef.current);
                onComboChangeRef.current(comboMultiplier.current, true);
              }
            }

            trailPoints.current.push({ x: ball.current.x, y: ball.current.y, life: 0.4 });
            if (trailPoints.current.length > 30) trailPoints.current.shift();

            const speed = Math.sqrt(ball.current.vx ** 2 + ball.current.vy ** 2);
            if (ball.current.grounded && speed < 10 && !resetPending.current) {
              if (!ball.current.scoredThisShot) {
                recordShotRef.current(false);
                if (streakVal.current > 0) {
                  streakVal.current = 0;
                  comboMultiplier.current = 1;
                  onFire.current = false;
                  onComboChangeRef.current(1, false);
                }
                if (gameModeRef.current === 'streak' && totalShots.current > 0 && !gameOverFired.current) {
                  gameOverFired.current = true;
                  onGameOverRef.current(scoreVal.current, totalBaskets.current, totalShots.current, bestStreakVal.current);
                }
              }
              resetPending.current = true;
              ballInFlight.current = false;
              resetTimerRef.current = setTimeout(() => {
                resetBall();
                resetPending.current = false;
                resetTimerRef.current = null;
              }, 600);
            }

            if (onFire.current) {
              fireTimer.current += FIXED_DT;
              if (fireTimer.current > 0.05) {
                fireTimer.current = 0;
                spawnParticles(particles.current, ball.current.x, ball.current.y, 2, 'fire');
              }
            }
          }
          updateNet(net.current, ball.current, ballInFlight.current, FIXED_DT);
          accumulator.current -= FIXED_DT;
        }

        updateParticles(particles.current, dt);
        shakeAmount.current *= 0.88;

        for (let i = trailPoints.current.length - 1; i >= 0; i--) {
          trailPoints.current[i].life -= dt;
          if (trailPoints.current[i].life <= 0) trailPoints.current.splice(i, 1);
        }

        if (gameModeRef.current === 'timed') {
          timeLeft.current -= dt;
          onTimeChangeRef.current(Math.max(0, Math.ceil(timeLeft.current)));
          if (timeLeft.current <= 0 && !gameOverFired.current) {
            gameOverFired.current = true;
            onGameOverRef.current(scoreVal.current, totalBaskets.current, totalShots.current, bestStreakVal.current);
          }
        }
      } else {
        updateNet(net.current, ball.current, false, FIXED_DT);
        updateParticles(particles.current, dt);
      }

      // Render configuration
      const themeDef = sportConfig.customization.themes.find(t => t.key === dataRef.current.selectedTheme) || sportConfig.customization.themes[0];
      const projDef = sportConfig.customization.projectiles.find(p => p.key === dataRef.current.selectedProjectile) || sportConfig.customization.projectiles[0];
      const targetDef = sportConfig.customization.targets.find(t => t.key === dataRef.current.selectedTarget) || sportConfig.customization.targets[0];

      // Map theme config to the Theme interface used by rendering functions
      const theme = {
        name: themeDef.name, bg: themeDef.bg, court: themeDef.ground,
        courtLine: themeDef.courtLine, sky: themeDef.sky,
        backboard: themeDef.backboard, pole: themeDef.pole,
        accent: themeDef.accent, groundGradient: themeDef.groundGradient,
        glow: themeDef.glow,
      };

      const pic = createPicture((canvas) => {
        canvas.save();
        if (shakeAmount.current > 0.5) {
          canvas.translate(
            (Math.random() - 0.5) * shakeAmount.current * curScale,
            (Math.random() - 0.5) * shakeAmount.current * curScale,
          );
        }

        drawSkyGradient(canvas, curW, curH, themeDef.sky);
        drawScenery(canvas, curW, curH, dataRef.current.selectedTheme, curGy, curGs);
        drawGround(canvas, curW, themeDef.groundGradient, themeDef.accent, !!themeDef.glow, curGy, curGs);
        drawCourt(canvas, curW, theme, dataRef.current.selectedTheme, curGy, curGs);
        drawPole(canvas, theme, dataRef.current.selectedTheme, curGx, curGy, curGs);
        drawBackboard(canvas, hoop.current, theme, dataRef.current.selectedTheme, curGx, curGy, curGs);
        drawNet(canvas, net.current, targetDef, theme, curGx, curGy, curGs);
        drawRim(canvas, hoop.current, targetDef, theme, curGx, curGy, curGs);
        drawTrail(canvas, trailPoints.current, ball.current, projDef.baseColor, onFire.current, curGx, curGy, curGs);

        if (dragging.current && !ballInFlight.current) {
          drawTrajectoryPreview(canvas, dragStart.current.x, dragStart.current.y, dragCurrent.current.x, dragCurrent.current.y, ball.current, curScale, trajectoryPts.current, curGx, curGy, curGs);
          drawDragIndicator(canvas, dragStart.current.x, dragStart.current.y, dragCurrent.current.x, dragCurrent.current.y, curGs);
        }

        if (!ballInFlight.current && !resetPending.current && gameStateRef.current === 'playing') {
          drawBallPulse(canvas, ball.current, totalShots.current, curGx, curGy, curGs);
        }

        drawProjectileShadow(canvas, ball.current, curGx, curGy, curGs);
        drawCircleProjectile(canvas, ball.current, projDef.baseColor, projDef.stripeColor, projDef.shadowColor, projDef.glow, onFire.current, curGx, curGy, curGs);
        drawParticles(canvas, particles.current, curGx, curGy, curGs);

        canvas.restore();
      }, { width: curW, height: curH });

      setPicture(pic);
      frameId = requestAnimationFrame(loop);
    };

    frameId = requestAnimationFrame(loop);
    return () => { running = false; cancelAnimationFrame(frameId); };
  }, [resetBall]);

  const gesture = Gesture.Pan()
    .minDistance(0)
    .minPointers(1)
    .maxPointers(1)
    .shouldCancelWhenOutside(false)
    .runOnJS(true)
    .onBegin((e) => {
      if (gameStateRef.current !== 'playing' || ballInFlight.current || resetPending.current) return;
      dragging.current = true;
      dragStart.current = { x: e.absoluteX, y: e.absoluteY };
      dragCurrent.current = { x: e.absoluteX, y: e.absoluteY };
      if (hapticsRef.current) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    })
    .onUpdate((e) => {
      if (!dragging.current) return;
      dragCurrent.current = { x: e.absoluteX, y: e.absoluteY };

      const curScale = scaleRef.current;
      const dx = (dragStart.current.x - dragCurrent.current.x) / curScale;
      const dy = (dragStart.current.y - dragCurrent.current.y) / curScale;
      const power = Math.sqrt(dx * dx + dy * dy);
      if (power >= 10) {
        const angle = Math.atan2(dy, dx);
        const clamped = Math.min(power, MAX_POWER);
        const vx = Math.cos(angle) * clamped * POWER_MULT;
        const vy = Math.sin(angle) * clamped * POWER_MULT;
        trajectoryPts.current = predictTrajectory(ball.current.x, ball.current.y, vx, vy, 45);
      } else {
        trajectoryPts.current = [];
      }
    })
    .onEnd(() => {
      if (!dragging.current) return;
      dragging.current = false;
      trajectoryPts.current = [];

      const curScale = scaleRef.current;
      const dx = dragStart.current.x - dragCurrent.current.x;
      const dy = dragStart.current.y - dragCurrent.current.y;
      const power = Math.sqrt(dx * dx + dy * dy) / curScale;
      if (power < 10) return;

      const angle = Math.atan2(dy, dx);
      const clamped = Math.min(power, MAX_POWER);
      ball.current.vx = Math.cos(angle) * clamped * POWER_MULT;
      ball.current.vy = Math.sin(angle) * clamped * POWER_MULT;
      ball.current.angularVel = ball.current.vx * 0.005;
      ball.current.scoredThisShot = false;
      ball.current.touchedRim = false;
      ball.current.passedHoopPlane = false;
      ballInFlight.current = true;
      totalShots.current++;
      onStatsChangeRef.current(totalShots.current, totalBaskets.current);
      playSound('whoosh', mutedRef.current);
    })
    .onFinalize(() => {
      dragging.current = false;
      trajectoryPts.current = [];
    });

  return (
    <View style={StyleSheet.absoluteFill}>
      <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
        {picture && <Picture picture={picture} />}
      </Canvas>
      <GestureDetector gesture={gesture}>
        <View style={styles.gestureLayer} collapsable={false} />
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  gestureLayer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },
});
