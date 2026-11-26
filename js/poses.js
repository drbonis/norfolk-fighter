// Base key poses shared by every fighter. See docs/ARCHITECTURE.md (sprites v2).
// Angle conventions (degrees):
//   limbs: 0 = pointing down, 90 = forward (+x, facing right), 180 = up, -90 = backward
//   torso: 0 = up, positive = leaning forward
// Prefix b = back limb (far from the camera), f = front limb.
// hip: [x, y] of the hips in design units (80 = full height), head: [x, y] nudge of the head.
// dur = frames the key pose is shown, tw = number of generated in-between frames toward
// the next key pose (the total duration is preserved).
// flip = true draws the pose mirrored (the fighter shows their back to the opponent);
// no in-betweens are generated across a flip change.
// Attack animations must keep their total duration equal to ATTACK_TOTAL[name] (engine timings).
// turn = how much the body faces the camera: 0 = profile, 1 = front. Fight poses use FIGHT_TURN
// (three-quarter view); ANIM_TURN lists the animations that face the camera. Missing values are
// filled by getAnimKeys(); the value is tweened like a joint angle, so turning is smooth.
export const FIGHT_TURN = 0.35;
export const ANIM_TURN = { intro: 1, win: 1, specialPose: 1, knockdown: 0.8, ko: 0.8, getup: 0.6 };
export const BASE = {
  hip: [0, -30], torso: 0,
  bThigh: -22, bShin: 6, fThigh: 22, fShin: -6, bFoot: 0, fFoot: 0,
  bUpper: 50, bFore: 170, fUpper: 60, fFore: 160,
  head: [0, 0], lying: false, flip: false, dur: 8, tw: 1,
};
export const P = (o) => Object.assign({}, BASE, o);
export const CROUCH = { hip: [0, -12], torso: 22, bThigh: -85, bShin: 2, fThigh: 85, fShin: -2, bUpper: 60, bFore: 175, fUpper: 70, fFore: 165, head: [2, 0] };
export const LYING = P({ hip: [-6, -5], torso: -88, bThigh: 80, bShin: 95, fThigh: 95, fShin: 88,
  bFoot: 60, fFoot: 60, bUpper: -100, bFore: -110, fUpper: 120, fFore: 110, lying: true, dur: 60, tw: 0 });

// Total frames (startup + active + recovery) of each attack animation. Keep in sync with engine ATTACKS.
export const ATTACK_TOTAL = {
  punch: 14, punchF: 18, punchB: 22, kick: 19, kickF: 23, kickB: 27,
  crouchPunch: 15, crouchKick: 22, jumpPunch: 22, jumpKick: 25,
};

