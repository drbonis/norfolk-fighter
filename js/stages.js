// Stage index. Each stage lives in js/stages/<id>.js and is built with
// js/stagekit.js (pre-rendered parallax layers + cheap overlay animation).
import { stage as street } from './stages/street.js';
import { stage as dojo } from './stages/dojo.js';
import { stage as temple } from './stages/temple.js';
import { stage as docks } from './stages/docks.js';
import { stage as gym } from './stages/gym.js';
import { stage as arena } from './stages/arena.js';

export const STAGES = { street, dojo, temple, docks, gym, arena };
export const STAGE_IDS = ['street', 'dojo', 'temple', 'docks', 'gym', 'arena'];
