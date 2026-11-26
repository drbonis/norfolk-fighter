# Put your face in the game

You can replace the face of any fighter with a caricature of your own face.
This guide shows how.

## Steps

1. Open the game and choose **FACES** in the main menu.
2. Pick the fighter you want to change.
3. Pick the view: **FRONT** or **SIDE**. The prompt changes with the view.
4. Read the style reference shown in the app. Press the button to copy the prompt.
5. Open an image generator, for example ChatGPT, Gemini, Midjourney or Stable Diffusion.
6. Attach a selfie. Use a clear photo where you look at the camera.
7. Paste the prompt and send it.
8. Download the image that the generator makes.
9. Go back to the game and upload the image.
10. Drag the image to move it. Pinch (or use the mouse wheel) to change the size. Fit your face inside the oval.
11. Check the preview. It shows the real size and a 4x size.
12. Press **Save**.

To go back to the default face, open the same fighter and view, and press **Remove**.

## Front and side faces

Each fighter has two faces:

- **Front**: the fighter looks at the camera. The game uses it in the round intro, the win pose, the special pose and the select screen.
- **Side**: a profile that looks to the right. The game uses it during the fight.

You can upload one or both. If you upload only one view, the game uses it in both views.

For the side face, use a selfie in profile, or ask the generator for a profile that looks to the right.
If the image looks to the left, press **MIRROR** after you upload it.

The default faces are PNG files in `assets/faces/`, for example `jax-front.png` and `jax-side.png` (36x40 pixels).
You can edit them in a pixel editor. The command `node scripts/heads.mjs` makes them again from code, and it replaces your edits.

## Style reference

The app shows an example. A good image has:

- Front view, looking at the camera (or a profile looking right, for the side face)
- Flat colors
- Thick dark outlines
- White background
- Head only (face and hair, no shoulders)

## Why the style matters

The game makes your image very small. It shrinks the face to 36x40 pixels and reduces the colors to 16.
Small details, soft shadows and gradients are lost.
Simple, bold caricatures with big shapes look best.

If the result looks bad, try again with a simpler image or fit the face better in the oval.

## Privacy

Faces are stored only in your browser (localStorage).
Nothing is uploaded to a server.
If you clear the site data of your browser, your faces are removed.
