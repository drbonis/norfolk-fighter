import { P, CROUCH, POSES } from '../poses.js';

// Style 'karate': overrides of the base poses. Attack animations must keep the total durations in ATTACK_TOTAL (js/poses.js).
export const style = {
    hands: 'open',
    idle: [P({ hip: [0, -28], bThigh: -32, bShin: 10, fThigh: 30, fShin: -10, bUpper: -15, bFore: 100, fUpper: 70, fFore: 120, dur: 24, tw: 5 }),
           P({ hip: [0, -27], torso: 2, bThigh: -32, bShin: 10, fThigh: 30, fShin: -10, bUpper: -15, bFore: 100, fUpper: 74, fFore: 126, head: [0, 1], dur: 24, tw: 5 })],
    punch: [P({ hip: [0, -28], bThigh: -32, bShin: 10, fThigh: 30, fShin: -10, torso: -4, bUpper: -20, bFore: 90, fUpper: 70, fFore: 120, dur: 3, tw: 1 }),
            P({ hip: [3, -28], bThigh: -36, bShin: 12, fThigh: 34, fShin: -14, torso: 16, bUpper: 92, bFore: 92, fUpper: -10, fFore: 100, head: [2, 0], dur: 5, tw: 0 }),
            P({ hip: [0, -28], bThigh: -32, bShin: 10, fThigh: 30, fShin: -10, torso: 4, bUpper: 20, bFore: 110, fUpper: 60, fFore: 120, dur: 6, tw: 2 })],
    kick: [P({ hip: [0, -28], torso: -6, fThigh: 70, fShin: -80, bThigh: -10, bShin: 4, bUpper: 90, bFore: 150, fUpper: -20, fFore: 100, dur: 4, tw: 1 }),
           P({ hip: [0, -29], torso: -28, fThigh: 112, fShin: 104, fFoot: 90, bThigh: -6, bShin: 4, bUpper: 110, bFore: 160, fUpper: -50, fFore: 100, head: [-3, 2], dur: 6, tw: 0 }),
           P({ hip: [0, -28], torso: -8, fThigh: 60, fShin: -50, bThigh: -10, bShin: 4, bUpper: 60, bFore: 140, dur: 9, tw: 2 })],
    // oi-zuki: deep front stance lunge, hikite on the back hand (4 + 5 + 9)
    punchF: [P({ hip: [-2, -26], torso: -4, bThigh: -40, bShin: 12, fThigh: 36, fShin: -14, bUpper: -35, bFore: 70, fUpper: 40, fFore: 110, head: [-1, 0], dur: 4, tw: 1 }),
             P({ hip: [8, -23], torso: 14, bThigh: -55, bShin: 4, fThigh: 62, fShin: -50, bUpper: -40, bFore: 65, fUpper: 94, fFore: 94, head: [3, 0], dur: 5, tw: 0 }),
             P({ hip: [5, -26], torso: 6, bThigh: -42, bShin: 10, fThigh: 44, fShin: -24, bUpper: -20, bFore: 90, fUpper: 70, fFore: 120, dur: 4, tw: 2 }),
             P({ hip: [0, -28], bThigh: -32, bShin: 10, fThigh: 30, fShin: -10, torso: 2, bUpper: -15, bFore: 100, fUpper: 70, fFore: 120, dur: 5, tw: 2 })],
    // spinning knife-hand (6 + 5 + 11)
    punchB: [P({ hip: [0, -27], torso: 4, bThigh: -34, bShin: 12, fThigh: 32, fShin: -12, bUpper: -15, bFore: 100, fUpper: 80, fFore: 130, head: [-2, 0], dur: 3, tw: 1 }),
             P({ hip: [0, -26], torso: 8, bThigh: -36, bShin: 12, fThigh: 34, fShin: -12, bUpper: 100, bFore: 110, fUpper: 40, fFore: 140, head: [2, 0], flip: true, dur: 3, tw: 0 }),
             P({ hip: [3, -27], torso: 12, bThigh: -38, bShin: 12, fThigh: 36, fShin: -14, bUpper: 30, bFore: 140, fUpper: 98, fFore: 98, head: [2, 0], dur: 5, tw: 0 }),
             P({ hip: [1, -28], torso: 4, bThigh: -32, bShin: 10, fThigh: 30, fShin: -10, bUpper: 20, bFore: 110, fUpper: 60, fFore: 120, dur: 4, tw: 2 }),
             P({ hip: [0, -28], bThigh: -32, bShin: 10, fThigh: 30, fShin: -10, torso: 2, bUpper: -15, bFore: 100, fUpper: 70, fFore: 120, dur: 7, tw: 2 })],
    // mawashi-geri: high roundhouse (5 + 6 + 12)
    kickF: [P({ hip: [0, -28], torso: -8, bThigh: -14, bShin: 18, fThigh: 70, fShin: -90, bUpper: 60, bFore: 140, fUpper: 40, fFore: 140, head: [-1, 0], dur: 5, tw: 1 }),
            P({ hip: [0, -29], torso: -34, bThigh: -10, bShin: 12, fThigh: 134, fShin: 128, fFoot: 90, bUpper: 100, bFore: 150, fUpper: 30, fFore: 140, head: [-3, 2], dur: 6, tw: 0 }),
            P({ hip: [0, -28], torso: -8, bThigh: -18, bShin: 14, fThigh: 60, fShin: -70, bUpper: 60, bFore: 140, fUpper: 40, fFore: 140, dur: 6, tw: 2 }),
            P({ hip: [0, -28], bThigh: -32, bShin: 10, fThigh: 30, fShin: -10, torso: 2, bUpper: -15, bFore: 100, fUpper: 70, fFore: 120, dur: 6, tw: 2 })],
    // ushiro-mawashi: spinning hook kick (7 + 7 + 13)
    kickB: [P({ hip: [0, -27], torso: 6, bThigh: -34, bShin: 12, fThigh: 32, fShin: -12, bUpper: -10, bFore: 110, fUpper: 80, fFore: 130, head: [1, 0], dur: 4, tw: 1 }),
            P({ hip: [0, -26], torso: 14, bThigh: -36, bShin: 12, fThigh: 34, fShin: -12, bUpper: 50, bFore: 140, fUpper: 40, fFore: 140, head: [2, 0], flip: true, dur: 3, tw: 0 }),
            P({ hip: [2, -30], torso: 40, bThigh: -112, bShin: -118, bFoot: 90, fThigh: 12, fShin: -8, bUpper: 40, bFore: 100, fUpper: 120, fFore: 150, head: [4, 3], flip: true, dur: 7, tw: 0 }),
            P({ hip: [1, -28], torso: 6, bThigh: -50, bShin: 30, fThigh: 36, fShin: -14, bUpper: 20, bFore: 120, fUpper: 60, fFore: 130, dur: 6, tw: 2 }),
            P({ hip: [0, -28], bThigh: -32, bShin: 10, fThigh: 30, fShin: -10, torso: 2, bUpper: -15, bFore: 100, fUpper: 70, fFore: 120, dur: 7, tw: 2 })],
    win: [P({ torso: 0, bThigh: -10, fThigh: 10, bUpper: 40, bFore: 110, fUpper: 40, fFore: 110, dur: 20, tw: 4 }),
          P({ torso: 35, bThigh: -10, fThigh: 10, bUpper: 40, bFore: 110, fUpper: 40, fFore: 110, head: [4, 2], dur: 30, tw: 4 })],
};
