# Norfolk Fighter – Architecture and module contracts

Norfolk Fighter is a 2D one-versus-one fighting game in the style of 90s arcade
games. It runs in a browser as a static single page application: plain HTML,
CSS and JavaScript ES modules. There is no build step. Push the files to a
GitHub Pages branch and the game runs.

Target device: a mobile phone in landscape orientation, touch only. Keyboard
also works on desktop for development.

## Virtual screen

- Everything is drawn on a canvas with a fixed virtual resolution:
  `VW = 480`, `VH = 270` pixels (16:9). See `js/config.js`.
- The canvas is scaled to the real screen with `image-rendering: pixelated`
  (integer scale when possible, centered, black bars around).
- The ground line is at `FLOOR_Y = 240`. A fighter's origin is the point
  between its feet on the ground, so `y = 0` means standing on the floor and
  `y` grows negative while jumping (screen y of the feet is `FLOOR_Y + y`).
- Stage width is `STAGE_W = 720` (1.5 screens). The camera scrolls.

## Files

```
index.html              page shell, canvas, touch controls, face editor overlay
css/style.css           layout, touch controls, overlay styles
js/config.js            constants
js/main.js              boot, fixed-step loop, screen manager
js/storage.js           localStorage JSON wrapper (prefix "nf:")
js/i18n.js              English/Spanish strings
js/font.js              5x7 bitmap font renderer
js/input.js             touch + keyboard input, history, combo matching
js/audio.js             Web Audio chiptune music and sound effects
js/sprites.js           paper-doll pixel renderer (bodies, frames, hand anchor)
js/poses.js             base key poses, ATTACK_TOTAL, base animations
js/styles/<style>.js    per-style pose overrides (6 files)
js/ribbon.js            verlet ribbon for the gymnast style (Lili)
js/fighters.js          roster: 6 fighter definitions and default pixel faces
js/faces.js             face upload, crop, pixelate, quantize, storage
js/stages.js            6 parallax backgrounds drawn in code
js/engine.js            combat rules, pure logic (no DOM) – testable in Node
js/ai.js                CPU opponent
js/screens/title.js     title + main menu + options
js/screens/select.js    fighter select (and versus mode second pick)
js/screens/fight.js     match: HUD, camera, effects, round flow, results
js/screens/faces.js     face editor (DOM overlay driver)
scripts/serve.sh        local dev server
scripts/check.sh        syntax check + Node unit tests
scripts/poses.sh        pose sheet of animation frames (headless Chrome)
scripts/poses.html      page used by poses.sh
scripts/harness.html    fake input driver for screenshots
test/*.test.js          Node tests for engine, AI, input matching, i18n, font, sprites
```

All modules use `export` / `import` with relative paths and the `.js`
extension. No globals except `window.NF` for debugging (set in main.js).

## Screen manager (main.js)

```js
const game = {
  canvas, ctx,          // the virtual canvas and its 2D context
  input, audio, faces,  // module instances
  storage,              // storage helpers
  setScreen(name, params),   // switch screen, calls exit()/enter(params)
  screens: { title, select, fight, faces },
  frame,                // fixed step counter (60 per second)
};
```

Screen interface (each screen module exports `createScreen(game)` that returns):

```js
{
  enter(params) {},          // called when the screen becomes active
  exit() {},                 // called before switching away
  update() {},               // called 60 times per second (fixed step)
  draw(ctx) {},              // called every animation frame after update(s)
  tap(x, y) {},              // optional: pointer tap on canvas, virtual coords
}
```

The loop: `requestAnimationFrame` accumulates time and calls `input.update()`
then `screen.update()` for each 1/60 s step (max 4 steps per frame), then
`screen.draw(ctx)` once.

Navigation in menus: d-pad moves, PUNCH confirms, KICK goes back. Tapping a
menu item on the canvas also selects it (`tap`).

## Input (input.js)

`createInput(rootEl)` returns:

