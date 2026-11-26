# Norfolk Fighter

Norfolk Fighter is a 2D one-versus-one fighting game in the style of 90s arcade games.
It is made for mobile phones and uses touch controls.
It runs as a single static web page.

## Features

- 6 fighters, each with a secret power
- Custom face caricatures: put your own face on a fighter
- English and Spanish
- Chiptune music and sound effects generated in code
- No dependencies and no build step

## How to play

### Touch controls

- Use the d-pad on the left to move.
- Use the P (punch), K (kick) and S (special) buttons on the right.
- Hold a direction with P or K to change the attack (see Moves).

### Keyboard controls

| Action | Keys |
|--------|------|
| Move | Arrows or WASD |
| Punch | Z or J |
| Kick | X or K |
| Special | C or L |
| Start | Enter |

### Moves

- Hold back (away from the opponent) to block.
- Hold down to crouch.
- Press up to jump.
- Press down + kick to do a sweep.
- Crouch and jump attacks are the same as before: down + P or K, and P or K in the air.

Standing attacks change with the direction you hold with the button:

| Direction | Punch | Kick |
|-----------|-------|------|
| Neutral | fast | fast |
| Toward the opponent | strong | strong |
| Away from the opponent | spinning | spinning (knocks down) |

Lili's move names:

| Input | Move |
|-------|------|
| P | punch |
| forward + P | lunge |
| back + P | pirouette sweep |
| K | penché kick |
| forward + K | grand battement |
| back + K | fouetté turn |
| secret power | ribbon lash (throws the ribbon and it comes back) |

### Secret powers

Each fighter has a secret power. It is a hidden combo of directions and a button.
You can discover it in two ways:

1. Win an arcade match with that fighter.
2. Perform the combo by yourself.

Secret powers are shown as `???` on the select screen until you discover them.

## Game modes

- **ARCADE**: choose a fighter and fight the other 5. The difficulty increases.
- **VERSUS CPU**: choose your fighter and the CPU fighter. One match.
- **FACES**: put your own face on a fighter.
- **OPTIONS**: language and sound.

## Run locally

```
scripts/serve.sh
```

Open http://localhost:8080/ in your browser.
Use `PORT=3000 scripts/serve.sh` to change the port.
On a phone in the same network, open `http://<pc-ip>:8080/`.

## Deploy to GitHub Pages

1. Push the repository to GitHub.
2. Go to Settings -> Pages.
3. Under "Build and deployment", choose "Deploy from a branch".
4. Select branch `main` and folder `/root`. Save.
5. After a short time the game is available at `https://<user>.github.io/norfolk-fighter/`.

The game uses relative paths, so it works in a sub path.
The file `.nojekyll` tells GitHub Pages to serve the files as they are.

## Add your face

Open FACES in the game, pick a fighter and follow the steps.
You can upload two faces: a front face and a side face (profile, looking right).
Use the VIEW selector to choose one. The front face shows in the intro, the win pose and the select screen. The side face shows during the fight. If you upload only one face, the game uses it in both views.
You need an image generator to make a caricature from a selfie.
See [docs/FACES.md](docs/FACES.md) for the full guide.

## Custom stage backgrounds

You can replace any of the six stage backgrounds with your own 720x270 PNG image.
Put the file in `assets/stages/<id>.png`. The game uses it instead of the code art.
See [docs/STAGES.md](docs/STAGES.md) for the file names, a prompt template and tips.

## Project structure

| Path | Purpose |
|------|---------|
| `index.html` | Page shell, canvas, touch controls, face editor |
| `css/style.css` | Layout and styles |
| `js/main.js` | Start, game loop, screen manager |
| `js/config.js` | Constants |
| `js/input.js` | Touch and keyboard input, combo matching |
| `js/audio.js` | Chiptune music and sound effects |
| `js/sprites.js` | Fighter drawing |
| `js/poses.js` | Base key poses and attack frame totals |
| `js/styles/` | Pose overrides for each fighting style |
| `js/ribbon.js` | Ribbon physics and drawing (Lili) |
| `js/fighters.js` | The 6 fighters |
| `js/faces.js` | Face processing and storage |
| `js/stages.js` | Backgrounds drawn in code |
| `js/engine.js` | Combat rules (pure logic) |
| `js/ai.js` | CPU opponent |
| `js/i18n.js` | English and Spanish text |
| `js/screens/` | Title, select, fight and face editor screens |
| `test/` | Node tests |
| `scripts/` | Helper scripts |
| `docs/` | Documentation |

More details are in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Development

There is no build step. Edit the files and reload the page.

- `scripts/check.sh`: checks the syntax of all JavaScript files and runs the Node tests (34 tests now).
- `bash scripts/poses.sh <out.png> <fighterId> <anim1,anim2,...> [hand=1]`: saves a sheet with every frame of the listed animations (headless Chrome).
- `bash scripts/lineup.sh <out.png> [anim] [frame] [scale] [fighters]`: saves one frame of every fighter side by side, zoomed (headless Chrome).
- `node scripts/heads.mjs [preview.png] [zoom]`: writes the default head images (front and side) to `assets/faces/`, and an optional zoomed preview sheet.
- `scripts/screenshot.sh <output.png> [path] [width] [height] [delay_ms]`: saves a screenshot with headless Chrome.

## License

MIT

## Automated screen checks

`scripts/harness.html` loads the game with fake keyboard input so you can
screenshot any screen without touching it. Examples:

```bash
# title menu
scripts/screenshot.sh out.png "scripts/harness.html?screen=menu"
# 280 fixed steps of an arcade fight as NOVA, with a scripted key sequence
scripts/screenshot.sh out.png "scripts/harness.html?screen=fight&p1=nova&steps=280&script=%5B%5B170%2C%22down%22%2C%22ArrowRight%22%2C%22ArrowRight%22%5D%5D" 1152 648 9000
```

Extra params: `noai=1` (the CPU does nothing) and `quick=1` (skip the demo inputs).
`script` is a URL-encoded JSON list of `[step, "down"|"up"|"hp", key, code]`
actions. Errors and the final screen name are printed in the top-left corner.
You can also open `index.html#faces` to jump straight to the face editor.
