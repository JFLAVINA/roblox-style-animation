# Block animation template

Editable source from the approved Yuki-onna Roblox-style test. The example contains original procedural 3D geometry, clothing textures, lighting, camera shots and animation. No rendered videos, recordings or music are included.

## Run locally

Use Node.js 22 or newer, Chrome or Chromium, FFmpeg with H.264 encoding, and the Three.js dependency in package.json. Install the dependency with `npm install`. Set `CHROME_PATH` and `FFMPEG_PATH` to executable paths when the defaults do not match your system.

Run `node render3d/capture.mjs --still` to preview a frame. Set `STILL_AT` to choose the time. Run `node render3d/capture.mjs` to render the example to `assets/world.mp4`.

## Adapt a story

- Edit `render3d/world.js` for the set, lighting details and effects.
- Edit `render3d/rigs.js` for avatar clothing, faces and poses.
- Edit `render3d/scene.js` for shot timing, animation and cameras.
- Change the frame count and frame rate in `capture.mjs` together with scene timing when changing the duration.
- Mux the rendered video with the new narration and music using FFmpeg. Add captions timed to that narration. The template's example render is silent.

The example renders at 720 × 1280 and 30 fps. Scale to the required delivery size if needed and disclose the upscale. Preserve source and previous exports separately.

## Facial acting and camera paths

The expression module provides gazeX and gazeY from -1 to 1, fear, smile, anger and talk from 0 to 1, and an optional blink override. Pass these in the face option to an avatar pose. Blinks run automatically when no override is given. Keep expressions subtle and readable on a phone.

The camera-path module interpolates camera position and target within each shot. Give each shot an end time and choose cuts around story beats. The example scene demonstrates a wide view, an interaction angle and a reaction. Preview each shot and check sightlines before rendering.

The adjacent aswang-camera-example.js demonstrates wide and medium-wide framing, tracking views, a low-angle reveal and a two-shot. It is a scene-specific reference. Adapt its coordinates to the new set before calling it.