```js
{
  // held state, updated by events, read any time:
  held: { left, right, up, down, punch, kick, special, start },
  // edge state: true only during the fixed step after the key went down:
  pressed: { left, right, up, down, punch, kick, special, start },
  history: [],            // ring buffer, max 32: { dir, btn, t }
                          //   dir: numpad 1..9 (absolute: 6 = right, 4 = left)
                          //   btn: 'P' | 'K' | 'S' | null  (pressed this step)
                          //   t: input.frame when recorded
  frame: 0,               // increments in update()
  update(),               // call once per fixed step. Computes `pressed`,
                          // appends a history entry when dir or btn changed.
  anyPressed(),           // true if any button/dir pressed this step
  matchSequence(seq, facing, windowFrames = 30),
                          // seq: ['2','3','6','P'] in numpad notation as if
                          // facing right. If facing === -1 the horizontal
                          // directions are mirrored (4<->6, 1<->3, 7<->9).
                          // The last element must be a button 'P'|'K'|'S'.
                          // Returns true when the sequence completed on this
                          // very step (the button was pressed this step and
                          // the directions appear in order, in the last
                          // windowFrames frames, extra inputs allowed).
  setLayout('fight' | 'menu' | 'hidden'),  // show touch controls
  dirNumpad(),            // current held direction as numpad 1..9
}
```

Touch controls (DOM elements in index.html, ids: `#touch`, `#dpad`,
`#btn-punch`, `#btn-kick`, `#btn-special`, `#btn-start`): the d-pad is one
area; the direction is computed from the touch position relative to its
center (8 directions, dead zone in the middle). Multi-touch through Pointer
Events, tracked per `pointerId`. Buttons highlight while pressed.

Keyboard: arrows or WASD; `Z`/`J` punch, `X`/`K` kick, `C`/`L` special,
`Enter` start.

Note: there is no dedicated "special" input in the fight. The special button
on screen is an extra convenient button that counts as `S` in sequences and
as PUNCH otherwise, so sequences may end in 'P', 'K' or 'S'.

## Commands for the engine

Each fixed step the fight screen builds a command for each fighter:

```js
{ x: -1|0|1, y: -1|0|1,   // held direction (y = -1 is up/jump, 1 is down)
  punch: bool, kick: bool, // pressed this step (edge), not held
  special: bool }          // true when the fighter's secret sequence was
                           // completed this step (or the AI decided to)
```

For the human: `special = input.matchSequence(def.special.sequence, f.facing)`.
For the CPU: `ai.decide(match, me, opp)` returns a command.

## Engine (engine.js) – pure logic

```js
import { createMatch } from './engine.js';
const match = createMatch({ p1Def, p2Def, stageId, rounds: 2 });
match.step(cmd1, cmd2);          // advance one fixed step (1/60 s)
match.events                     // events produced by the last step, e.g.
  // { type:'hit', x, y, heavy:bool, victim:0|1 }
  // { type:'block', x, y } { type:'whiff' } { type:'jump', who } { type:'land', who }
  // { type:'special', who, id } { type:'ko', who } { type:'roundStart' }
  // { type:'roundEnd', winner:0|1|-1 } { type:'matchEnd', winner }
  // { type:'projectile', x, y } { type:'splash', x, y } { type:'quake' } { type:'teleport', x, y }
match.phase    // 'intro' | 'fight' | 'ko' | 'roundEnd' | 'matchEnd'
match.phaseTimer, match.round, match.wins  // wins: [p1Wins, p2Wins]
match.timer    // seconds left (number, floor it to show)
match.frame
match.fighters // [f1, f2]
match.projectiles // [{ x, y, vx, vy, owner, kind, life, g? }]  (g = gravity, optional)
match.camX     // camera left edge in stage coords (0..STAGE_W-VW)
match.fx       // decorative particles: [{ x, y, vx, vy, life, color, size }]
```

Fighter object fields (read by AI and the fight screen):

