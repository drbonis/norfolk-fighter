// Global constants shared by all modules.
export const VW = 480;           // virtual width in pixels
export const VH = 270;           // virtual height in pixels
export const FLOOR_Y = 240;      // screen y of the ground line
export const STAGE_W = 720;      // stage width in pixels (camera scrolls)
export const GRAVITY = 0.6;      // px per frame^2 (60 fps)
export const ROUND_TIME = 99;    // seconds per round
export const ROUNDS_TO_WIN = 2;  // best of three
export const FPS = 60;
export const STEP_MS = 1000 / FPS;
export const STORAGE_PREFIX = 'nf:';
export const HEAD_W = 36;        // head slot size (face image size)
export const HEAD_H = 40;
export const FIGHTER_HEIGHT = 120;      // standing height of a fighter with build.height 1
export const FIGHTER_MIN_GAP = 36;      // push box width
export const FIGHTER_MAX_GAP = VW - 80; // fighters can not be farther apart
