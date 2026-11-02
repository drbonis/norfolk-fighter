import { P, CROUCH, POSES } from '../poses.js';

// Style 'mystic': overrides of the base poses. Attack animations must keep the total durations in ATTACK_TOTAL (js/poses.js).
export const style = {
    hands: 'open',
    idle: [P({ hip: [0, -31], torso: -3, bThigh: -8, bShin: 2, fThigh: 10, fShin: -2, bUpper: -20, bFore: 60, fUpper: 35, fFore: 60, dur: 26, tw: 6 }),
           P({ hip: [0, -32], torso: -3, bThigh: -8, bShin: 2, fThigh: 10, fShin: -2, bUpper: -24, bFore: 72, fUpper: 40, fFore: 74, head: [0, -1], dur: 26, tw: 6 })],
    punch: [P({ torso: -6, bUpper: -30, bFore: 40, fUpper: 10, fFore: 80, dur: 3, tw: 1 }),
            P({ torso: 12, hip: [2, -31], bUpper: 60, bFore: 110, fUpper: 82, fFore: 100, fThigh: 28, fShin: -10, bThigh: -24, bShin: 6, head: [2, 0], dur: 5, tw: 0 }),
            P({ torso: 2, bUpper: 10, bFore: 70, fUpper: 40, fFore: 80, dur: 6, tw: 2 })],
    kick: [P({ torso: -4, fThigh: 50, fShin: -70, bUpper: -40, bFore: 40, fUpper: 40, fFore: 60, dur: 4, tw: 1 }),
           P({ torso: -22, fThigh: 96, fShin: 96, fFoot: 90, bThigh: -6, bShin: 2, bUpper: -70, bFore: -40, fUpper: 70, fFore: 90, head: [-2, 1], dur: 6, tw: 0 }),
           P({ torso: -6, fThigh: 50, fShin: -40, bUpper: -20, bFore: 60, fUpper: 35, fFore: 60, dur: 9, tw: 2 })],
    // two-handed palm push: 4 + 5 + 9
    punchF: [P({ torso: -4, hip: [-1, -31], bThigh: -8, bShin: 2, fThigh: 10, fShin: -2, bUpper: 20, bFore: 120, fUpper: 30, fFore: 125, head: [-1, 0], dur: 4, tw: 1 }),
             P({ torso: 18, hip: [5, -30], bThigh: -22, bShin: 6, fThigh: 22, fShin: -6, bUpper: 88, bFore: 92, fUpper: 94, fFore: 94, head: [3, 0], dur: 5, tw: 0 }),
             P({ torso: 4, hip: [2, -31], bThigh: -10, bShin: 2, fThigh: 14, fShin: -4, bUpper: 50, bFore: 90, fUpper: 55, fFore: 95, dur: 9, tw: 3 })],
    // spinning robe strike: 3 + 3 + 5 + 5 + 6
    punchB: [P({ torso: 2, bThigh: -8, bShin: 2, fThigh: 10, fShin: -2, bUpper: 60, bFore: 100, fUpper: 40, fFore: 80, head: [-1, 0], dur: 3, tw: 1 }),
             P({ torso: 4, hip: [0, -31], bThigh: -8, bShin: 2, fThigh: 10, fShin: -2, bUpper: -80, bFore: -70, fUpper: 80, fFore: 70, flip: true, dur: 3, tw: 0 }),
             P({ torso: 10, hip: [3, -30], bThigh: -20, bShin: 6, fThigh: 22, fShin: -6, bUpper: -50, bFore: -30, fUpper: 100, fFore: 108, head: [2, 0], dur: 5, tw: 0 }),
             P({ torso: 2, hip: [1, -31], bThigh: -10, bShin: 2, fThigh: 12, fShin: -3, bUpper: 120, bFore: 150, fUpper: 130, fFore: 160, dur: 5, tw: 3 }),
             P({ torso: -2, hip: [0, -32], bThigh: -8, bShin: 2, fThigh: 10, fShin: -2, bUpper: 140, bFore: 170, fUpper: 140, fFore: 170, dur: 6, tw: 3 })],
    // high crescent kick: 5 + 6 + 12
    kickF: [P({ torso: -6, fThigh: 70, fShin: -60, fFoot: 40, bThigh: -6, bShin: 2, bUpper: -50, bFore: -30, fUpper: 50, fFore: 60, dur: 5, tw: 1 }),
            P({ torso: -20, hip: [0, -31], fThigh: 142, fShin: 138, fFoot: 90, bThigh: -4, bShin: 2, bUpper: -100, bFore: -95, fUpper: 80, fFore: 70, head: [-3, 2], dur: 6, tw: 0 }),
            P({ torso: -8, fThigh: 70, fShin: -30, fFoot: 40, bThigh: -6, bShin: 2, bUpper: -60, bFore: -20, fUpper: 50, fFore: 70, dur: 6, tw: 3 }),
            P({ hip: [0, -31], torso: -3, bThigh: -8, bShin: 2, fThigh: 10, fShin: -2, bUpper: -20, bFore: 60, fUpper: 35, fFore: 60, dur: 6, tw: 3 })],
    // spinning back kick: 4 + 3 + 7 + 13
    kickB: [P({ torso: 4, bThigh: -8, bShin: 2, fThigh: 10, fShin: -2, bUpper: 30, bFore: 100, fUpper: 40, fFore: 90, head: [1, 0], dur: 4, tw: 1 }),
            P({ torso: 8, bThigh: -10, bShin: 2, fThigh: 12, fShin: -2, bUpper: -80, bFore: -60, fUpper: 80, fFore: 60, flip: true, dur: 3, tw: 0 }),
            P({ torso: 30, hip: [2, -31], bThigh: -112, bShin: -112, bFoot: 90, fThigh: 10, fShin: -4, bUpper: -80, bFore: -70, fUpper: 110, fFore: 90, head: [4, 3], flip: true, dur: 7, tw: 0 }),
            P({ torso: 0, hip: [0, -31], bThigh: -10, bShin: 2, fThigh: 12, fShin: -3, bUpper: 60, bFore: 120, fUpper: 60, fFore: 130, dur: 6, tw: 3 }),
            P({ hip: [0, -32], torso: -3, bThigh: -8, bShin: 2, fThigh: 10, fShin: -2, bUpper: -20, bFore: 60, fUpper: 35, fFore: 60, dur: 7, tw: 3 })],
    win: [P({ hip: [0, -36], torso: 0, bThigh: 0, bShin: 0, fThigh: 0, fShin: 0, bFoot: 30, fFoot: 30, bUpper: -95, bFore: -95, fUpper: 95, fFore: 95, dur: 16, tw: 4 }),
          P({ hip: [0, -38], torso: 0, bThigh: 0, bShin: 0, fThigh: 0, fShin: 0, bFoot: 30, fFoot: 30, bUpper: -110, bFore: -110, fUpper: 110, fFore: 110, head: [0, -1], dur: 16, tw: 4 })],
};