```js
f = {
  index: 0|1, def,               // fighter definition (see fighters.js)
  x, y, vx, vy,                  // stage coords; y <= 0 (0 = ground)
  facing: 1|-1,
  hp, maxHp,
  state,   // 'idle'|'walk'|'crouch'|'jump'|'attack'|'hit'|'block'|'crouchBlock'
           // |'knockdown'|'getup'|'ko'|'special'|'win'
  anim,    // animation name for sprites.js (see POSES list)
  animFrame, animTimer,
  attack,  // current attack definition or null
  stateTimer, hitstun, invuln, armor,
  onGround: bool, crouching: bool,
  specialUsed: bool,             // the player performed the secret power
  jumpsLeft,                     // for double jump passive
  rage: frames remaining of damage boost (kept in the state, but no power sets it now)
}
```

Attack definitions (`ATTACKS` in engine.js, scaled by `def.stats`).
Each has `startup`, `active`, `recovery` (frames),
`damage`, `hitbox: {x, y, w, h}` relative to the origin facing right (y is
negative upward), `knockback`, `hitstun`, `heavy`.

Attacks (frames, before stat scaling):

| attack | how | startup | active | recovery | damage |
|--------|-----|---------|--------|----------|--------|
| `punch` | P, neutral (fast) | 3 | 5 | 6 | 7 |
| `punchF` | forward + P (strong) | 4 | 5 | 9 | 10 |
| `punchB` | back + P (spinning) | 6 | 5 | 11 | 12 |
| `kick` | K, neutral (fast) | 4 | 6 | 9 | 11 |
| `kickF` | forward + K (strong) | 5 | 6 | 12 | 13 |
| `kickB` | back + K (spinning, knockdown) | 7 | 7 | 13 | 15 |
| `crouchPunch` | down + P | 4 | 5 | 6 | 6 |
| `crouchKick` | down + K (sweep, knockdown) | 6 | 6 | 10 | 9 |
| `jumpPunch` | P in the air | 4 | 14 | 4 | 8 |
| `jumpKick` | K in the air | 5 | 16 | 4 | 10 |

In `idle` and `walk` the engine picks the variant from the direction held
with the button. Neutral is fast, toward the opponent is strong, away from
the opponent is spinning. The spinning variants use flip frames. The CPU
(`ai.js`) also uses these direction + button variants.

Blocking: holding away from the opponent (x opposite of facing) while standing
or crouching and the opponent's attack connects -> block, chip damage for
specials only.

Secret powers (`def.special.id`):

| id | fighter | effect |
|----|---------|--------|
| fireball | KENJI | projectile that travels the floor level, hits once |
| bull_rush | JAX | fast dash forward with armor, heavy hit |
| ground_quake | BRICK | ground slam: shockwave on the floor, knocks down grounded opponent anywhere in range |
| teleport_strike | MORGANA | vanishes, appears behind the opponent and strikes |
| protein_shake | NOVA | lobs a shaker bottle (frame 10 of 34): arc projectile, 12 damage, heavy, splashes on the floor |
| ribbon_lash | LILI | long multi-hit ribbon whip, long reach |

`protein_shake` lasts `SPECIAL_DURATION.protein_shake` = 34 frames. The input
is down, down, kick. At frame 10 NOVA throws a projectile with `kind: 'shake'`,
`vx` 4.2 * facing, `vy` -6.8 and gravity `g` 0.3. It does damage 12, knockback 5,
hitstun 20, and it is heavy. The CPU (`ai.js`, `specialFits`) uses it at distance
120..400 when the opponent is on the ground.

A projectile with a `g` field falls with that gravity. When it reaches the floor
(`y >= 0`) it ends with a `splash` event. When it hits a fighter it emits
`splash` instead of `projectileHit`. The fight screen draws the bottle with
`drawShaker()`, makes pink and white drops on `splash` and plays the block sound.
The style `fitness.js` has a `special` throw animation (34 frames).

`ribbon_lash` is a throw and return. `SPECIAL_DURATION.ribbon_lash` is 46
frames. The stick leaves the hand at `RIBBON.start` (frame 8) and flies for
`RIBBON.flight` (34) frames. It goes `RIBBON.reach` (210) px out and comes
back. While it flies, the engine sets `fighter.ribbonTip = { x, y, k }`
(`k` goes from 0 to 1; it is `null` otherwise). The ribbon can hit once on
the way out (light) and once on the way back (heavy, knockdown).

