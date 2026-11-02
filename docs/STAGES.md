# Custom stage backgrounds

You can replace the background of any stage with your own image.
This guide shows how.

## How stages work

The game has six stages. Each stage is pixel art drawn by code.
The code for each stage is in `js/stages/<id>.js`. It uses the helpers in `js/stagekit.js`.

Each stage has three parallax layers. They are drawn once and then reused:

| Layer | Size | Speed |
| --- | --- | --- |
| far | 528x270 | 0.2 |
| mid | 600x270 | 0.5 |
| near | 720x270 | 1.0 |

The near layer includes the floor, from y 240 to y 270.
Fighters stand on the line y = 240.
An overlay draws small animations in every frame (for example rain or flames).

## Replace a stage with your own image

1. Choose a stage id: `street`, `dojo`, `temple`, `docks`, `gym` or `arena`.
2. Make a PNG image of 720x270 pixels.
3. Save it as `assets/stages/<id>.png`, for example `assets/stages/dojo.png`.

Optional files are drawn behind the main image, with parallax:

- `assets/stages/<id>-far.png` (528x270, speed 0.2)
- `assets/stages/<id>-mid.png` (600x270, speed 0.5)

The game looks for the file at the first draw.
If the file does not exist, the game uses the code art.
The overlay animation is still drawn on top of your image.

Tip: keep the floor band (y 240 to 270) and the area where fighters stand (y 120 to 240) free of important details.

## Prompt template for an image generator

Use this text and replace the part in brackets:

> A 16-bit pixel art fighting game stage background in the style of 1990s arcade games, wide shot, side view, [scene description], detailed, dithered shading, limited palette of about 32 colors, a flat ground plane in the bottom 12 percent of the image where two fighters stand, no characters, no text, 720x270 pixels, 8:3 aspect ratio.

Scene descriptions:

- `street`: a rainy night city street with neon signs
- `dojo`: a Japanese dojo open to Mount Fuji at sunrise
- `temple`: a ruined gothic temple under a full moon
- `docks`: an industrial harbour at sunset with cranes and containers
- `gym`: a bodybuilding gym with mirrors and weights
- `arena`: a packed gymnastics arena with crowd and spotlights

## Fix the size

Image generators rarely make the exact size.
Open the result in any image editor. Crop it to the 8:3 shape, then resize it to 720x270.
Use nearest-neighbour scaling. This keeps the pixels sharp.
Export as PNG.
The file name must match the stage id.

## Notes

- The PNG files are optional. The repository ships without them.
- `.gitignore` does not exclude them, so you can commit them.
