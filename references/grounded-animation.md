# Grounded animation and interaction

Use these controls for both modes when characters walk, handle props or point at a board. The example uses the standing block avatars in `assets/block-template/render3d/actors.js` and the controls in `rig.js`. The existing `rigs.js` remains available for its original scene.

## Plan contact first

1. Mark each planted foot in world space. Move the root along the average of the two step progresses. `stepTargets()` returns ankle targets, foot pitches and lift amounts for two alternating steps.
2. Call the avatar's `pose()` for facial and upper body acting, then call `plantFeet()` with the targets and facing angle. The helper lowers the hips when a target would exceed the leg length. Call the function returned by `footShadows()` with those same targets and lift amounts.
3. Place a prop at its grip points. Use `solveTwoBone()` on the shoulder and elbow to reach each grip point. Let the receiving hand arrive before releasing the giver's hand. Keep the prop's position continuous through the transfer.
4. Preview the reach, contact, release and reaction. Check each foot against the actual floor height and keep shadows on that surface. The provided foot shadows assume a floor at world Y = 0.

## Stage both modes

For stories, give the object a visible purpose and show the characters looking toward it. For teaching, place graphics beside the presenter and use the same hand constraints for a held pointer. Synchronize the diagram changes with the explanation. Keep the board and presenter inside the vertical frame.

Use wide views to establish the set, a closer angle for contact and a reaction view when useful. Add light sources and set details that support the scene. Keep speech clear above music and time subtle effects to the visible action.

## Run the example

In a copy of `assets/block-template`, install its Three.js dependency with `npm install`. Set `CHROME_PATH` and `FFMPEG_PATH` when needed. Run `node render3d/capture-immersion.mjs --preview` to write key frames to `review`. Run `node render3d/capture-immersion.mjs` for the 16-second silent visual track in `assets/immersion-world.mp4`.

The example contains a story handoff followed by a shadow lesson. `immersion-timeline.json` supplies the example captions. Create or provide narration and licensed music for the requested project, align captions to the actual speech, and mix the audio with FFmpeg. The repository contains no generated video or audio.