Passives: LILI has `double_jump`. BRICK has `heavy` (less knockback taken).

Round flow: phase `intro` (ROUND N, FIGHT!) -> `fight` -> on KO `ko` (slow
motion 60 frames) -> `roundEnd` (winner pose) -> next round `intro` or
`matchEnd`. Timer 99 s; at 0 the fighter with more hp wins, equal = replay.

## Sprites (sprites.js)

Fighters are not hand-drawn frame by frame. They are "paper dolls": a set of
body parts (head slot, neck, torso, upper arms, forearms, hands, thighs,
shins, feet) placed by named key poses (joint angles). The renderer:

- generates in-between frames by interpolating the key poses (`tw` field =
  number of in-betweens; total animation duration is preserved);
- rasterizes each part as a shaded capsule/polygon (three tones from a fixed
  light direction), adds outfit details (collar, belt, bikini, leotard
  sparkles, glitter dots on the bikini, gloves, soles, muscle lines) and a 1 px dark outline;
- crops each frame to its bounding box and stores it in an offscreen canvas.

`js/poses.js` holds the base key poses (`POSES`) and `ATTACK_TOTAL`, the
required total number of frames of each attack animation. It has the base
animations `punchF`, `punchB`, `kickF` and `kickB` too. A key pose may have
`flip: true`: the fighter is drawn mirrored and shows the back. Spinning
moves use it. No in-betweens are generated across a flip change.

Each style has a file `js/styles/<style>.js` with its pose overrides: boxer,
karate, mystic, heavy, fitness, gymnast. `js/sprites.js` imports them and
exports `STYLES`, `getAnimKeys(style, anim)` and `handWorld`. `def.style`
selects the style (copied to `body.style`). `getAnimFrames(style, anim)` is
the pure frame list (with durations) used by both the renderer and the
engine. It throws an error if an attack animation does not last exactly
`ATTACK_TOTAL[anim]` frames.

The gymnast style (LILI) has tiptoe idle and walk, a split leap jump, a
lunge (forward + P), a pirouette sweep (back + P), a penché kick (K, with
flip), a grand battement (forward + K), a fouetté turn (back + K) and the
throw animation of the ribbon special.

```js
import { buildFighterSprites, POSES, HEAD_W, HEAD_H } from './sprites.js';
const sprites = buildFighterSprites(def.body);
// sprites.frames[animName] = [ { canvas, ox, oy, w, h, head: {x, y}, dur } ]
//   canvas: offscreen canvas for the body facing RIGHT, no head drawn
//   ox, oy: offset so that drawImage(canvas, originX - ox, originY - oy)
//           puts the origin (between the feet) at the right place
//   head: where to draw the top-left of the HEAD_W x HEAD_H head image,
//         relative to the origin (facing right)
//   dur: frames this animation frame lasts (60 fps)
//   hand: { x, y, a } front hand tip relative to the origin (facing right)
//         and the forearm angle
//   flip: true when the fighter is drawn mirrored (back view)
// To draw facing left: ctx.scale(-1, 1) around the origin.
```

`HEAD_W = 36`, `HEAD_H = 40`. Standing height is `FIGHTER_HEIGHT` = 120 px
(varies with `body.build.height`). Poses are authored in an 80 px design
space and scaled at render time.

`handWorld(frame, x, y, facing)` returns the world position of the hand tip.

Animation names (`POSES` keys): `idle, walk, walkBack, crouch, jump, punch,
punchF, punchB, kick, kickF, kickB, crouchPunch, crouchKick, jumpPunch, jumpKick, hit, hitLow, block,
crouchBlock, knockdown, getup, ko, win, special, specialPose`.

Body definition schema (`def.body` in fighters.js):

