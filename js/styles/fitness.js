import { P, CROUCH, POSES } from '../poses.js';

// Style 'fitness': overrides of the base poses. Attack animations must keep the total durations in ATTACK_TOTAL (js/poses.js).
export const style = {
    hands: 'fist',
    idle: [P({ hip: [0, -31], torso: -6, bThigh: -20, bShin: 5, fThigh: 20, fShin: -5, bUpper: -30, bFore: 90, fUpper: 30, fFore: 90, dur: 24, tw: 5 }),
           P({ hip: [0, -30], torso: -7, bThigh: -20, bShin: 5, fThigh: 20, fShin: -5, bUpper: -34, bFore: 92, fUpper: 36, fFore: 92, head: [0, 1], dur: 24, tw: 5 })],
    punch: [P({ torso: -4, bUpper: -30, bFore: 90, fUpper: 60, fFore: 170, dur: 3, tw: 1 }),
            P({ torso: 12, hip: [2, -30], bUpper: -20, bFore: 90, fUpper: 104, fFore: 60, fThigh: 30, fShin: -14, bThigh: -26, bShin: 8, head: [2, 0], dur: 5, tw: 0 }),
            P({ torso: 2, bUpper: -30, bFore: 90, fUpper: 60, fFore: 130, dur: 6, tw: 2 })],
    kick: [P({ torso: -6, fThigh: 70, fShin: -90, bThigh: -10, bShin: 4, bUpper: -40, bFore: 90, fUpper: 40, fFore: 120, dur: 4, tw: 1 }),
           P({ torso: -16, fThigh: 102, fShin: 98, fFoot: 90, bThigh: -8, bShin: 4, bUpper: -60, bFore: 60, fUpper: 40, fFore: 140, head: [-2, 1], dur: 6, tw: 0 }),
           P({ torso: -4, fThigh: 50, fShin: -40, bUpper: -30, bFore: 90, fUpper: 30, fFore: 90, dur: 9, tw: 2 })],
    // squat uppercut: 4 + 5 + 9
    punchF: [P({ hip: [-1, -14], torso: 20, bThigh: -85, bShin: 2, fThigh: 85, fShin: -2, bUpper: -30, bFore: 90, fUpper: 10, fFore: 40, head: [1, 0], dur: 4, tw: 1 }),
             P({ hip: [4, -25], torso: 8, bThigh: -50, bShin: 6, fThigh: 50, fShin: -10, bUpper: -50, bFore: 40, fUpper: 100, fFore: 150, head: [2, 0], dur: 5, tw: 0 }),
             P({ hip: [1, -30], torso: -4, bThigh: -22, bShin: 5, fThigh: 22, fShin: -5, bUpper: -30, bFore: 90, fUpper: 40, fFore: 100, dur: 9, tw: 3 })],
    // spinning back fist: 3 + 3 + 5 + 11
    punchB: [P({ torso: 0, bThigh: -24, bShin: 8, fThigh: 24, fShin: -8, bUpper: -30, bFore: 90, fUpper: 30, fFore: 90, head: [-1, 0], dur: 3, tw: 1 }),
             P({ torso: 6, hip: [0, -30], bThigh: -26, bShin: 8, fThigh: 26, fShin: -8, bUpper: 60, bFore: 150, fUpper: 80, fFore: 150, head: [1, 0], flip: true, dur: 3, tw: 0 }),
             P({ torso: 10, hip: [3, -30], bThigh: -32, bShin: 10, fThigh: 34, fShin: -12, bUpper: 104, bFore: 104, fUpper: -30, fFore: 80, head: [2, 0], dur: 5, tw: 0 }),
             P({ torso: -4, bThigh: -20, bShin: 5, fThigh: 20, fShin: -5, bUpper: -30, bFore: 90, fUpper: 30, fFore: 90, dur: 11, tw: 3 })],
    // high roundhouse: 5 + 6 + 12
    kickF: [P({ torso: -8, fThigh: 100, fShin: -100, bThigh: -6, bShin: 4, bUpper: -50, bFore: 90, fUpper: 40, fFore: 100, head: [-1, 0], dur: 5, tw: 1 }),
            P({ torso: -34, hip: [-1, -31], fThigh: 138, fShin: 142, fFoot: 90, bThigh: -4, bShin: 4, bUpper: -70, bFore: 40, fUpper: 70, fFore: 130, head: [-3, 2], dur: 6, tw: 0 }),
            P({ torso: -6, fThigh: 50, fShin: -40, bUpper: -30, bFore: 90, fUpper: 30, fFore: 90, dur: 12, tw: 3 })],
    // spinning back kick: 4 + 3 + 7 + 13
    kickB: [P({ torso: 4, bThigh: -20, bShin: 5, fThigh: 20, fShin: -5, bUpper: -30, bFore: 90, fUpper: 30, fFore: 90, head: [1, 0], dur: 4, tw: 1 }),
            P({ torso: 12, bThigh: -30, bShin: 10, fThigh: 30, fShin: -10, bUpper: 60, bFore: 140, fUpper: 70, fFore: 140, flip: true, dur: 3, tw: 0 }),
            P({ torso: 50, hip: [2, -31], bThigh: -112, bShin: -110, bFoot: 90, fThigh: 12, fShin: -8, bUpper: 130, bFore: 150, fUpper: 50, fFore: 100, head: [4, 3], flip: true, dur: 7, tw: 0 }),
            P({ torso: -4, bThigh: -24, bShin: 6, fThigh: 24, fShin: -6, bUpper: -30, bFore: 90, fUpper: 30, fFore: 90, dur: 13, tw: 3 })],
    // protein shake throw (34 frames): bottle pulled back, overhand lob, follow-through to the guard
    special: [P({ torso: -12, hip: [-2, -30], bUpper: -30, bFore: 90, fUpper: -150, fFore: -165, bThigh: -22, bShin: 6, fThigh: 18, fShin: -4, head: [-2, 0], dur: 8, tw: 2 }),
              P({ torso: 20, hip: [4, -29], bUpper: -40, bFore: 70, fUpper: 125, fFore: 135, bThigh: -34, bShin: 12, fThigh: 36, fShin: -14, head: [3, 0], dur: 6, tw: 0 }),
              P({ torso: 8, hip: [2, -30], bUpper: -30, bFore: 90, fUpper: 95, fFore: 115, bThigh: -24, bShin: 6, fThigh: 24, fShin: -6, dur: 8, tw: 2 }),
              P({ hip: [0, -31], torso: -6, bThigh: -20, bShin: 5, fThigh: 20, fShin: -5, bUpper: -30, bFore: 90, fUpper: 30, fFore: 90, dur: 12, tw: 3 })],
    win: POSES.specialPose,
};