export const POSES = {
  idle: [P({ dur: 24, tw: 5 }), P({ hip: [0, -29], torso: 2, bUpper: 54, fUpper: 64, head: [0, 1], dur: 24, tw: 5 })],
  walk: [
    P({ bThigh: -28, bShin: 12, fThigh: 28, fShin: -12, bUpper: 38, fUpper: 72, hip: [0, -30], dur: 5 }),
    P({ bThigh: -12, bShin: 8, fThigh: 12, fShin: -6, hip: [0, -31], bUpper: 46, fUpper: 66, dur: 5 }),
    P({ bThigh: 6, bShin: -2, fThigh: -6, fShin: 4, hip: [0, -31], dur: 5 }),
    P({ bThigh: 28, bShin: -12, fThigh: -28, fShin: 12, bUpper: 72, fUpper: 38, hip: [0, -30], dur: 5 }),
    P({ bThigh: 12, bShin: -6, fThigh: -12, fShin: 8, hip: [0, -31], bUpper: 66, fUpper: 46, dur: 5 }),
    P({ bThigh: -6, bShin: 4, fThigh: 6, fShin: -2, hip: [0, -31], dur: 5 }),
  ],
  crouch: [P(Object.assign({}, CROUCH, { dur: 10, tw: 0 }))],
  jump: [
    P({ bThigh: 30, bShin: -60, fThigh: 45, fShin: -55, bUpper: 20, bFore: 120, fUpper: 120, fFore: 170, dur: 8, tw: 1 }),
    P({ bThigh: 20, bShin: -40, fThigh: 30, fShin: -35, bUpper: 30, bFore: 130, fUpper: 100, fFore: 160, dur: 30, tw: 0 }),
  ],
  // fast jab: 3 + 5 + 6
  punch: [
    P({ torso: -5, bUpper: 50, bFore: 170, fUpper: 20, fFore: 150, head: [-1, 0], dur: 3, tw: 1 }),
    P({ torso: 12, hip: [2, -30], bUpper: 40, bFore: 160, fUpper: 92, fFore: 92, fThigh: 30, fShin: -14, bThigh: -28, bShin: 8, head: [2, 0], dur: 5, tw: 0 }),
    P({ torso: 4, fUpper: 70, fFore: 130, dur: 6, tw: 2 }),
  ],
  // strong straight with a step (forward + P): 4 + 5 + 9
  punchF: [
    P({ torso: -8, hip: [-2, -30], bUpper: 60, bFore: 170, fUpper: 25, fFore: 140, bThigh: -18, bShin: 6, fThigh: 18, fShin: -6, head: [-2, 0], dur: 4, tw: 1 }),
    P({ torso: 20, hip: [5, -29], bUpper: 30, bFore: 140, fUpper: 96, fFore: 96, fThigh: 40, fShin: -18, bThigh: -36, bShin: 14, head: [3, 0], dur: 5, tw: 0 }),
    P({ torso: 6, hip: [2, -30], bUpper: 50, bFore: 165, fUpper: 70, fFore: 130, fThigh: 28, fShin: -10, bThigh: -28, bShin: 8, dur: 9, tw: 3 }),
  ],
  // spinning back fist (back + P): 6 + 5 + 11
  punchB: [
    P({ torso: 4, bUpper: 40, bFore: 120, fUpper: 60, fFore: 160, head: [-2, 0], dur: 3, tw: 1 }),
    P({ torso: 6, hip: [1, -30], bUpper: 100, bFore: 110, fUpper: 30, fFore: 150, bThigh: -24, bShin: 8, fThigh: 24, fShin: -8, head: [2, 0], flip: true, dur: 3, tw: 0 }),
    P({ torso: 10, hip: [3, -30], bUpper: 30, bFore: 140, fUpper: 104, fFore: 104, fThigh: 34, fShin: -12, bThigh: -30, bShin: 10, head: [2, 0], dur: 5, tw: 0 }),
    P({ torso: 2, fUpper: 60, fFore: 130, bUpper: 45, bFore: 160, dur: 11, tw: 3 }),
  ],
  // front kick: 4 + 6 + 9
  kick: [
    P({ torso: -8, fThigh: 60, fShin: -70, bThigh: -10, bShin: 4, bUpper: 80, bFore: 150, fUpper: -20, fFore: 140, dur: 4, tw: 1 }),
    P({ torso: -18, fThigh: 95, fShin: 93, fFoot: 90, bThigh: -8, bShin: 4, bUpper: 100, bFore: 160, fUpper: -40, fFore: 120, head: [-2, 1], dur: 6, tw: 0 }),
    P({ torso: -6, fThigh: 60, fShin: -50, bThigh: -10, bShin: 4, dur: 9, tw: 2 }),
  ],
  // high roundhouse (forward + K): 5 + 6 + 12
  kickF: [
    P({ torso: -10, fThigh: 80, fShin: -90, bThigh: -8, bShin: 4, bUpper: 90, bFore: 150, fUpper: -30, fFore: 120, head: [-1, 0], dur: 5, tw: 1 }),
    P({ torso: -26, hip: [0, -31], fThigh: 128, fShin: 122, fFoot: 90, bThigh: -6, bShin: 4, bUpper: 110, bFore: 160, fUpper: -50, fFore: 100, head: [-3, 2], dur: 6, tw: 0 }),
    P({ torso: -6, fThigh: 50, fShin: -40, bThigh: -10, bShin: 4, bUpper: 70, bFore: 160, fUpper: 30, fFore: 140, dur: 12, tw: 3 }),
  ],
  // spinning back kick (back + K): 7 + 7 + 13
  kickB: [
    P({ torso: 6, fThigh: 20, fShin: -6, bThigh: -20, bShin: 6, bUpper: 70, bFore: 150, fUpper: 30, fFore: 140, head: [1, 0], dur: 4, tw: 1 }),
    P({ torso: 10, bThigh: -30, bShin: 10, fThigh: 30, fShin: -10, bUpper: 60, bFore: 150, fUpper: 40, fFore: 140, flip: true, dur: 3, tw: 0 }),
    P({ torso: 32, hip: [2, -31], bThigh: -142, bShin: -150, bFoot: 90, fThigh: 15, fShin: -10, bUpper: 40, bFore: 100, fUpper: 120, fFore: 160, head: [4, 3], flip: true, dur: 7, tw: 0 }),
    P({ torso: -4, fThigh: 40, fShin: -30, bThigh: -20, bShin: 6, bUpper: 60, bFore: 160, fUpper: 40, fFore: 140, dur: 13, tw: 3 }),
  ],
  crouchPunch: [
    P(Object.assign({}, CROUCH, { torso: 25, fUpper: 95, fFore: 95, dur: 4, tw: 1 })),
    P(Object.assign({}, CROUCH, { fUpper: 80, fFore: 140, dur: 11, tw: 1 })),
  ],
  crouchKick: [
    P(Object.assign({}, CROUCH, { torso: 30, fThigh: 100, fShin: 100, fFoot: 90, fUpper: -30, fFore: 60, head: [3, 0], dur: 6, tw: 0 })),
    P(Object.assign({}, CROUCH, { dur: 16, tw: 1 })),
  ],
  jumpPunch: [P({ bThigh: 35, bShin: -70, fThigh: 50, fShin: -60, bUpper: 20, bFore: 120, fUpper: 110, fFore: 110, torso: 10, dur: 22, tw: 0 })],
  jumpKick: [P({ bThigh: 20, bShin: -80, fThigh: 100, fShin: 110, fFoot: 90, bUpper: 20, bFore: 120, fUpper: 140, fFore: 170, torso: -10, dur: 25, tw: 0 })],
  hit: [
    P({ torso: -22, hip: [-2, -30], bUpper: -40, bFore: -20, fUpper: 10, fFore: 60, bThigh: -30, bShin: 10, fThigh: 15, fShin: -5, head: [-4, 2], dur: 6, tw: 0 }),
    P({ torso: -12, hip: [-1, -30], bUpper: -20, bFore: 20, fUpper: 20, fFore: 90, bThigh: -26, bShin: 8, fThigh: 18, fShin: -5, head: [-2, 1], dur: 10, tw: 0 }),
  ],
  hitLow: [P(Object.assign({}, CROUCH, { hip: [0, -13], torso: -5, bUpper: -30, bFore: 0, fUpper: 20, fFore: 60, head: [-3, 2], dur: 12, tw: 0 }))],
  block: [P({ torso: -4, bUpper: 50, bFore: 175, fUpper: 30, fFore: 195, head: [-1, 0], dur: 10, tw: 0 })],
  crouchBlock: [P(Object.assign({}, CROUCH, { torso: 15, fUpper: 30, fFore: 195, head: [1, 0], dur: 10, tw: 0 }))],
  knockdown: [
    P({ hip: [-4, -26], torso: -55, bThigh: 60, bShin: 40, fThigh: 80, fShin: 30, bUpper: -60, bFore: -30, fUpper: 140, fFore: 100, head: [-6, 4], dur: 12, tw: 0 }),
    LYING,
  ],
  getup: [
    P({ hip: [-4, -10], torso: 30, bThigh: -95, bShin: -10, fThigh: 70, fShin: 10, bUpper: 20, bFore: 60, fUpper: 60, fFore: 120, head: [2, 0], dur: 8, tw: 1 }),
    P({ hip: [0, -16], torso: 10, bThigh: -90, bShin: 0, fThigh: 80, fShin: 0, bUpper: 40, bFore: 110, fUpper: 60, fFore: 150, head: [1, 0], dur: 8, tw: 1 }),
  ],
  ko: [LYING],
  win: [
    P({ bThigh: -25, bShin: 6, fThigh: 25, fShin: -6, bUpper: 170, bFore: 175, fUpper: 170, fFore: 175, dur: 16, tw: 3 }),
    P({ bThigh: -25, bShin: 6, fThigh: 25, fShin: -6, bUpper: 150, bFore: 200, fUpper: 150, fFore: 200, hip: [0, -31], dur: 16, tw: 3 }),
  ],
  special: [
    P({ torso: 8, bUpper: 20, bFore: 140, fUpper: 40, fFore: 120, fThigh: 40, fShin: -20, bThigh: -30, bShin: 8, dur: 6, tw: 1 }),
    P({ torso: 14, bUpper: 85, bFore: 95, fUpper: 95, fFore: 85, fThigh: 45, fShin: -25, bThigh: -32, bShin: 8, head: [2, 0], dur: 16, tw: 0 }),
  ],
  // round intro: the fighter faces the camera, feet apart, fists ready; turnIn (generated) rotates to the idle stance
  intro: [
    P({ bThigh: -24, bShin: 4, fThigh: 24, fShin: -4, bUpper: 35, bFore: 115, fUpper: 35, fFore: 115, dur: 30, tw: 6 }),
    P({ bThigh: -24, bShin: 4, fThigh: 24, fShin: -4, bUpper: 40, bFore: 105, fUpper: 40, fFore: 105, hip: [0, -31], head: [0, 1], dur: 30, tw: 6 }),
  ],
  specialPose: [
    P({ torso: -3, bThigh: -28, bShin: 8, fThigh: 28, fShin: -8, bUpper: 100, bFore: 185, fUpper: 100, fFore: 185, dur: 10, tw: 2 }),
    P({ torso: -3, bThigh: -28, bShin: 8, fThigh: 28, fShin: -8, bUpper: 95, bFore: 190, fUpper: 95, fFore: 190, hip: [0, -31], dur: 10, tw: 2 }),
  ],
  dash: [
    P({ torso: 35, hip: [2, -28], bThigh: -45, bShin: 20, fThigh: 50, fShin: -30, bUpper: -40, bFore: -10, fUpper: 60, fFore: 140, head: [4, 2], dur: 5, tw: 1 }),
    P({ torso: 35, hip: [2, -29], bThigh: 20, bShin: -30, fThigh: -20, fShin: 20, bUpper: -40, bFore: -10, fUpper: 60, fFore: 140, head: [4, 2], dur: 5, tw: 1 }),
  ],
  slam: [
    P({ torso: -5, bUpper: 160, bFore: 190, fUpper: 160, fFore: 190, bThigh: -25, bShin: 6, fThigh: 25, fShin: -6, dur: 8, tw: 1 }),
    P(Object.assign({}, CROUCH, { torso: 35, bUpper: 60, bFore: 60, fUpper: 65, fFore: 65, head: [3, 1], dur: 16, tw: 0 })),
  ],
};
POSES.walkBack = POSES.walk.slice().reverse();

// Sum of key durations of an animation.
export const totalDur = (keys) => keys.reduce((s, k) => s + k.dur, 0);