```js
body: {
  skin: '#e0ac69',
  hair: '#2a1a0a',
  hairStyle: 'short'|'long'|'ponytail'|'bald'|'mohawk'|'bun'|'spiky',
  outfitStyle: 'gi'|'tank'|'vest'|'robe'|'bikini'|'leotard'|'bare',
  colors: { top: '#', top2: '#', bottom: '#', shoes: '#', gloves: '#', belt: '#', accent: '#' },
  build: { height: 1.0, torsoW: 1.0, limbW: 1.0, shoulders: 1.0, muscle: 0.5 },
  // height 0.8 .. 1.2 ; torsoW 0.7 .. 1.5 ; limbW 0.7 .. 1.5 ; muscle 0 .. 1
  // optional: waist (default 1), hips (default 1)
}
```

Optional `build` fields: `waist` (default 1) pinches the torso near 70% of its
height when lower than 1. `hips` (default 1) scales the hip line width and the
hip joint spacing. The torso polygon is sampled at six heights, so the curve
shows. NOVA uses `waist: 0.72` and `hips: 1.35`.

The `bikini` outfit style has three parts in `renderPose`:

- Halter top: two large round cups (diameter `11 * LW * torsoW`) over a
  skin-colored chest volume, thin straps to the shoulders, one shine pixel
  on each cup, and nine glitter dots in the accent color.
- Tanga bottom: a thin string band at 85-89% of the torso height and a small
  front triangle. The hips show skin.
- High heels (in `leg()`): the heel is raised and the toes are lowered. A
  stiletto line goes under the heel. Toe and ankle straps use the `belt` color.

The hair is drawn as part of the head slot background only when the fighter
uses its default pixel face; a custom face replaces the entire head slot.

## Ribbon (ribbon.js)

```js
import { createRibbon } from './ribbon.js';
const ribbon = createRibbon({ color, light, stick, floorY, segments, segment });
ribbon.update(hand, mode, thrownTip);   // call once per fixed step
ribbon.draw(ctx);
ribbon.reset(); ribbon.points; ribbon.thrown
```

The ribbon is a verlet chain. Its head follows the animated stick tip (from
`handWorld`). The `mode` sets the motion: `idle` = circles, `walk` = snakes,
`attack` = whip, `still` = hanging, `thrown` = follows the engine tip
(`fighter.ribbonTip`, passed as `thrownTip`).

The fight screen creates one ribbon for each fighter whose sprite style is
`gymnast`. The color comes from `body.colors.ribbon`. It updates the ribbon
after each `match.step` and draws it right after that fighter.

## Faces (faces.js)

```js
import { createFaceStore } from './faces.js';
const faces = createFaceStore();
faces.get(fighterId)                  // HTMLCanvasElement (HEAD_W x HEAD_H) or null
faces.set(fighterId, canvas)          // saves as PNG data URL in storage key nf:face:<id>
faces.remove(fighterId)
faces.has(fighterId)
faces.processImage(imageSource, crop) // crop: { x, y, w, h } in source pixels
    // -> canvas HEAD_W x HEAD_H: downscaled, quantized to <= 16 colors,
    //    oval mask, 1 px dark outline, transparent outside
faces.defaultHead(def)                // canvas HEAD_W x HEAD_H rendered from
                                      // def.face (pixel grid) and def.body.hair
faces.headFor(def)                    // custom face if present else default
```

The face editor is a DOM overlay (`#face-editor` in index.html) driven by
`js/screens/faces.js`. It shows: fighter picker, the style card (an example
caricature drawn by the game and a copy-to-clipboard prompt for the user's
image generator), file input, crop canvas with drag and pinch, preview at
real size and 4x, buttons Save / Remove / Back.

The style prompt (English) must ask for: a cartoon caricature of the person's
face, front view, looking at the camera, big head proportions, flat colors,
thick dark outlines, no shading gradients, 16-bit videogame pixel-art style,
plain white background, face and hair only, no shoulders.

## Stages (stages.js, stages/, stagekit.js)

```js
import { STAGES, STAGE_IDS } from './stages.js';
STAGES.street.draw(ctx, camX, frame)   // draws full background + floor
STAGES.street.name                     // { en, es }
```

