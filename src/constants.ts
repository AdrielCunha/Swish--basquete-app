// ─── Game Constants (single source of truth) ─────────────
export const BASE_W = 800;
export const BASE_H = 600;

export const GRAVITY = 980;
export const GROUND_Y = 500;
export const FIXED_DT = 1 / 60;
export const MAX_POWER = 500;
export const POWER_MULT = 3.5;

// ─── Basketball-specific constants ───────────────────────
export const BALL_RADIUS = 18;

export const HOOP_X = 600;
export const HOOP_Y = 200;
export const HOOP_WIDTH = 72;
export const RIM_RADIUS = 6;
export const BACKBOARD_W = 10;
export const BACKBOARD_H = 168; // ~42 inches
export const BACKBOARD_X = HOOP_X + HOOP_WIDTH / 2 + 24; // ~6 inches gap from rim
export const BACKBOARD_Y = HOOP_Y - 120; // ~30 inches above rim

// ─── Net simulation ─────────────────────────────────────
export const NET_COLS = 7;
export const NET_ROWS = 6;
export const NET_REST_LEN = 10;
