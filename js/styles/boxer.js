import { P, CROUCH, POSES } from '../poses.js';

// Style 'boxer': overrides of the base poses. Attack animations must keep the total durations in ATTACK_TOTAL (js/poses.js).
export const style = {
    hands: 'glove',
    idle: [P({ torso: 6, bUpper: 45, bFore: 175, fUpper: 30, fFore: 165, bThigh: -18, bShin: 4, fThigh: 22, fShin: -6, dur: 14, tw: 4 }),
           P({ torso: 7, hip: [0, -29], bUpper: 50, bFore: 178, fUpper: 36, fFore: 168, bThigh: -18, bShin: 4, fThigh: 22, fShin: -6, head: [0, 1], dur: 14, tw: 4 })],
    punch: [P({ torso: 2, bUpper: 45, bFore: 175, fUpper: 30, fFore: 165, dur: 3, tw: 1 }),
            P({ torso: 14, hip: [3, -30], bUpper: 45, bFore: 175, fUpper: 94, fFore: 94, fThigh: 32, fShin: -14, bThigh: -26, bShin: 8, head: [2, 0], dur: 5, tw: 0 }),
            P({ torso: 6, fUpper: 60, fFore: 150, bUpper: 45, bFore: 175, dur: 6, tw: 2 })],
    kick: [P({ torso: 4, fThigh: 40, fShin: -50, bUpper: 45, bFore: 175, fUpper: 30, fFore: 165, dur: 4, tw: 1 }),
           P({ torso: -4, fThigh: 72, fShin: 40, fFoot: 60, bThigh: -10, bShin: 4, bUpper: 60, bFore: 175, fUpper: -10, fFore: 150, dur: 6, tw: 0 }),
           P({ torso: 2, fThigh: 50, fShin: -40, bUpper: 45, bFore: 175, dur: 9, tw: 2 })],
    punchF: [P({ torso: -6, hip: [-2, -30], bUpper: 45, bFore: 175, fUpper: 30, fFore: 165, bThigh: -20, bShin: 6, fThigh: 20, fShin: -6, head: [-2, 0], dur: 4, tw: 1 }),
             P({ torso: 26, hip: [7, -29], bUpper: 40, bFore: 165, fUpper: 94, fFore: 94, fThigh: 42, fShin: -18, bThigh: -38, bShin: 14, head: [3, 0], dur: 5, tw: 0 }),
             P({ torso: 8, hip: [2, -30], bUpper: 50, bFore: 172, fUpper: 30, fFore: 165, fThigh: 28, fShin: -10, bThigh: -28, bShin: 8, dur: 9, tw: 3 })],
    punchB: [P({ torso: 6, bUpper: 45, bFore: 175, fUpper: 30, fFore: 165, bThigh: -20, bShin: 6, fThigh: 22, fShin: -6, head: [-2, 0], dur: 3, tw: 1 }),
             P({ torso: 6, hip: [1, -30], bUpper: 100, bFore: 110, fUpper: 30, fFore: 165, bThigh: -24, bShin: 8, fThigh: 24, fShin: -8, head: [2, 0], flip: true, dur: 3, tw: 0 }),
             P({ torso: 12, hip: [3, -30], bUpper: 30, bFore: 150, fUpper: 108, fFore: 100, fThigh: 34, fShin: -12, bThigh: -30, bShin: 10, head: [2, 0], dur: 5, tw: 0 }),
             P({ torso: 4, bUpper: 45, bFore: 175, fUpper: 30, fFore: 165, dur: 11, tw: 3 })],
    kickF: [P({ torso: -2, fThigh: 85, fShin: -40, bThigh: -8, bShin: 4, bUpper: 45, bFore: 175, fUpper: 30, fFore: 165, head: [-1, 0], dur: 5, tw: 1 }),
            P({ torso: -20, hip: [0, -31], fThigh: 115, fShin: 110, fFoot: 90, bThigh: -6, bShin: 4, bUpper: 45, bFore: 175, fUpper: 20, fFore: 170, head: [-3, 2], dur: 6, tw: 0 }),
            P({ torso: 2, fThigh: 50, fShin: -40, bUpper: 45, bFore: 175, fUpper: 30, fFore: 165, dur: 12, tw: 3 })],
    kickB: [P({ torso: 6, fThigh: 20, fShin: -6, bThigh: -20, bShin: 6, bUpper: 45, bFore: 175, fUpper: 30, fFore: 165, head: [1, 0], dur: 4, tw: 1 }),
            P({ torso: 10, bThigh: -30, bShin: 10, fThigh: 30, fShin: -10, bUpper: 50, bFore: 170, fUpper: 40, fFore: 160, flip: true, dur: 3, tw: 0 }),
            P({ torso: 32, hip: [2, -31], bThigh: -118, bShin: -135, bFoot: 90, fThigh: 15, fShin: -10, bUpper: 50, bFore: 150, fUpper: 120, fFore: 170, head: [4, 3], flip: true, dur: 7, tw: 0 }),
            P({ torso: 2, fThigh: 40, fShin: -30, bThigh: -20, bShin: 6, bUpper: 45, bFore: 175, fUpper: 30, fFore: 165, dur: 13, tw: 3 })],
};
