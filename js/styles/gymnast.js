import { P, CROUCH, POSES } from '../poses.js';

// Style 'gymnast' (LILI): rhythmic gymnastics. She stands and walks on tiptoe
// (pointed feet: foot 55-60), holds the ribbon stick in the front hand, leaps in
// a split, kicks in penche (torso tilted down, leg raised high behind, shown with
// flip so the leg reaches the opponent) and turns in pirouettes.
// Attack animations must keep the total durations in ATTACK_TOTAL (js/poses.js).
const TIPTOE = { hip: [0, -34], bFoot: 58, fFoot: 58, bThigh: -6, bShin: 2, fThigh: 8, fShin: -2 };
const T = (o) => P(Object.assign({}, TIPTOE, o));

export const style = {
  hands: 'open',
  // releve stance: back arm high, stick hand forward, small sway
  idle: [T({ torso: -4, bUpper: -135, bFore: -160, fUpper: 70, fFore: 115, dur: 22, tw: 5 }),
         T({ hip: [0, -35], torso: -6, bUpper: -145, bFore: -168, fUpper: 82, fFore: 128, head: [0, -1], dur: 22, tw: 5 })],
  // tiptoe steps (pas de bourree): toes always pointed, arms floating
  walk: [
    T({ bThigh: -22, bShin: 10, fThigh: 24, fShin: -14, bUpper: 140, bFore: 170, fUpper: 60, fFore: 110, dur: 5 }),
    T({ hip: [0, -35], bThigh: -8, bShin: 4, fThigh: 30, fShin: -34, fFoot: 70, bUpper: 150, bFore: 175, fUpper: 75, fFore: 120, dur: 5 }),
    T({ hip: [0, -35], bThigh: 4, bShin: -2, fThigh: 0, fShin: -4, bUpper: 155, bFore: 180, fUpper: 90, fFore: 130, dur: 5 }),
    T({ bThigh: 24, bShin: -14, fThigh: -22, fShin: 10, bUpper: 150, bFore: 175, fUpper: 80, fFore: 125, dur: 5 }),
    T({ hip: [0, -35], bThigh: 30, bShin: -34, bFoot: 70, fThigh: -8, fShin: 4, bUpper: 140, bFore: 170, fUpper: 65, fFore: 115, dur: 5 }),
    T({ hip: [0, -35], bThigh: 0, bShin: -4, fThigh: 4, fShin: -2, bUpper: 145, bFore: 172, fUpper: 60, fFore: 110, dur: 5 }),
  ],
  // split leap (grand jete): gather, then legs open front and back, toes pointed
  jump: [
    P({ hip: [0, -30], bThigh: 20, bShin: -40, fThigh: 40, fShin: -60, bFoot: 50, fFoot: 50, bUpper: -60, bFore: -40, fUpper: -40, fFore: -20, torso: 6, dur: 8, tw: 1 }),
    P({ hip: [0, -33], bThigh: -96, bShin: -100, bFoot: 190, fThigh: 98, fShin: 100, fFoot: -10, bUpper: 165, bFore: 180, fUpper: 100, fFore: 110, torso: -4, head: [0, -1], dur: 30, tw: 0 }),
  ],
  // stick flick: 3 + 5 + 6
  punch: [T({ torso: -2, bUpper: 140, bFore: 170, fUpper: 30, fFore: 100, dur: 3, tw: 1 }),
          T({ torso: 10, hip: [3, -33], bUpper: 150, bFore: 180, fUpper: 96, fFore: 96, fThigh: 26, fShin: -10, bThigh: -18, bShin: 6, head: [2, 0], dur: 5, tw: 0 }),
          T({ torso: 2, bUpper: 150, bFore: 175, fUpper: 70, fFore: 115, dur: 6, tw: 2 })],
  // lunge (fente) with the stick thrust forward: 4 + 5 + 9
  punchF: [T({ hip: [0, -35], torso: -8, bUpper: 160, bFore: 180, fUpper: -30, fFore: 60, head: [-1, 0], dur: 4, tw: 1 }),
           P({ hip: [6, -24], torso: 26, fThigh: 50, fShin: -20, fFoot: 10, bThigh: -40, bShin: -25, bFoot: 30, bUpper: -140, bFore: -150, fUpper: 100, fFore: 100, head: [3, 1], dur: 5, tw: 0 }),
           T({ hip: [2, -33], torso: 4, bUpper: 150, bFore: 175, fUpper: 70, fFore: 115, dur: 9, tw: 3 })],
  // pirouette and horizontal stick sweep: 6 + 5 + 11
  punchB: [T({ hip: [0, -35], torso: -2, bUpper: 60, bFore: 100, fUpper: 60, fFore: 100, head: [-1, 0], dur: 3, tw: 1 }),
           P({ hip: [0, -35], torso: 0, fThigh: 0, fShin: 0, fFoot: 60, bThigh: -35, bShin: 70, bFoot: 80, bUpper: 55, bFore: 95, fUpper: 55, fFore: 95, flip: true, dur: 3, tw: 0 }),
           P({ hip: [1, -35], torso: 6, fThigh: 0, fShin: 0, fFoot: 60, bThigh: -35, bShin: 70, bFoot: 80, bUpper: -120, bFore: -140, fUpper: 100, fFore: 100, head: [2, 0], dur: 5, tw: 0 }),
           T({ torso: 0, bUpper: 150, bFore: 175, fUpper: 70, fFore: 115, dur: 11, tw: 3 })],
  // penche: back turned, torso tilts down, the raised leg swings up toward the opponent: 4 + 6 + 9
  kick: [T({ hip: [0, -35], torso: -6, bUpper: 165, bFore: 180, fUpper: 160, fFore: 178, head: [0, -1], dur: 4, tw: 1 }),
         P({ hip: [-2, -33], torso: 52, fThigh: 0, fShin: 0, fFoot: 60, bThigh: -112, bShin: -118, bFoot: 195, bUpper: 80, bFore: 80, fUpper: 70, fFore: 75, head: [5, 4], flip: true, dur: 6, tw: 0 }),
         T({ torso: -2, bUpper: 150, bFore: 175, fUpper: 70, fFore: 115, dur: 9, tw: 2 })],
  // grand battement: the front leg rises very high, toes pointed, torso leaning back: 5 + 6 + 12
  kickF: [T({ hip: [0, -35], torso: -8, fThigh: 40, fShin: -30, fFoot: 70, bUpper: 160, bFore: 180, fUpper: -40, fFore: 20, head: [-1, 0], dur: 5, tw: 1 }),
          P({ hip: [0, -34], torso: -34, fThigh: 150, fShin: 152, fFoot: -60, bThigh: -4, bShin: 2, bFoot: 60, bUpper: 170, bFore: 185, fUpper: -80, fFore: -40, head: [-4, 2], dur: 6, tw: 0 }),
          T({ torso: -4, fThigh: 30, fShin: -20, fFoot: 70, bUpper: 155, bFore: 178, fUpper: 60, fFore: 110, dur: 12, tw: 3 })],
  // fouette turn: spin on one tiptoe, then a penche-like high sweep with the back leg: 7 + 7 + 13
  kickB: [T({ hip: [0, -35], torso: 0, fThigh: 20, fShin: -6, bThigh: -14, bShin: 4, bUpper: 60, bFore: 100, fUpper: 60, fFore: 100, dur: 4, tw: 1 }),
          P({ hip: [0, -35], torso: 4, fThigh: 0, fShin: 0, fFoot: 60, bThigh: -40, bShin: 60, bFoot: 80, bUpper: 55, bFore: 95, fUpper: 55, fFore: 95, flip: true, dur: 3, tw: 0 }),
          P({ hip: [0, -33], torso: 40, fThigh: 0, fShin: 0, fFoot: 60, bThigh: -128, bShin: -135, bFoot: 200, bUpper: 60, bFore: 60, fUpper: 70, fFore: 70, head: [5, 3], flip: true, dur: 7, tw: 0 }),
          T({ torso: -2, bUpper: 150, bFore: 175, fUpper: 70, fFore: 115, dur: 13, tw: 3 })],
  // ribbon throw (46 frames): wind up, throw, arabesque while the stick flies, catch
  special: [T({ hip: [0, -35], torso: -10, bUpper: 160, bFore: 180, fUpper: -140, fFore: -150, head: [-1, 0], dur: 8, tw: 2 }),
            P({ hip: [4, -31], torso: 16, fThigh: 36, fShin: -14, fFoot: 20, bThigh: -30, bShin: -10, bFoot: 50, bUpper: -120, bFore: -130, fUpper: 125, fFore: 125, head: [3, 0], dur: 6, tw: 0 }),
            P({ hip: [2, -34], torso: 18, fThigh: 0, fShin: 0, fFoot: 60, bThigh: -100, bShin: -105, bFoot: 190, bUpper: -120, bFore: -130, fUpper: 95, fFore: 95, head: [2, 0], dur: 24, tw: 2 }),
            T({ torso: 0, bUpper: 150, bFore: 175, fUpper: 80, fFore: 110, dur: 8, tw: 2 })],
  win: [P({ hip: [0, -33], torso: -10, bThigh: -100, bShin: -100, bFoot: 190, fThigh: 4, fShin: -2, fFoot: 60, bUpper: 100, bFore: 185, fUpper: 100, fFore: 185, head: [-2, 0], dur: 20, tw: 4 }),
        P({ hip: [0, -34], torso: -12, bThigh: -110, bShin: -110, bFoot: 200, fThigh: 4, fShin: -2, fFoot: 60, bUpper: 110, bFore: 190, fUpper: 110, fFore: 190, head: [-2, -1], dur: 20, tw: 4 })],
};
