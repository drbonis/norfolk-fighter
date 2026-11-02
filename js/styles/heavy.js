import { P, CROUCH, POSES } from '../poses.js';

// Style 'heavy': overrides of the base poses. Attack animations must keep the total durations in ATTACK_TOTAL (js/poses.js).
export const style = {
    hands: 'fist',
    idle: [P({ hip: [0, -29], torso: 12, bThigh: -30, bShin: 12, fThigh: 30, fShin: -12, bUpper: -25, bFore: 10, fUpper: 25, fFore: -10, head: [1, 1], dur: 26, tw: 5 }),
           P({ hip: [0, -28], torso: 10, bThigh: -30, bShin: 12, fThigh: 30, fShin: -12, bUpper: -28, bFore: 14, fUpper: 28, fFore: -14, head: [1, 2], dur: 26, tw: 5 })],
    punch: [P({ hip: [0, -29], torso: 4, bThigh: -30, bShin: 12, fThigh: 30, fShin: -12, bUpper: -30, bFore: 10, fUpper: 150, fFore: 170, head: [-1, 0], dur: 3, tw: 1 }),
            P({ hip: [3, -28], torso: 24, bThigh: -34, bShin: 14, fThigh: 34, fShin: -16, bUpper: -20, bFore: 20, fUpper: 84, fFore: 50, head: [3, 1], dur: 5, tw: 0 }),
            P({ hip: [0, -29], torso: 12, bThigh: -30, bShin: 12, fThigh: 30, fShin: -12, bUpper: -25, bFore: 10, fUpper: 50, fFore: 30, dur: 6, tw: 2 })],
    kick: [P({ hip: [0, -28], torso: 6, fThigh: 50, fShin: -60, bThigh: -14, bShin: 6, bUpper: -30, bFore: 10, fUpper: 40, fFore: 0, dur: 4, tw: 1 }),
           P({ hip: [0, -27], torso: -10, fThigh: 86, fShin: 86, fFoot: 90, bThigh: -10, bShin: 4, bUpper: -50, bFore: -20, fUpper: 60, fFore: 20, head: [-1, 1], dur: 6, tw: 0 }),
           P({ hip: [0, -29], torso: 8, fThigh: 40, fShin: -30, bThigh: -14, bShin: 6, bUpper: -25, bFore: 10, fUpper: 25, fFore: -10, dur: 9, tw: 2 })],
    // overhead hammer blow: 4 + 5 + 9
    punchF: [P({ hip: [-1, -28], torso: -4, bThigh: -34, bShin: 12, fThigh: 34, fShin: -12, bUpper: 165, bFore: 185, fUpper: 160, fFore: 180, head: [-2, 0], dur: 4, tw: 1 }),
             P({ hip: [6, -26], torso: 38, bThigh: -48, bShin: 18, fThigh: 48, fShin: -22, bUpper: 78, bFore: 92, fUpper: 84, fFore: 96, head: [5, 2], dur: 5, tw: 0 }),
             P({ hip: [1, -28], torso: 18, bThigh: -32, bShin: 12, fThigh: 32, fShin: -12, bUpper: 10, bFore: 20, fUpper: 40, fFore: 10, dur: 9, tw: 3 })],
    // spinning lariat: 3 + 3 + 5 + 11
    punchB: [P({ hip: [0, -28], torso: 14, bThigh: -32, bShin: 12, fThigh: 32, fShin: -12, bUpper: -70, bFore: -40, fUpper: 25, fFore: -10, head: [-1, 1], dur: 3, tw: 1 }),
             P({ hip: [0, -28], torso: 10, bThigh: -32, bShin: 12, fThigh: 32, fShin: -12, bUpper: 120, bFore: 120, fUpper: -25, fFore: 10, head: [1, 1], flip: true, dur: 3, tw: 0 }),
             P({ hip: [3, -28], torso: 14, bThigh: -34, bShin: 12, fThigh: 34, fShin: -14, bUpper: -20, bFore: 20, fUpper: 100, fFore: 100, head: [2, 1], dur: 5, tw: 0 }),
             P({ hip: [1, -28], torso: 14, bThigh: -32, bShin: 12, fThigh: 32, fShin: -12, bUpper: -25, bFore: 10, fUpper: 50, fFore: 30, dur: 11, tw: 3 })],
    // stomping front kick: 5 + 6 + 12
    kickF: [P({ hip: [0, -28], torso: 2, fThigh: 110, fShin: -25, bThigh: -10, bShin: 4, bUpper: -30, bFore: 10, fUpper: 30, fFore: -10, head: [-1, 1], dur: 5, tw: 1 }),
            P({ hip: [0, -28], torso: -20, fThigh: 105, fShin: 100, fFoot: 90, bThigh: -8, bShin: 4, bUpper: -45, bFore: -10, fUpper: 30, fFore: 0, head: [-2, 1], dur: 6, tw: 0 }),
            P({ hip: [0, -29], torso: 10, fThigh: 40, fShin: -30, bThigh: -14, bShin: 6, bUpper: -25, bFore: 10, fUpper: 25, fFore: -10, dur: 12, tw: 3 })],
    // spinning back kick: 4 + 3 + 7 + 13
    kickB: [P({ hip: [0, -28], torso: 14, bThigh: -30, bShin: 12, fThigh: 30, fShin: -12, bUpper: -25, bFore: 10, fUpper: 25, fFore: -10, head: [1, 1], dur: 4, tw: 1 }),
            P({ hip: [0, -28], torso: 16, bThigh: -30, bShin: 12, fThigh: 30, fShin: -12, bUpper: -20, bFore: 15, fUpper: 30, fFore: -5, flip: true, dur: 3, tw: 0 }),
            P({ hip: [2, -29], torso: 34, bThigh: -135, bShin: -145, bFoot: 90, fThigh: 15, fShin: -10, bUpper: -30, bFore: 10, fUpper: 110, fFore: 150, head: [4, 3], flip: true, dur: 7, tw: 0 }),
            P({ hip: [0, -29], torso: 12, fThigh: 40, fShin: -30, bThigh: -24, bShin: 10, bUpper: -25, bFore: 10, fUpper: 25, fFore: -10, dur: 13, tw: 3 })],
    win: [P({ torso: 4, bThigh: -30, bShin: 12, fThigh: 30, fShin: -12, bUpper: 60, bFore: 165, fUpper: -25, fFore: 10, dur: 12, tw: 2 }),
          P({ torso: 4, bThigh: -30, bShin: 12, fThigh: 30, fShin: -12, bUpper: -25, bFore: 10, fUpper: 60, fFore: 165, dur: 12, tw: 2 })],
};