`js/stages.js` is the index. It exports `STAGES` (id to stage) and `STAGE_IDS`.
There is one module per stage in `js/stages/<id>.js`.
Each module calls `defineStage` from `js/stagekit.js`.

Ids: `street` (JAX), `dojo` (KENJI), `temple` (MORGANA), `docks` (BRICK),
`gym` (NOVA), `arena` (LILI).

- **Layers:** three parallax layers are pre-rendered once: far 528x270 (speed 0.2),
  mid 600x270 (speed 0.5) and near 720x270 (speed 1.0, with the floor from `FLOOR_Y` 240 to `VH` 270).
- **Overlay:** a function called every frame. It draws small animations on top of the layers.
- **PNG override:** at the first draw, `defineStage` tries to load `assets/stages/<id>.png`
  (and optional `<id>-far.png`, `<id>-mid.png`). If the main file is missing, the code art is used.
  The overlay is always drawn. `rebuild()` clears the pre-rendered layers.

See [STAGES.md](STAGES.md) for the user guide.

## Font (font.js)

```js
import { drawText, textWidth } from './font.js';
drawText(ctx, 'FIGHT!', x, y, { scale: 2, color: '#fff', align: 'center'|'left'|'right', shadow: '#000' });
textWidth(text, scale)
```

5x7 glyphs, 1 px spacing. Uppercase letters, digits, punctuation
`.,:;!?'"-+/()%<>` and Spanish `ÁÉÍÓÚÑÜ¡¿`. Lowercase maps to uppercase.

## i18n (i18n.js)

```js
import { t, setLang, getLang, LANGS } from './i18n.js';
t('round', { n: 1 })  // 'ROUND 1'
```

## Audio (audio.js)

```js
const audio = createAudio();
audio.unlock();           // call on first user gesture
audio.playMusic('title' | 'select' | 'fight' | 'victory' | 'gameover');
audio.stopMusic();
audio.sfx('hit_light'|'hit_heavy'|'block'|'whiff'|'jump'|'land'|'special'|
          'ko'|'select'|'confirm'|'back'|'round_start'|'fight'|'timer_low'|
          'projectile'|'quake'|'teleport'|'unlock');
audio.setMuted(bool); audio.muted
```

## Storage keys

- `nf:settings` -> `{ lang: 'en'|'es', muted: bool }`
- `nf:unlocked` -> `{ [fighterId]: true }` secret powers discovered
- `nf:face:<fighterId>` -> PNG data URL (HEAD_W x HEAD_H)
- `nf:progress` -> `{ arcadeWins: number }`

## Game modes

- ARCADE: pick a fighter, fight the other 5 in random order, difficulty
  increases. Lose -> CONTINUE? (retry) or quit to title. Win all -> YOU WIN.
- VERSUS CPU: pick your fighter and the CPU fighter, one match.
- FACES: open the face editor.
- OPTIONS: language, sound.

Secret powers are shown as `???` on the select screen until unlocked.
A power unlocks when the player performs it for the first time or wins an
arcade match with that fighter. The first time it is performed the fight
screen shows "SECRET POWER DISCOVERED!".

## Development notes

- `index.html#faces` (or `#select`) opens that screen directly; `window.NF`
  is the game object for debugging in the console.
- `scripts/harness.html` mirrors the page markup and drives the game with
  fake key events for headless screenshots (see README).
- Sequence matching compresses repeated directions: holding DOWN and pressing
  a button is one DOWN, so a crouch kick never triggers a "DOWN, DOWN + K"
  secret power.
- The fight screen exposes `match` (getter) for the harness.
- `scripts/harness.html` has two more params: `noai=1` (the CPU does
  nothing) and `quick=1` (skip the demo inputs).
- `bash scripts/poses.sh <out.png> <fighterId> <anim1,anim2,...> [hand=1]`
  renders a pose sheet with every frame of the listed animations, using
  headless Chrome (page: `scripts/poses.html`). With `hand=1` it marks the
  hand anchor.
- `test/sprites.test.js` checks the animations, including the
  `ATTACK_TOTAL` rule and the flip frames.
