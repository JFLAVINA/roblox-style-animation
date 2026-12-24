# Eye acting

Both Standard and Teacher Mode use the same deterministic eye-motion helper.
It gives each actor an offset blink schedule, occasional double blinks, a quick
close and slower reopening, small fixation shifts, and restrained gaze drift.
The avatar's eyes narrow gently at rest and widen for surprise.

In `makeActor`, set `performance` when a scene needs deliberate eye acting:

~~~js
actor.pose(t, {
  turn: headTurn,
  performance: {
    attentionAt: time => ({x: targetX(time), y: targetY(time)}),
    idleGaze: 0.6,
    blink: 0
  }
});
~~~

The target function returns normalized local gaze coordinates from -1 to 1.
The helper samples it 0.11 seconds ahead so the eyes can lead the head.
Animate `turn` slightly later to follow the same target. Use `idleGaze: 0` for
a fixed stare. An explicit `blink` from 0 to 1 adds a directed closure.
Set `autoBlink: false` to use only that directed blink. Existing `gaze` and
`lookY` inputs remain supported. Teacher Mode's older expression rig accepts
the same options in its `face` object.

Preview the six-second demo in an isolated project by setting
`BLOCK_SCENE=eyes` and rendering with `scripts/render.ps1 -Seconds 6`.
It is a silent visual test. Run
`node render3d/eye-motion.test.js` or `node --test render3d/eye-motion.test.js`
from the project folder to check the deterministic motion helpers.
